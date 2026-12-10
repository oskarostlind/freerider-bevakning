// /api/poll i processen: signerad leverans godtas, manipulerad body nekas.
// Hertz, QStash-API:t och Neon fejkas via globalThis.fetch – inga riktiga anrop, inga mejl.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { beforeEach, test } from 'node:test'
import { SignJWT } from 'jose'

const APP_URL = 'https://bevakning.test'
const KEY = 'sig_test_current_key'
Object.assign(process.env, {
  APP_URL,
  QSTASH_TOKEN: 'test-token',
  QSTASH_URL: 'https://qstash.test',
  QSTASH_CURRENT_SIGNING_KEY: KEY,
  QSTASH_NEXT_SIGNING_KEY: 'sig_test_next_key',
  DATABASE_URL: 'postgresql://u:p@db.invalid/neondb',
  RESEND_API_KEY: 're_test',
})

const feed = [{ routes: [{ id: 1 }, { id: 2 }, { id: 3 }] }]
let calls: { url: string; init?: RequestInit }[] = []
globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = String(input instanceof Request ? input.url : input)
  calls.push({ url, init })
  if (url.startsWith('https://www.hertzfreerider.se/')) return Response.json(feed)
  if (url.startsWith('https://qstash.test/')) return Response.json({ scheduleId: 'freerider-poll' })
  throw new Error(`oväntat anrop i testet: ${new URL(url).host}`)
}) as typeof fetch

const { POST } = await import('../app/api/poll/route')

async function sign(body: string, key = KEY, url = `${APP_URL}/api/poll`) {
  const hash = createHash('sha256').update(body).digest('base64url')
  return new SignJWT({ body: hash })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setIssuer('Upstash').setSubject(url).setIssuedAt().setNotBefore('0s').setExpirationTime('5m').setJti('test')
    .sign(new TextEncoder().encode(key))
}

const req = (body: string, signature?: string) =>
  new Request(`${APP_URL}/api/poll`, { method: 'POST', body, headers: signature ? { 'Upstash-Signature': signature } : {} })

const saves = () => calls.filter((c) => c.url.startsWith('https://qstash.test/v2/schedules/'))

beforeEach(() => { calls = [] })

test('utan eller med fel signatur → 401 och inga anrop', async () => {
  const body = '{"v":1,"seen":null}'
  assert.equal((await POST(req(body))).status, 401)
  assert.equal((await POST(req(body, await sign(body, 'fel-nyckel')))).status, 401)
  assert.equal((await POST(req(body, await sign(body, KEY, 'https://annan.test/api/poll')))).status, 401)
  assert.equal((await POST(req('{"v":1,"seen":[1,2,3]}', await sign(body)))).status, 401, 'manipulerad body')
  assert.equal(calls.length, 0)
})

test('första körningen: sparar state utan att röra Neon', async () => {
  const body = '{"v":1,"seen":null,"updatedAt":"2026-12-10T10:00:00.000Z"}'
  const res = await POST(req(body, await sign(body)))
  assert.equal(res.status, 200)
  assert.deepEqual(await res.json(), { ok: true, total: 3, fresh: 0, matched: 0, mailed: 0, stateChanged: true })
  assert.equal(saves().length, 1)
  const save = saves()[0]
  assert.equal(new Headers(save.init?.headers).get('upstash-schedule-id'), 'freerider-poll')
  assert.equal(new Headers(save.init?.headers).get('upstash-cron'), '*/30 * * * *')
  assert.ok(save.url.endsWith(`/v2/schedules/${APP_URL}/api/poll`))
  assert.deepEqual(JSON.parse(String(save.init?.body)).seen, [1, 2, 3])
  assert.equal(calls.filter((c) => c.url.includes('db.invalid')).length, 0)
})

test('inga nya resor och oförändrat state: ingen sparning, ingen Neon', async () => {
  const body = '{"v":1,"seen":[1,2,3]}'
  const res = await POST(req(body, await sign(body)))
  assert.deepEqual(await res.json(), { ok: true, total: 3, fresh: 0, matched: 0, mailed: 0, stateChanged: false })
  assert.equal(calls.length, 1)
})

test('resa som lämnat flödet släpps utan Neon', async () => {
  const body = '{"v":1,"seen":[1,2,3,4]}'
  const res = await POST(req(body, await sign(body)))
  assert.equal((await res.json()).stateChanged, true)
  assert.deepEqual(JSON.parse(String(saves()[0].init?.body)).seen, [1, 2, 3])
})

test('nya resor men Neon nås inte → 500 och state oförändrat', async () => {
  const body = '{"v":1,"seen":[1,2]}'
  const res = await POST(req(body, await sign(body)))
  assert.equal(res.status, 500)
  assert.equal((await res.json()).fresh, 1)
  assert.equal(saves().length, 0)
})
