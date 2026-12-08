// Pollar Hertz Freerider-flödet och skickar NYA resor till /api/ingest.
// Körs i GitHub Actions med Node 22, inga npm-beroenden.
import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

const FEED_URL = 'https://www.hertzfreerider.se/api/transport-routes/?country=SWEDEN'
const USER_AGENT = 'freerider-bevakning/1.0 (+info@oskarostlind.se)'
const STATE_DIR = 'state'
const SEEN_FILE = `${STATE_DIR}/seen.json`
const CHANGED_FILE = `${STATE_DIR}/changed`
const BATCH = 500

const APP_URL = (process.env.APP_URL ?? '').replace(/\/+$/, '')
if (!APP_URL) fail('APP_URL saknas')

function fail(msg) {
  console.error(`Fel: ${msg}`)
  process.exit(1)
}

async function fetchFeed() {
  const res = await fetch(FEED_URL, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
    signal: AbortSignal.timeout(20_000),
  })
  if (!res.ok) throw new Error(`Hertz svarade ${res.status}`)
  const json = await res.json()
  if (!Array.isArray(json)) throw new Error('Oväntat format på flödet')
  const routes = new Map()
  for (const offer of json) {
    for (const route of Array.isArray(offer?.routes) ? offer.routes : []) {
      if (route?.id != null && route.id !== '') routes.set(String(route.id), route)
    }
  }
  return routes
}

async function readSeen() {
  if (!existsSync(SEEN_FILE)) return null
  try {
    const ids = JSON.parse(await readFile(SEEN_FILE, 'utf8'))
    return new Set(Array.isArray(ids) ? ids.map(String) : [])
  } catch {
    return null // trasig fil behandlas som första körningen
  }
}

async function oidcToken() {
  const url = process.env.ACTIONS_ID_TOKEN_REQUEST_URL
  const bearer = process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN
  if (!url || !bearer) throw new Error('OIDC saknas (kräver permissions: id-token: write)')
  const res = await fetch(`${url}&audience=${encodeURIComponent(APP_URL)}`, {
    headers: { Authorization: `Bearer ${bearer}` },
    signal: AbortSignal.timeout(10_000),
  })
  if (!res.ok) throw new Error(`OIDC-token: HTTP ${res.status}`)
  const { value } = await res.json()
  if (!value) throw new Error('OIDC-token saknas i svaret')
  return value
}

async function postRoutes(token, routes) {
  const res = await fetch(`${APP_URL}/api/ingest`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ routes }),
    signal: AbortSignal.timeout(60_000),
  })
  const text = await res.text()
  if (!res.ok) throw new Error(`ingest svarade ${res.status}: ${text.slice(0, 200)}`)
  console.log(`ingest: ${text.slice(0, 200)}`)
}

let feed
try {
  feed = await fetchFeed()
} catch (err) {
  fail(`kunde inte hämta flödet: ${err.message}`)
}

// NOTIFY_EXISTING=true: behandla alla resor i flödet som nya (sajten avgör vad som redan mejlats).
const seen = process.env.NOTIFY_EXISTING === 'true' ? new Set() : await readSeen()
const current = new Set(feed.keys())
let delivered = new Set()
let failed = false

if (seen === null) {
  console.log(`Första körningen: sparar ${current.size} resor utan att notifiera.`)
  delivered = current
} else {
  const fresh = [...current].filter((id) => !seen.has(id))
  console.log(`${current.size} resor i flödet, ${fresh.length} nya.`)
  if (fresh.length > 0) {
    try {
      const token = await oidcToken()
      for (let i = 0; i < fresh.length; i += BATCH) {
        const ids = fresh.slice(i, i + BATCH)
        await postRoutes(token, ids.map((id) => feed.get(id)))
        for (const id of ids) delivered.add(id)
      }
    } catch (err) {
      console.error(`Kunde inte leverera nya resor: ${err.message}`)
      failed = true
    }
  }
}

// Nytt state = resor i flödet som redan setts eller nu levererats. Resor som lämnat flödet släpps.
const next = [...current].filter((id) => seen?.has(id) || delivered.has(id)).sort()
const prev = seen ? [...seen].sort() : null
await mkdir(STATE_DIR, { recursive: true })
if (!prev || prev.length !== next.length || prev.some((id, i) => id !== next[i])) {
  await writeFile(SEEN_FILE, JSON.stringify(next))
  await writeFile(CHANGED_FILE, '1')
  console.log(`State uppdaterat (${next.length} id:n).`)
}

if (failed) process.exit(1)
