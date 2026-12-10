import 'server-only'
import { Client, Receiver, type Schedule } from '@upstash/qstash'
import { parseState, serializeState } from './poll-state'

/**
 * Bevakningsmotorn via Upstash QStash. Ett enda schema (fast id) anropar POST /api/poll,
 * och schemats body bär state ({ v: 1, seen, updatedAt }). När de sedda id:na ändras skapas
 * samma schema om med ny body (QStash skriver över ett schema med samma id).
 * Ingen databas behövs för state, så Neon får sova tills det finns nya resor.
 * Saknas env (lokalt, bygge) görs inga anrop.
 */
export const SCHEDULE_ID = 'freerider-poll'
export const POLL_CRON = '*/30 * * * *'
export const POLL_PATH = '/api/poll'

const read = (name: string) => process.env[name]?.trim() || undefined

/** Leveransadressen, `${APP_URL}/api/poll`, eller null när APP_URL saknas. */
export function pollUrl(): string | null {
  const base = read('APP_URL')?.replace(/\/+$/, '')
  return base ? `${base}${POLL_PATH}` : null
}

/** QStash-token och APP_URL finns (krävs för att skapa/läsa schemat). */
export function qstashConfigured(): boolean {
  return Boolean(read('QSTASH_TOKEN') && pollUrl())
}

function client(): Client | null {
  const token = read('QSTASH_TOKEN')
  if (!token || !pollUrl()) return null
  // QSTASH_URL sätts av Vercel-integrationen (regionspecifik); annars SDK:ns standard.
  const baseUrl = read('QSTASH_URL')
  return new Client({ token, ...(baseUrl ? { baseUrl } : {}), devMode: false, retry: { retries: 2 } })
}

/** Verifierar `Upstash-Signature` mot `${APP_URL}/api/poll`. Kastar aldrig. */
export async function verifySignature(request: Request, rawBody: string): Promise<boolean> {
  const currentSigningKey = read('QSTASH_CURRENT_SIGNING_KEY')
  const nextSigningKey = read('QSTASH_NEXT_SIGNING_KEY')
  const signature = request.headers.get('upstash-signature')
  const url = pollUrl()
  if (!currentSigningKey || !nextSigningKey || !signature || !url) return false
  try {
    return await new Receiver({ currentSigningKey, nextSigningKey, devMode: false }).verify({
      signature,
      body: rawBody,
      url,
      clockTolerance: 5,
      upstashRegion: request.headers.get('upstash-region') ?? undefined,
    })
  } catch {
    return false
  }
}

async function upsert(c: Client, seen: string[] | null): Promise<void> {
  await c.schedules.create({
    scheduleId: SCHEDULE_ID,
    destination: pollUrl()!,
    cron: POLL_CRON,
    method: 'POST',
    retries: 2,
    headers: { 'Content-Type': 'application/json' },
    body: serializeState(seen),
  })
}

async function getSchedule(c: Client): Promise<Schedule | null> {
  try {
    return await c.schedules.get(SCHEDULE_ID)
  } catch (err) {
    const status = (err as { status?: number }).status
    if (status === 404 || /not found/i.test(err instanceof Error ? err.message : '')) return null
    throw err
  }
}

/** Skapar schemat med tomt state om det saknas. Återställer aldrig ett befintligt state. */
export async function ensureSchedule(): Promise<'not-configured' | 'exists' | 'created'> {
  const c = client()
  if (!c) return 'not-configured'
  if (await getSchedule(c)) return 'exists'
  await upsert(c, null)
  return 'created'
}

/** Sparar nya sedda id:n genom att skriva över schemat (samma id, ny body). Kastar vid fel. */
export async function saveState(seen: string[]): Promise<'not-configured' | 'saved'> {
  const c = client()
  if (!c) return 'not-configured'
  await upsert(c, seen)
  return 'saved'
}

export type ScheduleStatus = { exists: boolean; cron?: string; isPaused?: boolean; seenCount: number | null; updatedAt: string | null }

/** Läser schemat från QStash. null = inte konfigurerat. Kastar vid nätverks-/API-fel. */
export async function getScheduleStatus(): Promise<ScheduleStatus | null> {
  const c = client()
  if (!c) return null
  const s = await getSchedule(c)
  if (!s) return { exists: false, seenCount: null, updatedAt: null }
  const raw = s.body ?? (s.bodyBase64 ? Buffer.from(s.bodyBase64, 'base64').toString('utf8') : '')
  const state = parseState(raw)
  return { exists: true, cron: s.cron, isPaused: s.isPaused, seenCount: state.seen?.size ?? null, updatedAt: state.updatedAt }
}
