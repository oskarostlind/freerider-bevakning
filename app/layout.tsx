import type { Metadata, Viewport } from 'next'
import Link from 'next/link'
import { logout } from '@/app/actions/auth'
import { getUser } from '@/lib/auth'
import './globals.css'

export const metadata: Metadata = {
  title: 'Freerider-bevakning',
  description: 'Bevaka Hertz Freerider-resor och få mejl när en ny resa dyker upp.',
  robots: { index: false, follow: false },
}

export const viewport: Viewport = { width: 'device-width', initialScale: 1 }

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser().catch(() => null)
  return (
    <html lang="sv">
      <body>
        <header className="border-b border-neutral-200 bg-white">
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3">
            <Link href="/" className="font-semibold">
              Freerider-bevakning
            </Link>
            {user && (
              <nav className="flex items-center gap-3 text-sm">
                {user.isAdmin && (
                  <Link href="/admin" className="hover:underline">
                    Admin
                  </Link>
                )}
                <form action={logout}>
                  <button type="submit" className="hover:underline">
                    Logga ut
                  </button>
                </form>
              </nav>
            )}
          </div>
        </header>
        <main className="mx-auto max-w-2xl px-4 py-6">{children}</main>
      </body>
    </html>
  )
}
