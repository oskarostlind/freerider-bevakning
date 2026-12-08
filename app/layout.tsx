import type { Metadata, Viewport } from 'next'
import { Big_Shoulders, Overpass } from 'next/font/google'
import Link from 'next/link'
import { logout } from '@/app/actions/auth'
import { IconLogout } from '@/components/icons'
import { Logomark, Wordmark } from '@/components/Logo'
import { getUser } from '@/lib/auth'
import './globals.css'

// Rubriker och ortnamn: smal, skyltaktig grotesk. Brödtext: Overpass (inspirerad av vägskyltarnas Highway Gothic).
const board = Big_Shoulders({ subsets: ['latin', 'latin-ext'], variable: '--font-board', display: 'swap', axes: ['opsz'], adjustFontFallback: false })
const text = Overpass({ subsets: ['latin', 'latin-ext'], variable: '--font-text', display: 'swap' })

export const metadata: Metadata = {
  title: { default: 'Freerider-bevakning', template: '%s · Freerider-bevakning' },
  description: 'Bevaka Hertz Freerider-resor och få mejl när en ny resa dyker upp.',
  robots: { index: false, follow: false },
  applicationName: 'Freerider-bevakning',
  appleWebApp: { title: 'Freerider', statusBarStyle: 'default' },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f1efe8' },
    { media: '(prefers-color-scheme: dark)', color: '#0b1622' },
  ],
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser().catch(() => null)
  return (
    <html lang="sv" className={`${board.variable} ${text.variable}`}>
      <body>
        {user && (
          <header className="sticky top-0 z-30 border-b border-line bg-paper/85 pt-[env(safe-area-inset-top)] backdrop-blur-md">
            <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
              <Link href="/" className="-ml-1 flex min-h-11 min-w-0 items-center gap-2 rounded-xl px-1">
                <Logomark size={30} className="shrink-0" />
                <Wordmark className="text-[1.05rem] min-[400px]:text-[1.15rem] sm:text-[1.25rem]" />
              </Link>
              <nav className="-mr-1.5 flex shrink-0 items-center text-sm font-semibold whitespace-nowrap">
                {user.isAdmin && (
                  <Link href="/admin" className="inline-flex min-h-11 items-center rounded-xl px-2 text-ink-soft transition-colors hover:bg-surface-2 hover:text-ink">
                    Admin
                  </Link>
                )}
                <form action={logout}>
                  <button
                    type="submit"
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-2 text-ink-soft transition-colors hover:bg-surface-2 hover:text-ink"
                  >
                    <IconLogout width={18} height={18} />
                    Logga ut
                  </button>
                </form>
              </nav>
            </div>
          </header>
        )}
        <main className="mx-auto w-full max-w-6xl px-4 pt-6 pb-16 sm:px-6 sm:pt-8">{children}</main>
      </body>
    </html>
  )
}
