/** Liten punkt mellan delar av en rad (Overpass mittpunkt sitter snett, så vi ritar en egen). */
export function Sep() {
  return <span aria-hidden="true" className="mx-[0.45em] inline-block size-[0.22em] translate-y-[-0.12em] rounded-full bg-current align-middle opacity-60" />
}

/** Fogar ihop delar med Sep. Skärmläsare får ett komma i stället. */
export function Joined({ parts }: { parts: string[] }) {
  return (
    <>
      {parts.map((p, i) => (
        <span key={i} className={p.length <= 28 ? 'whitespace-nowrap' : undefined}>
          {i > 0 && (
            <>
              <span className="sr-only">, </span>
              <Sep />
            </>
          )}
          {p}
        </span>
      ))}
    </>
  )
}
