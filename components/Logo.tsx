// Egen logotyp: en slingrande väg mot en bärnstensfärgad målpunkt. Ingen koppling till Hertz grafiska profil.

export function Logomark({ size = 32, className = '' }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" focusable="false" className={className}>
      <rect width="32" height="32" rx="9" fill="var(--pine, #1e4d3b)" />
      <path d="M7.5 25.5c0-6 9-4.5 9-10.5 0-3.6 3-6 6-6.5" fill="none" stroke="#f7f4ec" strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="23.6" cy="8.4" r="3.9" fill="#eaa21c" stroke="#f7f4ec" strokeWidth="1.4" />
    </svg>
  )
}

export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`font-display text-[1.3rem] leading-none font-extrabold tracking-[0.005em] whitespace-nowrap ${className}`}>
      Freerider-bevakning
    </span>
  )
}
