'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { requireAdmin } from '@/lib/auth'
import { db } from '@/lib/db'
import { firstError, type FormState } from '@/lib/form'
import { registerMail, sendMail } from '@/lib/mail'
import { ensureSchedule } from '@/lib/qstash'
import { signToken } from '@/lib/tokens'

const emailSchema = z.string().trim().toLowerCase().max(254).pipe(z.email('Ange en giltig e-postadress'))

export async function addInvite(_: FormState, data: FormData): Promise<FormState> {
  const admin = await requireAdmin()
  const email = emailSchema.safeParse(String(data.get('email') ?? ''))
  if (!email.success) return { error: firstError(email.error) }

  const sql = db()
  const [existing] = await sql`select 1 from users where email = ${email.data}`
  if (existing) return { error: 'Det finns redan ett konto med den adressen' }
  await sql`insert into invites (email, invited_by) values (${email.data}, ${admin.id}) on conflict (email) do nothing`
  revalidatePath('/admin')

  try {
    await sendMail(registerMail(email.data, await signToken('register', { email: email.data }, '24h')))
  } catch (err) {
    console.error('Kunde inte skicka inbjudan:', err instanceof Error ? err.message : 'okänt fel')
    return { error: 'Inbjudan sparades men mejlet kunde inte skickas. Personen kan själv begära en länk via /registrera.' }
  }
  return { message: 'Inbjudan skickad' }
}

export async function removeInvite(data: FormData): Promise<void> {
  await requireAdmin()
  const id = z.string().regex(/^\d{1,18}$/).safeParse(data.get('id'))
  if (!id.success) return
  await db()`delete from invites where id = ${id.data}`
  revalidatePath('/admin')
}

/** Skapar QStash-schemat för bevakningsmotorn om det saknas (befintligt state rörs inte). */
export async function startSchedule(_: FormState, _data: FormData): Promise<FormState> {
  await requireAdmin()
  try {
    const result = await ensureSchedule()
    if (result === 'not-configured') return { error: 'QStash är inte konfigurerat (QSTASH_TOKEN och APP_URL krävs).' }
    revalidatePath('/admin')
    return { message: result === 'created' ? 'Schemat är startat' : 'Schemat fanns redan' }
  } catch (err) {
    console.error('Kunde inte starta schemat:', err instanceof Error ? err.message : 'okänt fel')
    return { error: 'Kunde inte nå QStash. Försök igen om en stund.' }
  }
}
