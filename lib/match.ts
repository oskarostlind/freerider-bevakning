// Rena matchningsfunktioner – inga sidoeffekter, lätta att testa.
import type { Place, Route } from './hertz'
import { toNaive, toStockholmNaive } from './time'

export type WatchCriteria = {
  from_label: string | null
  from_lat: number | null
  from_lon: number | null
  from_radius_km: number | null
  to_label: string | null
  to_lat: number | null
  to_lon: number | null
  to_radius_km: number | null
  date_from: string | null // YYYY-MM-DD
  date_to: string | null
  car_query: string | null
}

const DEFAULT_RADIUS_KM = 20

export function haversineKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const rad = (d: number) => (d * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLon = rad(b.lon - a.lon)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)))
}

export function placeMatches(
  label: string | null,
  lat: number | null,
  lon: number | null,
  radiusKm: number | null,
  place: Place,
): boolean {
  const hasWatchCoords = lat !== null && lon !== null
  if (!hasWatchCoords && !label) return true // "var som helst"
  if (hasWatchCoords && place.lat !== null && place.lon !== null) {
    return haversineKm({ lat, lon }, { lat: place.lat, lon: place.lon }) <= (radiusKm ?? DEFAULT_RADIUS_KM)
  }
  if (!label) return false
  const q = label.toLowerCase()
  return place.name.toLowerCase().includes(q) || place.city.toLowerCase().includes(q)
}

export function datesMatch(dateFrom: string | null, dateTo: string | null, route: Route): boolean {
  const start = dateFrom ? `${dateFrom}T00:00:00` : null
  const end = dateTo ? `${dateTo}T23:59:59` : null
  const available = toNaive(route.availableAt)
  const latest = toNaive(route.latestReturn)
  // Överlapp: [available, latest] ∩ [start, end] ≠ ∅, öppet där något saknas
  if (end && available && available > end) return false
  if (start && latest && latest < start) return false
  return true
}

export function carMatches(query: string | null, route: Route): boolean {
  const q = query?.trim().toLowerCase()
  return !q || route.carModel.toLowerCase().includes(q)
}

/** Har resan gått ut? Otolkbar tid räknas som inte utgången. */
export function isExpired(route: Route, now: Date = new Date()): boolean {
  const exp = toNaive(route.expireTime)
  return exp !== null && exp < toStockholmNaive(now)
}

export function matches(watch: WatchCriteria, route: Route, now: Date = new Date()): boolean {
  return (
    !isExpired(route, now) &&
    placeMatches(watch.from_label, watch.from_lat, watch.from_lon, watch.from_radius_km, route.from) &&
    placeMatches(watch.to_label, watch.to_lat, watch.to_lon, watch.to_radius_km, route.to) &&
    datesMatch(watch.date_from, watch.date_to, route) &&
    carMatches(watch.car_query, route)
  )
}
