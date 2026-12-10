import 'server-only'
import { db } from './db'
import type { Route } from './hertz'
import { matchesMail, routeSummary, sendMail } from './mail'
import { matches } from './match'
import { listActiveWatchesWithEmail } from './watches'

type Pending = { email: string; notificationIds: string[]; items: { watchName: string; route: Route }[] }

export type NotifyResult = { matched: number; mailed: number; failed: number }

/**
 * Matchar nya resor mot aktiva bevakningar och mejlar. Det enda stället som rör Neon i pollningen.
 * Varje (bevakning, resa) mejlas en gång tack vare notifications-tabellen; misslyckas ett mejl
 * tas raderna bort så att nästa körning försöker igen.
 */
export async function notifyNewRoutes(routes: Route[]): Promise<NotifyResult> {
  if (routes.length === 0) return { matched: 0, mailed: 0, failed: 0 }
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

  return { matched, mailed, failed }
}
