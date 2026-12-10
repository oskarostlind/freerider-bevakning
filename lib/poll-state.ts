// Ren logik för bevakningsmotorns state (inga nätverksanrop, testbar).
// State ligger i QStash-schemats body: { v: 1, seen: number[] | null, updatedAt }.

export type PollState = { seen: Set<string> | null; updatedAt: string | null }

/** Tolkar body från QStash. Trasig eller saknad state behandlas som första körningen. */
export function parseState(raw: string): PollState {
  try {
    const json = JSON.parse(raw) as unknown
    if (typeof json !== 'object' || json === null) return { seen: null, updatedAt: null }
    const { v, seen, updatedAt } = json as Record<string, unknown>
    const at = typeof updatedAt === 'string' ? updatedAt : null
    if (v !== 1 || !Array.isArray(seen)) return { seen: null, updatedAt: at }
    if (!seen.every((id) => typeof id === 'number' || (typeof id === 'string' && id !== ''))) {
      return { seen: null, updatedAt: at }
    }
    return { seen: new Set(seen.map(String)), updatedAt: at }
  } catch {
    return { seen: null, updatedAt: null }
  }
}

/** Body att spara. Numeriska id:n sparas som tal (kortare), övriga som text. */
export function serializeState(seen: string[] | null, now = new Date()): string {
  const ids = seen?.map((id) => (/^\d{1,15}$/.test(id) ? Number(id) : id)) ?? null
  return JSON.stringify({ v: 1, seen: ids, updatedAt: now.toISOString() })
}

/** Nya resor = de i flödet som inte setts. Första körningen (seen = null) notifierar inget. */
export function freshIds(current: string[], seen: Set<string> | null): string[] {
  return seen === null ? [] : current.filter((id) => !seen.has(id))
}

/**
 * Nytt state = resor i flödet som redan setts eller nu hanterats (samma som gamla pollern).
 * Första körningen: allt i flödet. Resor som lämnat flödet släpps.
 */
export function nextSeen(current: string[], seen: Set<string> | null, handled: Iterable<string>): string[] {
  if (seen === null) return [...new Set(current)].sort()
  const done = new Set(handled)
  return [...new Set(current.filter((id) => seen.has(id) || done.has(id)))].sort()
}

export function sameIds(next: string[], seen: Set<string> | null): boolean {
  return seen !== null && seen.size === next.length && next.every((id) => seen.has(id))
}
