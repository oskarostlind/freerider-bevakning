import Link from 'next/link'
import { deleteWatch, toggleWatch } from '@/app/actions/watches'
import { ConfirmButton } from '@/components/ConfirmButton'
import { requireUser } from '@/lib/auth'
import { HERTZ_BOOK_URL, fetchRoutes, type Route } from '@/lib/hertz'
import { matches } from '@/lib/match'
import { formatTime, toNaive } from '@/lib/time'
import { listWatches, type Watch } from '@/lib/watches'

const MAX_ROWS = 15

function describe(w: Watch): string {
  const from = w.from_label ? `${w.from_label} (${w.from_radius_km ?? 20} km)` : 'Var som helst'
  const to = w.to_label ? `${w.to_label} (${w.to_radius_km ?? 20} km)` : 'var som helst'
  const parts = [`${from} → ${to}`]
  if (w.date_from || w.date_to) parts.push(`${w.date_from ?? '…'} – ${w.date_to ?? '…'}`)
  if (w.car_query) parts.push(`bil: ${w.car_query}`)
  return parts.join(' · ')
}

function TripRow({ r }: { r: Route }) {
  return (
    <li className="py-3 text-sm">
      <div className="font-medium">
        {r.from.name || r.from.city || '?'} → {r.to.name || r.to.city || '?'}
      </div>
      {r.carModel && <div className="text-neutral-700">{r.carModel}</div>}
      <div className="text-neutral-600">
        Från {formatTime(r.availableAt)} · åter senast {formatTime(r.latestReturn)}
        {r.distanceKm !== null && ` · ${r.distanceKm} km`}
      </div>
      <a href={HERTZ_BOOK_URL} target="_blank" rel="noopener noreferrer" className="link mt-1 inline-block">
        Boka hos Hertz
      </a>
    </li>
  )
}

export default async function Dashboard() {
  const user = await requireUser()
  const [watches, feed] = await Promise.all([
    listWatches(user.id),
    fetchRoutes().then(
      (routes) => ({ routes, ok: true as const }),
      (err) => {
        console.error('Kunde inte hämta Hertz-flödet:', err instanceof Error ? err.message : 'okänt fel')
        return { routes: [] as Route[], ok: false as const }
      },
    ),
  ])
  const now = new Date()
  const byStart = (a: Route, b: Route) => (toNaive(a.availableAt) ?? '').localeCompare(toNaive(b.availableAt) ?? '')

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Mina bevakningar</h1>
        <Link href="/bevakning/ny" className="btn-primary">
          Ny bevakning
        </Link>
      </div>

      {!feed.ok && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
          Kunde inte hämta resor från Hertz just nu. Bevakningarna fungerar ändå – försök igen om en stund.
        </p>
      )}

      {watches.length === 0 && (
        <div className="card text-sm text-neutral-600">
          Du har inga bevakningar än. Skapa en så mejlar vi när en ny resa matchar.
        </div>
      )}

      {watches.map((w) => {
        const trips = w.active ? feed.routes.filter((r) => matches(w, r, now)).sort(byStart) : []
        return (
          <section key={w.id} className={`card ${w.active ? '' : 'opacity-60'}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-semibold break-words">{w.name}</h2>
                <p className="text-sm text-neutral-600 break-words">{describe(w)}</p>
              </div>
              <form action={toggleWatch}>
                <input type="hidden" name="id" value={w.id} />
                <button
                  type="submit"
                  role="switch"
                  aria-checked={w.active}
                  aria-label={w.active ? 'Pausa bevakningen' : 'Aktivera bevakningen'}
                  className={`relative h-7 w-12 shrink-0 rounded-full transition ${w.active ? 'bg-green-600' : 'bg-neutral-300'}`}
                >
                  <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${w.active ? 'left-6' : 'left-1'}`} />
                </button>
              </form>
            </div>

            <div className="mt-2 flex gap-2">
              <Link href={`/bevakning/${w.id}`} className="btn">
                Redigera
              </Link>
              <form action={deleteWatch}>
                <input type="hidden" name="id" value={w.id} />
                <ConfirmButton message={`Ta bort bevakningen "${w.name}"?`} className="btn text-red-700">
                  Ta bort
                </ConfirmButton>
              </form>
            </div>

            {w.active && feed.ok && (
              <div className="mt-3 border-t border-neutral-100 pt-1">
                {trips.length === 0 ? (
                  <p className="pt-2 text-sm text-neutral-500">Inga matchande resor just nu.</p>
                ) : (
                  <>
                    <ul className="divide-y divide-neutral-100">
                      {trips.slice(0, MAX_ROWS).map((r) => (
                        <TripRow key={r.id} r={r} />
                      ))}
                    </ul>
                    {trips.length > MAX_ROWS && (
                      <p className="text-sm text-neutral-500">+ {trips.length - MAX_ROWS} till</p>
                    )}
                  </>
                )}
              </div>
            )}
            {!w.active && <p className="mt-3 text-sm text-neutral-500">Pausad – du får inga mejl.</p>}
          </section>
        )
      })}
    </div>
  )
}
