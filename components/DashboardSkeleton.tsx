// Visas medan bevakningar och Hertz-flödet hämtas.
export function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Hämtar resor…</span>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
        <div>
          <div className="font-display text-[2.5rem] leading-none font-extrabold sm:text-5xl">Mina bevakningar</div>
          <div className="skeleton mt-3 h-4 w-52 rounded-full" />
        </div>
        <div className="skeleton h-11 w-full rounded-xl sm:w-40" />
      </div>
      <div className="space-y-8">
        {[0, 1].map((i) => (
          <div key={i} className="border-t border-line pt-5 lg:grid lg:grid-cols-[17rem_1fr] lg:gap-8 lg:pt-7">
            <div>
              <div className="skeleton h-7 w-44 rounded-lg" />
              <div className="skeleton mt-3 h-4 w-64 max-w-full rounded-full" />
              <div className="skeleton mt-4 h-6 w-28 rounded-full" />
            </div>
            <div className="mt-4 grid gap-3 lg:mt-0 xl:grid-cols-2">
              {[0, 1].map((j) => (
                <div key={j} className="rounded-2xl border border-line bg-surface p-4">
                  <div className="skeleton h-5 w-3/4 rounded-md" />
                  <div className="skeleton mt-5 h-5 w-2/3 rounded-md" />
                  <div className="mt-5 grid grid-cols-2 gap-2">
                    <div className="skeleton h-12 rounded-xl" />
                    <div className="skeleton h-12 rounded-xl" />
                  </div>
                  <div className="skeleton mt-3 h-11 rounded-xl" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
