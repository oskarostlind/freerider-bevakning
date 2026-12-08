import 'server-only'
import { cache } from 'react'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { db } from './db'
import { passwordFingerprint, signToken, verifyToken } from './tokens'

export type User = { id: string; email: string; isAdmin: boolean }

const COOKIE = 'session'
const MAX_AGE = 60 * 60 * 24 * 30

// bcrypt-hash av ett slumpat värde; används så att inloggning tar lika lång tid när användaren saknas.
export const DUMMY_HASH = '$2b$12$gYhzeFmBl1YHOB7E0fjhWOr077wACf4RMcU.e6/pG1UYdnRrp77me'
export const BCRYPT_COST = 12
export const MIN_PASSWORD = 10

export async function startSession(userId: string, passwordHash: string): Promise<void> {
  const token = await signToken('session', { sub: userId, ph: passwordFingerprint(passwordHash) }, '30d')
  const jar = await cookies()
  jar.set(COOKIE, token, { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: MAX_AGE })
}

export async function endSession(): Promise<void> {
  const jar = await cookies()
  jar.delete(COOKIE)
}

/** Inloggad användare eller null. Sessionen ogiltigförklaras om lösenordet byts. */
export const getUser = cache(async (): Promise<User | null> => {
  const jar = await cookies()
  const payload = await verifyToken(jar.get(COOKIE)?.value, 'session')
  if (!payload || typeof payload.sub !== 'string' || !/^\d+$/.test(payload.sub)) return null
  const rows = await db()`select id::text, email, password_hash, is_admin from users where id = ${payload.sub}`
  const row = rows[0]
  if (!row || payload.ph !== passwordFingerprint(row.password_hash)) return null
  return { id: row.id, email: row.email, isAdmin: row.is_admin }
})

export async function requireUser(): Promise<User> {
  const user = await getUser()
  if (!user) redirect('/login')
  return user
}

export async function requireAdmin(): Promise<User> {
  const user = await requireUser()
  if (!user.isAdmin) redirect('/')
  return user
}
