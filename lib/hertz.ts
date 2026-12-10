// Hertz Freerider-flödet: typer, tolerant normalisering och hämtning.

export const HERTZ_FEED_URL = 'https://www.hertzfreerider.se/api/transport-routes/?country=SWEDEN'
export const HERTZ_BOOK_URL = 'https://www.hertzfreerider.se/sv-se/'

/** Direktlänk till Hertz bokningsflöde för en resa (kräver inloggning hos Hertz; annars hamnar man på startsidan). */
export function bookingUrl(route: { id: string }): string {
  return /^\d+$/.test(route.id) ? `https://www.hertzfreerider.se/booking-flow/sv-se#id=${route.id}` : HERTZ_BOOK_URL
}
export const USER_AGENT = 'freerider-bevakning/1.0 (+info@oskarostlind.se)'

export type Place = { name: string; city: string; lat: number | null; lon: number | null }

export type Route = {
  id: string
  from: Place
  to: Place
  availableAt: string
  latestReturn: string
  expireTime: string
  carModel: string
  distanceKm: number | null
  travelMinutes: number | null
}

type Obj = Record<string, unknown>

const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v)
const str = (v: unknown): string => (typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : '')
const num = (v: unknown): number | null => {
  const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN
  return Number.isFinite(n) ? n : null
}
const firstStr = (o: Obj, keys: string[]): string => {
  for (const k of keys) {
    const s = str(o[k])
    if (s) return s
  }
  return ''
}

function normalizePlace(raw: unknown, fallbackName: unknown): Place {
  const o = isObj(raw) ? raw : {}
  const addr = isObj(o.address) ? o.address : {}
  const lat = num(o.geoLat ?? o.latitude ?? o.lat)
  const lon = num(o.geoLon ?? o.longitude ?? o.lon ?? o.lng)
  return {
    name: firstStr(o, ['name', 'displayName']) || str(fallbackName),
    city: firstStr(o, ['city', 'town', 'cityName', 'municipality']) || firstStr(addr, ['city', 'town']),
    // 0,0 betyder i praktiken "saknas"
    lat: lat === 0 && lon === 0 ? null : lat,
    lon: lat === 0 && lon === 0 ? null : lon,
  }
}

/** Normaliserar ett enskilt rått route-objekt. Returnerar null om id saknas. */
export function normalizeRoute(raw: unknown, offer?: Obj): Route | null {
  if (!isObj(raw)) return null
  const id = str(raw.id)
  if (!id) return null
  const distance = num(raw.distance)
  return {
    id,
    from: normalizePlace(raw.pickupLocation, offer?.pickupLocationName ?? raw.pickupLocationName),
    to: normalizePlace(raw.returnLocation, offer?.returnLocationName ?? raw.returnLocationName),
    availableAt: str(raw.availableAt),
    latestReturn: str(raw.latestReturn),
    expireTime: str(raw.expireTime),
    carModel: str(raw.carModel) || (isObj(raw.carModel) ? firstStr(raw.carModel, ['name', 'model']) : ''),
    distanceKm: distance === null ? null : Math.round(distance),
    travelMinutes: num(raw.travelTime),
  }
}

/**
 * Plattar ut flödet till en lista med resor. Tål både flödets format
 * (array av erbjudanden med `routes`) och en platt array av route-objekt.
 */
export function normalizeRoutes(json: unknown): Route[] {
  if (!Array.isArray(json)) return []
  const out: Route[] = []
  const seen = new Set<string>()
  for (const item of json) {
    if (!isObj(item)) continue
    const pairs: [unknown, Obj | undefined][] = Array.isArray(item.routes)
      ? item.routes.map((r) => [r, item] as [unknown, Obj])
      : [[item, undefined]]
    for (const [raw, offer] of pairs) {
      const route = normalizeRoute(raw, offer)
      if (route && !seen.has(route.id)) {
        seen.add(route.id)
        out.push(route)
      }
    }
  }
  return out
}

async function getFeed(init: RequestInit & { next?: { revalidate: number } }): Promise<unknown> {
  const res = await fetch(HERTZ_FEED_URL, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
    signal: AbortSignal.timeout(15_000),
    ...init,
  })
  if (!res.ok) throw new Error(`Hertz svarade ${res.status}`)
  return res.json()
}

/** Hämtar flödet (cachat 5 min av Next). Kastar vid fel. */
export async function fetchRoutes(): Promise<Route[]> {
  return normalizeRoutes(await getFeed({ next: { revalidate: 300 } }))
}

/** Hämtar flödet utan cache (bevakningsmotorn). Kastar även vid oväntat format, så att state inte töms. */
export async function fetchRoutesFresh(): Promise<Route[]> {
  const json = await getFeed({ cache: 'no-store' })
  if (!Array.isArray(json)) throw new Error('Oväntat format på flödet')
  return normalizeRoutes(json)
}
