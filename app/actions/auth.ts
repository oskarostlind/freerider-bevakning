'use server'

import bcrypt from 'bcryptjs'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { BCRYPT_COST, DUMMY_HASH, MIN_PASSWORD, endSession, startSession } from '@/lib/auth'
import { db } from '@/lib/db'
import { adminEmail } from '@/lib/env'
import { firstError, type FormState } from '@/lib/form'
import { registerMail, resetMail, sendMail } from '@/lib/mail'
import { passwordFingerprint, signToken, verifyToken } from '@/lib/tokens'

const emailSchema = z.string().trim().toLowerCase().max(254).pipe(z.email('Ange en giltig e-postadress'))

const newPasswordSchema = z
  .object({
    token: z.string().min(1).max(2000),
    password: z
      .string()
      .min(MIN_PASSWORD, `Lösenordet måste vara minst ${MIN_PASSWORD} tecken`)
      .max(72, 'Lösenordet får vara högst 72 tecken'),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, { message: 'Lösenorden matchar inte' })

const field = (data: FormData, key: string) => String(data.get(key) ?? '')

/** Skickar mejl utan att läcka fel eller adresser till användaren/loggarna. */
async function trySend(mail: Parameters<typeof sendMail>[0]): Promise<boolean> {
  try {
    await sendMail(mail)
    return true
  } catch (err) {
    console.error('Kunde inte skicka mejl:', err instanceof Error ? err.message : 'okänt fel')
    return false
  }
}

/** Får adressen registrera sig? (admin eller inbjuden, och inget konto ännu) */
async function mayRegister(email: string): Promise<boolean> {
  const [row] = await db()`select
      exists(select 1 from invites where email = ${email}) as invited,
      exists(select 1 from users where email = ${email}) as registered`
  return (row.invited || email === adminEmail()) && !row.registered
}

export async function login(_: FormState, data: FormData): Promise<FormState> {
  const email = emailSchema.safeParse(field(data, 'email'))
  const password = field(data, 'password')
  const rows = email.success
    ? await db()`select id::text, password_hash from users where email = ${email.data}`
    : []
  const user = rows[0]
  // Jämför alltid mot en hash så att tiden inte avslöjar om kontot finns.
  const ok = await bcrypt.compare(password, user?.password_hash ?? DUMMY_HASH)
  if (!user || !ok) return { error: 'Fel e-post eller lösenord' }
  await startSession(user.id, user.password_hash)
  redirect('/')
}

export async function logout(): Promise<void> {
  await endSession()
  redirect('/login')
}

export async function requestRegistration(_: FormState, data: FormData): Promise<FormState> {
  const email = emailSchema.safeParse(field(data, 'email'))
  if (!email.success) return { error: firstError(email.error) }
  if (await mayRegister(email.data)) {
    await trySend(registerMail(email.data, await signToken('register', { email: email.data }, '24h')))
  }
  return { message: 'Om adressen är inbjuden har vi skickat en länk. Kolla din inkorg (och skräpposten).' }
}

export async function completeRegistration(_: FormState, data: FormData): Promise<FormState> {
  const parsed = newPasswordSchema.safeParse(Object.fromEntries(['token', 'password', 'confirm'].map((k) => [k, field(data, k)])))
  if (!parsed.success) return { error: firstError(parsed.error) }
  const payload = await verifyToken(parsed.data.token, 'register')
  const email = typeof payload?.email === 'string' ? payload.email : null
  if (!email) return { error: 'Länken är ogiltig eller har gått ut. Begär en ny.' }
  if (!(await mayRegister(email))) return { error: 'Kontot finns redan eller inbjudan har dragits tillbaka.' }

  const hash = await bcrypt.hash(parsed.data.password, BCRYPT_COST)
  const sql = db()
  const rows = await sql`insert into users (email, password_hash, is_admin)
    values (${email}, ${hash}, ${email === adminEmail()})
    on conflict (email) do nothing returning id::text`
  if (!rows[0]) return { error: 'Kontot finns redan. Logga in eller återställ lösenordet.' }
  await sql`delete from invites where email = ${email}`
  await startSession(rows[0].id, hash)
  redirect('/')
}

export async function requestReset(_: FormState, data: FormData): Promise<FormState> {
  const email = emailSchema.safeParse(field(data, 'email'))
  if (!email.success) return { error: firstError(email.error) }
  const [user] = await db()`select id::text, password_hash from users where email = ${email.data}`
  if (user) {
    const token = await signToken('reset', { sub: user.id, ph: passwordFingerprint(user.password_hash) }, '1h')
    await trySend(resetMail(email.data, token))
  }
  return { message: 'Om det finns ett konto för adressen har vi skickat en länk. Kolla din inkorg (och skräpposten).' }
}

export async function resetPassword(_: FormState, data: FormData): Promise<FormState> {
  const parsed = newPasswordSchema.safeParse(Object.fromEntries(['token', 'password', 'confirm'].map((k) => [k, field(data, k)])))
  if (!parsed.success) return { error: firstError(parsed.error) }
  const invalid = { error: 'Länken är ogiltig, redan använd eller har gått ut. Begär en ny.' }
  const payload = await verifyToken(parsed.data.token, 'reset')
  if (!payload || typeof payload.sub !== 'string' || !/^\d+$/.test(payload.sub)) return invalid

  const sql = db()
  const [user] = await sql`select password_hash from users where id = ${payload.sub}`
  if (!user || passwordFingerprint(user.password_hash) !== payload.ph) return invalid

  const hash = await bcrypt.hash(parsed.data.password, BCRYPT_COST)
  // Villkoret på gamla hashen gör länken engångs även vid samtidiga anrop.
  const rows = await sql`update users set password_hash = ${hash}
    where id = ${payload.sub} and password_hash = ${user.password_hash} returning id::text`
  if (!rows[0]) return invalid
  await startSession(rows[0].id, hash)
  redirect('/')
}
