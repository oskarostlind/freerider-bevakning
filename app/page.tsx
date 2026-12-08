import Link from 'next/link'
import { Suspense } from 'react'
import { deleteWatch, toggleWatch } from '@/app/actions/watches'
import { ConfirmButton } from '@/components/ConfirmButton'
import { DashboardSkeleton } from '@/components/DashboardSkeleton'
import { formatDay, plural } from '@/components/display'
import { IconAlert, IconPencil, IconPlus, IconTrash } from '@/components/icons'
import { EmptyBoard, EmptyRoad } from '@/components/Illustrations'
import { Joined } from '@/components/Sep'
import { SwitchButton } from '@/components/SwitchButton'
import { TripCard } from '@/components/TripCard'
import { requireUser } from '@/lib/auth'
import { bookingUrl, fetchRoutes, type Route } from '@/lib/hertz'
import { matches } from '@/lib/match'
import { toNaive } from '@/lib/time'
import { listWatches, type Watch } from '@/lib/watches'

const MAX_ROWS = 15

/** En läsbar rad, t.ex. "Från Luleå, 60 km · till var som helst · bil: Volvo". */
function summary(w: Watch): string[] {
  const from = w.from_label ? `Från ${w.from_label}, ${w.from_radius_km ?? 20} km` : 'Från var som helst'
  const to = w.to_label ? `till ${w.to_label}, ${w.to_radius_km ?? 20} km` : 'till var som helst'
  const parts = [from, to]
  if (w.date_from || w.date_to) {
    parts.push(`${w.date_from ? formatDay(w.date_from) : '…'} – ${w.date_to ? formatDay(w.date_to) : '…'}`)
  }
  if (w.car_query) parts.push(`bil: ${w.car_query}`)
  return parts
}

function NewWatchButton({ className = '' }: { className?: string }) {
  return (
    <Link href="/bevakning/ny" className={`btn-primary ${className}`}>
      <IconPlus width={18} height={18} />
      Ny bevakning
    </Link>
  )
}

function WatchSection({ w, trips, feedOk }: { w: Watch; trips: Route[]; feedOk: boolean }) {
  const count = trips.length
  return (
    <section
      aria-labelledby={`w-${w.id}`}
      className="border-t border-line pt-5 lg:grid lg:grid-cols-[17rem_1fr] lg:gap-8 lg:pt-7"
    >
      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <h2
              id={`w-${w.id}`}
              className={`font-display text-[1.75rem] leading-[1.05] font-extrabold [overflow-wrap:anywhere] ${w.active ? '' : 'text-muted'}`}
            >
              {w.name}
            </h2>
            <p className={`mt-1.5 text-[0.95rem] leading-snug [overflow-wrap:anywhere] ${w.active ? 'text-ink-soft' : 'text-muted'}`}>
              <Joined parts={summary(w)} />
            </p>
          </div>
          <form action={toggleWatch}>
            <input type="hidden" name="id" value={w.id} />
            <SwitchButton active={w.active} />
          </form>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          {!w.active ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-2.5 py-1 text-xs font-semibold text-muted">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-muted" />
              Pausad
            </span>
          ) : feedOk ? (
            <span
              className={`tnum inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
                count > 0 ? 'bg-amber text-amber-ink' : 'bg-surface-2 text-muted'
              }`}
            >
              {plural(count, 'resa', 'resor')} just nu
            </span>
          ) : (
            <span />
          )}
          <div className="-mr-2 flex items-center">
            <Link href={`/bevakning/${w.id}`} className="icon-btn" title="Redigera">
              <IconPencil />
              <span className="sr-only">Redigera</span>
            </Link>
            <form action={deleteWatch}>
              <input type="hidden" name="id" value={w.id} />
              <ConfirmButton message={`Ta bort bevakningen "${w.name}"?`} className="icon-btn hover:!bg-danger-soft hover:!text-danger">
                <IconTrash />
                <span className="sr-only">Ta bort</span>
              </ConfirmButton>
            </form>
          </div>
        </div>
      </div>

      <div className="mt-4 lg:mt-0">
        {!w.active ? (
          <p className="rounded-2xl border border-dashed border-line-strong px-4 py-5 text-sm text-muted">
            Pausad – du får inga mejl.
          </p>
        ) : !feedOk ? null : count === 0 ? (
          <div className="flex items-center gap-4 rounded-2xl border border-dashed border-line-strong px-4 py-4">
            <EmptyRoad className="w-24 shrink-0" />
            <p className="text-sm leading-relaxed text-muted">Inga resor just nu — du får mejl när en dyker upp.</p>
          </div>
        ) : (
          <>
            <ul className="grid gap-3 xl:grid-cols-2">
              {trips.slice(0, MAX_ROWS).map((r) => (
                <TripCard key={r.id} r={r} bookUrl={bookingUrl(r)} />
              ))}
            </ul>
            {count > MAX_ROWS && <p className="mt-3 text-sm text-muted">+ {count - MAX_ROWS} till</p>}
          </>
        )}
      </div>
    </section>
  )
}

