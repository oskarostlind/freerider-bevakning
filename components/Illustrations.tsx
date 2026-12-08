// Små egenritade illustrationer för tomma lägen. Färger via CSS-variabler så att de följer ljust/mörkt läge.

/** En väg som slingrar sig mot fjällen – används när en bevakning saknar resor. */
export function EmptyRoad({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 72" width="120" height="72" aria-hidden="true" focusable="false" className={className}>
      <path d="M0 46 L22 28 L34 38 L52 18 L72 40 L84 31 L120 50 V72 H0Z" fill="var(--pine-soft)" />
      <path d="M46 25 L52 18 L58 25 L55 24 L52 26 L49 24Z" fill="var(--surface)" />
      <path d="M0 46 L22 28 L34 38 L52 18 L72 40 L84 31 L120 50" fill="none" stroke="var(--pine-text)" strokeWidth="1.5" strokeLinejoin="round" opacity=".55" />
      <path d="M30 72 C40 60 70 62 64 52 C60 46 74 44 80 42" fill="none" stroke="var(--surface)" strokeWidth="7" strokeLinecap="round" />
      <path d="M30 72 C40 60 70 62 64 52 C60 46 74 44 80 42" fill="none" stroke="var(--muted)" strokeWidth="1.2" strokeDasharray="3 3.5" strokeLinecap="round" />
      <g transform="translate(80 26)">
        <path d="M0 16 C-5 9 -6 6 -6 3.5 A6 6 0 0 1 6 3.5 C6 6 5 9 0 16Z" fill="var(--amber)" />
        <circle cx="0" cy="3.5" r="2.2" fill="var(--surface)" />
      </g>
    </svg>
  )
}

/** Större variant för en tom startsida: väg mot horisonten under ett norrsken. */
export function EmptyBoard({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 132" width="240" height="132" aria-hidden="true" focusable="false" className={className}>
      <path d="M8 40 C60 10 120 52 232 18" fill="none" stroke="var(--pine-text)" strokeWidth="7" strokeLinecap="round" opacity=".14" />
      <path d="M20 56 C80 30 140 66 224 36" fill="none" stroke="var(--amber)" strokeWidth="4" strokeLinecap="round" opacity=".22" />
      <path d="M0 96 L40 70 L62 84 L96 54 L128 86 L150 74 L184 90 L210 72 L240 92 V132 H0Z" fill="var(--pine-soft)" />
      <path d="M88 61 L96 54 L104 62 L100 61 L96 64 L92 61Z" fill="var(--surface)" />
      <path d="M0 96 L40 70 L62 84 L96 54 L128 86 L150 74 L184 90 L210 72 L240 92" fill="none" stroke="var(--pine-text)" strokeWidth="1.6" strokeLinejoin="round" opacity=".5" />
      <path d="M70 132 C96 112 150 116 138 102 C130 94 146 90 158 88" fill="none" stroke="var(--surface)" strokeWidth="12" strokeLinecap="round" />
      <path d="M70 132 C96 112 150 116 138 102 C130 94 146 90 158 88" fill="none" stroke="var(--muted)" strokeWidth="1.6" strokeDasharray="5 5" strokeLinecap="round" />
      <g transform="translate(160 62)">
        <path d="M0 24 C-7 14 -9 9 -9 5.5 A9 9 0 0 1 9 5.5 C9 9 7 14 0 24Z" fill="var(--amber)" />
        <circle cx="0" cy="5.5" r="3.4" fill="var(--surface)" />
      </g>
    </svg>
  )
}
