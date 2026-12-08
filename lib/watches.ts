import 'server-only'
import { db } from './db'
import type { WatchCriteria } from './match'

export type Watch = WatchCriteria & { id: string; name: string; active: boolean }

// date som text för att slippa tidszonstolkning; id som text (bigint).
const columns = (prefix = '') =>
  [
    'id::text', 'name', 'active',
    'from_label', 'from_lat', 'from_lon', 'from_radius_km',
    'to_label', 'to_lat', 'to_lon', 'to_radius_km',
    'date_from::text', 'date_to::text', 'car_query',
  ]
    .map((c) => prefix + c)
    .join(', ')

export async function listWatches(userId: string): Promise<Watch[]> {
  return (await db().query(
    `select ${columns()} from watches where user_id = $1 order by created_at`,
    [userId],
  )) as Watch[]
}

export async function getWatch(userId: string, id: string): Promise<Watch | null> {
  if (!/^\d{1,18}$/.test(id)) return null
  const rows = (await db().query(`select ${columns()} from watches where id = $1 and user_id = $2`, [
    id,
    userId,
  ])) as Watch[]
  return rows[0] ?? null
}

export async function listActiveWatchesWithEmail(): Promise<(Watch & { user_id: string; email: string })[]> {
  return (await db().query(
    `select ${columns('w.')}, w.user_id::text, u.email from watches w join users u on u.id = w.user_id where w.active order by w.user_id`,
  )) as (Watch & { user_id: string; email: string })[]
}
