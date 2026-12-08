import { carDisplay, formatDuration, stationDisplay } from '@/components/display'
import { IconCar, IconExternal } from '@/components/icons'
import { Joined } from '@/components/Sep'
import type { Place, Route } from '@/lib/hertz'
import { formatTime } from '@/lib/time'

function Stop({ place, kind }: { place: Place; kind: 'from' | 'to' }) {
  const raw = place.name || place.city || '?'
  const { name, kiosk } = stationDisplay(raw)
  // Visa orten bara när den tillför något (t.ex. "Karlshamn Ahlberg Bil" i Asarum).
  const cityWord = place.city.split(/[\s(,/]+/)[0]?.toLowerCase() ?? ''
  const showCity = Boolean(cityWord) && !name.toLowerCase().includes(cityWord)
  return (
    <li className="relative pl-7">
      {/* rälsen: prick + streckad väg mot nästa/föregående stopp */}
      <span
        aria-hidden="true"
        className={`absolute top-[0.55rem] left-0 size-3.5 rounded-full ${
          kind === 'from' ? 'bg-pine-text' : 'border-[3px] border-amber bg-surface'
        }`}
      />
      <span
        aria-hidden="true"
        className={`absolute left-[0.375rem] border-l-2 border-dotted border-line-strong ${
          kind === 'from' ? 'top-[1.4rem] -bottom-1' : '-top-1 h-[0.6rem]'
        }`}
      />
      <span className="sr-only">{kind === 'from' ? 'Från: ' : 'Till: '}</span>
      <span className="font-display text-[1.35rem] leading-[1.15] font-bold [overflow-wrap:anywhere]">{name}</span>
      {kiosk && (
        <span className="ml-2 inline-block translate-y-[-0.15rem] rounded-md border border-line-strong px-1.5 py-px align-middle text-[0.7rem] font-semibold text-muted">
          Kiosk
        </span>
      )}
      {showCity && <span className="block text-sm text-muted">{place.city}</span>}
    </li>
  )
}

export function TripCard({ r, bookUrl }: { r: Route; bookUrl: string }) {
  const car = carDisplay(r.carModel)
  const duration = formatDuration(r.travelMinutes)
  const leg = [r.distanceKm !== null ? `${r.distanceKm.toLocaleString('sv-SE')} km` : null, duration ? `ca ${duration}` : null].filter(Boolean)

  return (
    <li className="flex flex-col rounded-2xl border border-line bg-surface p-4 shadow-card">
      <ol className="space-y-0">
        <Stop place={r.from} kind="from" />
        <li aria-hidden={leg.length === 0} className="relative min-h-5 py-2 pl-7">
          <span aria-hidden="true" className="absolute inset-y-0 left-[0.375rem] border-l-2 border-dotted border-line-strong" />
          {leg.length > 0 && <span className="tnum text-sm font-semibold text-muted"><Joined parts={leg as string[]} /></span>}
        </li>
        <Stop place={r.to} kind="to" />
      </ol>

      <dl className="mt-4 mb-3 grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-xl bg-surface-2 px-3 py-2">
          <dt className="text-xs text-muted">Hämta från</dt>
          <dd className="tnum font-semibold">{formatTime(r.availableAt)}</dd>
        </div>
        <div className="rounded-xl bg-surface-2 px-3 py-2">
          <dt className="text-xs text-muted">Åter senast</dt>
          <dd className="tnum font-semibold">{formatTime(r.latestReturn)}</dd>
        </div>
        {car.title && (
          <div className="col-span-2 rounded-xl bg-surface-2 px-3 py-2">
            <dt className="sr-only">Bil</dt>
            <dd className="flex items-center gap-2.5" title={r.carModel}>
              <IconCar className="shrink-0 text-muted" />
              <span className="min-w-0">
                <span className="font-semibold">{car.title}</span>
                {car.detail && <span className="text-muted"> {car.detail}</span>}
              </span>
            </dd>
          </div>
        )}
      </dl>

      <a href={bookUrl} target="_blank" rel="noopener noreferrer" className="btn-primary mt-auto w-full">
        Boka hos Hertz
        <IconExternal width={17} height={17} />
        <span className="sr-only"> (öppnas i ny flik)</span>
      </a>
    </li>
  )
}
