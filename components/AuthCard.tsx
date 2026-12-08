import type { ReactNode } from 'react'
import { Logomark, Wordmark } from '@/components/Logo'

export function AuthCard({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <div className="flex min-h-[calc(100dvh-5.5rem)] flex-col sm:min-h-[calc(100dvh-6rem)] items-center justify-center py-4">
      <div aria-hidden="true" className="topo pointer-events-none fixed inset-0 -z-10" />
      <div className="w-full max-w-[25rem]">
        <div className="mb-6 flex flex-col items-center gap-3">
          <Logomark size={56} className="drop-shadow-sm" />
          <Wordmark />
        </div>
        <div className="card space-y-5 p-6 sm:p-7">
          <div className="space-y-1.5">
            <h1 className="font-display text-[2rem] leading-[1.05] font-extrabold">{title}</h1>
            {intro && <p className="text-[0.95rem] leading-relaxed text-muted">{intro}</p>}
          </div>
          {children}
        </div>
        <p className="mt-6 px-4 text-center text-xs leading-relaxed text-muted">
          Ett fristående verktyg som bevakar Hertz Freerider-resor. Inte kopplat till Hertz.
        </p>
      </div>
    </div>
  )
}

export function EmailField() {
  return (
    <div>
      <label htmlFor="email">E-post</label>
      <input id="email" name="email" type="email" autoComplete="email" inputMode="email" required placeholder="namn@exempel.se" className="input" />
    </div>
  )
}

export function NewPasswordFields({ token }: { token: string }) {
  return (
    <>
      <input type="hidden" name="token" value={token} />
      <div>
        <label htmlFor="password">Nytt lösenord</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={10}
          maxLength={72}
          required
          aria-describedby="password-hint"
          className="input"
        />
        <p id="password-hint" className="mt-1.5 text-xs text-muted">
          Minst 10 tecken.
        </p>
      </div>
      <div>
        <label htmlFor="confirm">Upprepa lösenordet</label>
        <input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={10} maxLength={72} required className="input" />
      </div>
    </>
  )
}
