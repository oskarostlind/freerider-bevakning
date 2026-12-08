// Rena visningshjälpare. Ändrar inga data – används bara för hur saker ritas upp.

const KIOSK = /\s*(?:[/&,]\s*)?(?:self[\s-]*service[\s-]*kiosk|ssk)\b\s*/i

/** Delar upp ett stationsnamn i visningsnamn och om det har självbetjäningskiosk. */
export function stationDisplay(name: string): { name: string; kiosk: boolean } {
  const raw = (name || '').trim()
  if (!KIOSK.test(raw)) return { name: raw, kiosk: false }
  const cleaned = raw
    .replace(KIOSK, ' ')
    .replace(/\s*[/&,]\s*$/, '')
    .replace(/\(\s*\)/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
  return { name: cleaned || raw, kiosk: true }
}

const KEEP_UPPER = new Set(['AWD', 'FWD', '4X4', 'PHEV', 'TCE', 'TSI', 'HGV', 'EV', 'SUV'])
const BRANDS: Record<string, string> = { 'LYNK & CO': 'Lynk & Co', 'LYNK&CO': 'Lynk & Co' }

function tidyToken(t: string): string {
  if (/[\d/-]/.test(t) || KEEP_UPPER.has(t)) return t
  if (t === 'AUT') return 'aut'
  if (t.length <= 2) return t
  return t.charAt(0) + t.slice(1).toLowerCase()
}

/**
 * Hertz bilmodeller kommer i VERSALER med förkortningar, t.ex. "VOLVO XC60 RECH T8 AUT AWD R-D".
 * Returnerar en kort rubrik ("Volvo XC60") och resten som detalj ("Rech T8 aut AWD R-D").
 */
export function carDisplay(model: string): { title: string; detail: string } {
  const raw = (model || '').trim().replace(/\s+/g, ' ')
  if (!raw) return { title: '', detail: '' }
  if (raw !== raw.toUpperCase()) return { title: raw, detail: '' }
  let brand = ''
  let rest = raw
  for (const key of Object.keys(BRANDS)) {
    if (raw.startsWith(key + ' ') || raw === key) {
      brand = BRANDS[key]
      rest = raw.slice(key.length).trim()
    }
  }
  const tokens = rest.split(' ').filter(Boolean)
  if (!brand) brand = tidyToken(tokens.shift() ?? '')
  const model1 = tokens.shift()
  const title = model1 ? `${brand} ${tidyToken(model1)}` : brand
  return { title, detail: tokens.map(tidyToken).join(' ') }
}

const dayFmt = new Intl.DateTimeFormat('sv-SE', { timeZone: 'UTC', day: 'numeric', month: 'short' })

/** "2026-12-10" → "10 dec." */
export function formatDay(value: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  if (!m) return value
  return dayFmt.format(new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))))
}

/** 95 → "1 h 35 min" */
export function formatDuration(minutes: number | null): string | null {
  if (minutes === null || !Number.isFinite(minutes) || minutes <= 0) return null
  const h = Math.floor(minutes / 60)
  const m = Math.round(minutes % 60)
  if (!h) return `${m} min`
  return m ? `${h} h ${m} min` : `${h} h`
}

export function plural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`
}
