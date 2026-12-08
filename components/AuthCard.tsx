import type { ReactNode } from 'react'

export function AuthCard({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <div className="card mx-auto max-w-sm space-y-4">
      <h1 className="text-xl font-semibold">{title}</h1>
      {intro && <p className="text-sm text-neutral-600">{intro}</p>}
      {children}
    </div>
  )
}

export function EmailField() {
  return (
    <div>
      <label htmlFor="email">E-post</label>
      <input id="email" name="email" type="email" autoComplete="email" required className="input" />
    </div>
  )
}

export function NewPasswordFields({ token }: { token: string }) {
  return (
    <>
      <input type="hidden" name="token" value={token} />
      <div>
        <label htmlFor="password">Nytt lösenord (minst 10 tecken)</label>
        <input id="password" name="password" type="password" autoComplete="new-password" minLength={10} maxLength={72} required className="input" />
      </div>
      <div>
        <label htmlFor="confirm">Upprepa lösenordet</label>
        <input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={10} maxLength={72} required className="input" />
      </div>
    </>
  )
}
