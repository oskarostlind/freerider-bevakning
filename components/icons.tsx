// Egenritade ikoner (24×24, streck). Dekorativa som standard – ge text bredvid eller aria-label på knappen.
import type { SVGProps } from 'react'

type P = SVGProps<SVGSVGElement>

function Base({ children, ...p }: P) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...p}
    >
      {children}
    </svg>
  )
}

export const IconPlus = (p: P) => (
  <Base {...p}>
    <path d="M12 5v14M5 12h14" />
  </Base>
)

export const IconPencil = (p: P) => (
  <Base {...p}>
    <path d="M14.5 5.5l4 4M4 20l1-4.5L15.8 4.7a1.8 1.8 0 0 1 2.5 0l1 1a1.8 1.8 0 0 1 0 2.5L8.5 19 4 20z" />
  </Base>
)

export const IconTrash = (p: P) => (
  <Base {...p}>
    <path d="M4.5 7h15M9.5 7V4.8c0-.4.4-.8.8-.8h3.4c.4 0 .8.4.8.8V7M6.5 7l.8 12.2c.1.5.5.8 1 .8h7.4c.5 0 .9-.3 1-.8L17.5 7M10 11v5.5M14 11v5.5" />
  </Base>
)

export const IconCar = (p: P) => (
  <Base {...p}>
    <path d="M4 15.5v-3l1.7-4.3c.3-.7 1-1.2 1.8-1.2h9c.8 0 1.5.5 1.8 1.2L20 12.5v3c0 .6-.4 1-1 1H5c-.6 0-1-.4-1-1z" />
    <path d="M4.5 12.5h15M7 16.5v1.8M17 16.5v1.8" />
    <circle cx="7.5" cy="14.3" r=".6" fill="currentColor" />
    <circle cx="16.5" cy="14.3" r=".6" fill="currentColor" />
  </Base>
)

export const IconExternal = (p: P) => (
  <Base {...p}>
    <path d="M14 4h6v6M20 4l-8.5 8.5M18 14v4.5c0 .8-.7 1.5-1.5 1.5h-11c-.8 0-1.5-.7-1.5-1.5v-11C4 6.7 4.7 6 5.5 6H10" />
  </Base>
)

export const IconAlert = (p: P) => (
  <Base {...p}>
    <path d="M12 4 2.8 19.5h18.4L12 4z" />
    <path d="M12 10v4.2M12 17v.1" />
  </Base>
)

export const IconCheck = (p: P) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="m8.3 12.2 2.5 2.5 5-5" />
  </Base>
)

export const IconLogout = (p: P) => (
  <Base {...p}>
    <path d="M14 4.5H6.5c-.6 0-1 .4-1 1v13c0 .6.4 1 1 1H14M10 12h10M16.5 8.5 20 12l-3.5 3.5" />
  </Base>
)

export const IconArrowLeft = (p: P) => (
  <Base {...p}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </Base>
)

export function Spinner({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" className={className} style={{ animation: 'spin 0.8s linear infinite' }}>
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}
