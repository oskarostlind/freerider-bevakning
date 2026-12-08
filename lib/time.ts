// Hertz anger tider som lokal tid utan offset (Europe/Stockholm), t.ex. "2026-12-08T06:15:00".
// Vi jämför därför som "naiva" strängar på formen YYYY-MM-DDTHH:mm:ss.

const NAIVE = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?(?:\.\d+)?$/
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/

const stockholmFmt = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Stockholm',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

/** Ett Date-ögonblick som naiv Stockholmstid. */
export function toStockholmNaive(d: Date): string {
  const p = Object.fromEntries(stockholmFmt.formatToParts(d).map((x) => [x.type, x.value]))
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}`
}

/** Normaliserar en tidssträng till naiv Stockholmstid, eller null om den inte går att tolka. */
export function toNaive(value: string | null | undefined): string | null {
  if (!value) return null
  const s = value.trim()
  const m = NAIVE.exec(s)
  if (m) return `${m[1]}T${m[2]}:${m[3]}:${m[4] ?? '00'}`
  if (DATE_ONLY.test(s)) return `${s}T00:00:00`
  // Med offset/Z: konvertera till Stockholmstid
  if (/[zZ]|[+-]\d{2}:?\d{2}$/.test(s)) {
    const d = new Date(s)
    if (!Number.isNaN(d.getTime())) return toStockholmNaive(d)
  }
  return null
}

const displayFmt = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'UTC',
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

/** Formaterar t.ex. "mån 8 dec. 06:15". Visar råsträngen om den inte går att tolka. */
export function formatTime(value: string): string {
  const n = toNaive(value)
  if (!n) return value || '–'
  const [d, t] = n.split('T')
  const [y, mo, da] = d.split('-').map(Number)
  const [h, mi] = t.split(':').map(Number)
  return displayFmt.format(new Date(Date.UTC(y, mo - 1, da, h, mi)))
}
