// Läser miljövariabler vid anrop (inte vid import) så att bygget lyckas utan dem.
type Name =
  | 'DATABASE_URL'
  | 'AUTH_SECRET'
  | 'RESEND_API_KEY'
  | 'ADMIN_EMAIL'
  | 'MAIL_FROM'
  | 'APP_URL'
  | 'GITHUB_REPOSITORY_ALLOWED'

const defaults: Partial<Record<Name, string>> = {
  MAIL_FROM: 'Freerider-bevakning <bevakning@oskarostlind.se>',
  GITHUB_REPOSITORY_ALLOWED: 'oskarostlind/freerider-bevakning',
}

export function env(name: Name): string {
  const value = process.env[name]?.trim() || defaults[name]
  if (!value) throw new Error(`Miljövariabeln ${name} saknas`)
  return value
}

/** APP_URL utan avslutande snedstreck. */
export function appUrl(): string {
  return env('APP_URL').replace(/\/+$/, '')
}

export function adminEmail(): string {
  return env('ADMIN_EMAIL').trim().toLowerCase()
}
