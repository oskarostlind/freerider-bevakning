import { z } from 'zod'
import { db } from '@/lib/db'
import { normalizeRoute, type Route } from '@/lib/hertz'
import { matchesMail, routeSummary, sendMail } from '@/lib/mail'
import { matches } from '@/lib/match'
import { verifyGithubOidc } from '@/lib/oidc'
import { listActiveWatchesWithEmail } from '@/lib/watches'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

const MAX_BYTES = 2_000_000
// Pollern skickar råa route-objekt från Hertz-flödet; normaliseringen sker här.
const bodySchema = z.object({ routes: z.array(z.unknown()).max(500) })

type Pending = { email: string; notificationIds: string[]; items: { watchName: string; route: Route }[] }

export async function POST(req: Request) {
  if (!(await verifyGithubOidc(req.headers.get('authorization')))) {
    return Response.json({ ok: false, error: 'unauthorized' }, { status: 401 })
  }

  if (Number(req.headers.get('content-length') ?? 0) > MAX_BYTES) {
    return Response.json({ ok: false, error: 'too large' }, { status: 413 })
  }
  const text = await req.text()
  if (text.length > MAX_BYTES) return Response.json({ ok: false, error: 'too large' }, { status: 413 })
  let json: unknown
  try {
    json = JSON.parse(text)
  } catch {
    return Response.json({ ok: false, error: 'invalid json' }, { status: 400 })
  }
  const body = bodySchema.safeParse(json)
  if (!body.success) return Response.json({ ok: false, error: 'invalid body' }, { status: 400 })

  const routes = body.data.routes.map((r) => normalizeRoute(r)).filter((r): r is Route => r !== null)
  const sql = db()
  const watches = await listActiveWatchesWithEmail()
  const now = new Date()
  const byUser = new Map<string, Pending>()
  let matched = 0

  for (const watch of watches) {
    const hits = routes.filter((r) => matches(watch, r, now))
    if (hits.length === 0) continue
    // En rad per (bevakning, resa); "on conflict do nothing" gör att varje par bara mejlas en gång.
    const inserted = (await sql.query(
      `insert into notifications (watch_id, route_id, summary)
       select $1, t.route_id, t.summary from unnest($2::text[], $3::text[]) as t(route_id, summary)
       on conflict (watch_id, route_id) do nothing
       returning id::text, route_id`,
      [watch.id, hits.map((r) => r.id), hits.map(routeSummary)],
    )) as { id: string; route_id: string }[]
    if (inserted.length === 0) continue

    matched += inserted.length
    const pending = byUser.get(watch.user_id) ?? { email: watch.email, notificationIds: [], items: [] }
    for (const row of inserted) {
      pending.notificationIds.push(row.id)
      pending.items.push({ watchName: watch.name, route: hits.find((r) => r.id === row.route_id)! })
    }
    byUser.set(watch.user_id, pending)
  }

  let mailed = 0
  let failed = 0
  for (const pending of byUser.values()) {
    try {
      await sendMail(matchesMail(pending.email, pending.items))
      mailed++
    } catch (err) {
      failed++
      console.error('Mejl misslyckades:', err instanceof Error ? err.message : 'okänt fel')
      // Ta bort raderna så att nästa körning försöker igen.
      await sql`delete from notifications where id = any(${pending.notificationIds}::bigint[])`
    }
  }

  return Response.json({ ok: failed === 0, matched, mailed, failed }, { status: failed ? 500 : 200 })
}
