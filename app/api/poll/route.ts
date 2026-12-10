import { fetchRoutesFresh, type Route } from '@/lib/hertz'
import { notifyNewRoutes } from '@/lib/notify'
import { freshIds, nextSeen, parseState, sameIds } from '@/lib/poll-state'
import { saveState, verifySignature } from '@/lib/qstash'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

const MAX_BYTES = 1_000_000
const NO_STORE = { 'Cache-Control': 'private, no-store' }
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: NO_STORE })

/**
 * Anropas av QStash-schemat (lib/qstash.ts). Body = state ({ v: 1, seen, updatedAt }).
 * Neon rörs bara när det finns nya resor. 5xx gör att QStash försöker igen med samma state.
 */
export async function POST(req: Request) {
  const raw = await req.text()
  if (raw.length > MAX_BYTES || !(await verifySignature(req, raw))) {
    return json({ ok: false, error: 'unauthorized' }, 401)
  }
  // updatedAt är bara information; ingen låsning (en gammal leverans gör ingen skada tack vare notifications-tabellen).
  const { seen } = parseState(raw)

  let routes: Route[]
  try {
    routes = await fetchRoutesFresh()
  } catch (err) {
    console.error('poll: kunde inte hämta flödet:', err instanceof Error ? err.message : 'okänt fel')
    return json({ ok: false, error: 'feed_failed' }, 502)
  }

  const current = routes.map((r) => r.id)
  const fresh = freshIds(current, seen)
  let matched = 0
  let mailed = 0
  if (fresh.length > 0) {
    const freshSet = new Set(fresh)
    try {
      const result = await notifyNewRoutes(routes.filter((r) => freshSet.has(r.id)))
      matched = result.matched
      mailed = result.mailed
      if (result.failed > 0) throw new Error(`${result.failed} mejl misslyckades`)
    } catch (err) {
      // Behåll gammalt state så att resorna tas om nästa gång.
      console.error('poll: notifiering misslyckades:', err instanceof Error ? err.message : 'okänt fel')
      return json({ ok: false, error: 'notify_failed', total: current.length, fresh: fresh.length, matched, mailed }, 500)
    }
  }

  const next = nextSeen(current, seen, fresh)
  let stateChanged = !sameIds(next, seen)
  if (stateChanged) {
    try {
      if ((await saveState(next)) !== 'saved') stateChanged = false
    } catch (err) {
      // Nästa leverans tar om samma resor; notifications-tabellen hindrar dubbla mejl.
      console.error('poll: kunde inte spara state:', err instanceof Error ? err.message : 'okänt fel')
      stateChanged = false
    }
  }

  console.log(`poll: ${current.length} resor, ${fresh.length} nya, ${matched} träffar, ${mailed} mejl${stateChanged ? ', state sparat' : ''}`)
  return json({ ok: true, total: current.length, fresh: fresh.length, matched, mailed, stateChanged })
}