export default async function Dashboard() {
  // Inloggningskollen sker före Suspense-gränsen så att omdirigeringen fortfarande blir en riktig 307.
  const user = await requireUser()
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent userId={user.id} />
    </Suspense>
  )
}

async function DashboardContent({ userId }: { userId: string }) {
  const [watches, feed] = await Promise.all([
    listWatches(userId),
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

  const rows = watches.map((w) => ({
    w,
    trips: w.active ? feed.routes.filter((r) => matches(w, r, now)).sort(byStart) : [],
  }))
  const uniqueTrips = new Set(rows.flatMap((x) => x.trips.map((r) => r.id))).size

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 sm:mb-8">
        <div className="min-w-0">
          <h1 className="font-display text-[2.5rem] leading-none font-extrabold sm:text-5xl">Mina bevakningar</h1>
          {watches.length > 0 && (
            <p className="tnum mt-2.5 flex items-center gap-2 text-[0.95rem] text-ink-soft">
              {feed.ok && uniqueTrips > 0 && (
                <span aria-hidden="true" className="relative flex size-2.5">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-amber opacity-60" />
                  <span className="relative inline-flex size-2.5 rounded-full bg-amber" />
                </span>
              )}
              <span>
                <Joined
                  parts={[plural(watches.length, 'bevakning', 'bevakningar'), ...(feed.ok ? [`${plural(uniqueTrips, 'resa', 'resor')} just nu`] : [])]}
                />
              </span>
            </p>
          )}
        </div>
        {watches.length > 0 && <NewWatchButton className="w-full sm:w-auto" />}
      </div>

      {!feed.ok && (
        <p role="status" className="mb-6 flex items-start gap-2.5 rounded-2xl border border-amber/50 bg-amber-soft px-4 py-3 text-sm text-amber-text">
          <IconAlert className="mt-px shrink-0" width={18} height={18} />
          <span>Kunde inte hämta resor från Hertz just nu. Bevakningarna fungerar ändå – försök igen om en stund.</span>
        </p>
      )}

      {watches.length === 0 ? (
        <div className="card mx-auto flex max-w-xl flex-col items-center px-6 py-10 text-center sm:py-12">
          <EmptyBoard className="mb-6 w-56 max-w-full" />
          <h2 className="font-display text-3xl leading-tight font-extrabold">Bevaka en sträcka</h2>
          <p className="mt-2 max-w-sm leading-relaxed text-muted">
            Välj orter att åka från eller till. När en ny Freerider-resa matchar får du ett mejl direkt.
          </p>
          <NewWatchButton className="mt-6 w-full sm:w-auto" />
        </div>
      ) : (
        <div className="space-y-8 lg:space-y-10">
          {rows.map(({ w, trips }) => (
            <WatchSection key={w.id} w={w} trips={trips} feedOk={feed.ok} />
          ))}
        </div>
      )}
    </div>
  )
}
