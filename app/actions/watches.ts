'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { requireUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { firstError, type FormState } from '@/lib/form'
import { findPlace } from '@/lib/places'

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((s) => s || null)

const radius = z.preprocess(
  (v) => (v === '' || v == null ? 20 : v),
  z.coerce.number().int('Radien måste vara ett heltal').min(1, 'Radien måste vara minst 1 km').max(500, 'Radien får vara högst 500 km'),
)

const optionalDate = z
  .string()
  .trim()
  .regex(/^(\d{4}-\d{2}-\d{2})?$/, 'Ogiltigt datum')
  .transform((s) => s || null)

const watchSchema = z
  .object({
    id: z.string().regex(/^(\d{1,18})?$/),
    name: z.string().trim().min(1, 'Ge bevakningen ett namn').max(80, 'Namnet är för långt'),
    from: optionalText(100),
    fromRadius: radius,
    to: optionalText(100),
    toRadius: radius,
    dateFrom: optionalDate,
    dateTo: optionalDate,
    car: optionalText(60),
  })
  .refine((d) => d.from || d.to, { message: 'Välj minst en ort, från eller till' })
  .refine((d) => !d.from || findPlace(d.from), { message: 'Välj en från-ort i listan' })
  .refine((d) => !d.to || findPlace(d.to), { message: 'Välj en till-ort i listan' })
  .refine((d) => !d.dateFrom || !d.dateTo || d.dateFrom <= d.dateTo, { message: 'Slutdatum måste vara efter startdatum' })

const KEYS = ['id', 'name', 'from', 'fromRadius', 'to', 'toRadius', 'dateFrom', 'dateTo', 'car'] as const

export async function saveWatch(_: FormState, data: FormData): Promise<FormState> {
  const user = await requireUser()
  const parsed = watchSchema.safeParse(Object.fromEntries(KEYS.map((k) => [k, String(data.get(k) ?? '')])))
  if (!parsed.success) return { error: firstError(parsed.error) }
  const d = parsed.data
  const from = findPlace(d.from)
  const to = findPlace(d.to)
  const values = [
    d.name,
    from?.label ?? null, from?.lat ?? null, from?.lon ?? null, from ? d.fromRadius : null,
    to?.label ?? null, to?.lat ?? null, to?.lon ?? null, to ? d.toRadius : null,
    d.dateFrom, d.dateTo, d.car,
    user.id,
  ]
  const sql = db()
  if (d.id) {
    const rows = await sql.query(
      `update watches set name = $1, from_label = $2, from_lat = $3, from_lon = $4, from_radius_km = $5,
         to_label = $6, to_lat = $7, to_lon = $8, to_radius_km = $9, date_from = $10, date_to = $11, car_query = $12
       where user_id = $13 and id = $14 returning id`,
      [...values, d.id],
    )
    if (!rows[0]) return { error: 'Bevakningen hittades inte' }
  } else {
    const [{ count }] = await sql`select count(*)::int as count from watches where user_id = ${user.id}`
    if (count >= 50) return { error: 'Du kan ha högst 50 bevakningar' }
    await sql.query(
      `insert into watches (name, from_label, from_lat, from_lon, from_radius_km,
         to_label, to_lat, to_lon, to_radius_km, date_from, date_to, car_query, user_id)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
      values,
    )
  }
  revalidatePath('/')
  redirect('/')
}

const idSchema = z.string().regex(/^\d{1,18}$/)

export async function toggleWatch(data: FormData): Promise<void> {
  const user = await requireUser()
  const id = idSchema.safeParse(data.get('id'))
  if (!id.success) return
  await db()`update watches set active = not active where id = ${id.data} and user_id = ${user.id}`
  revalidatePath('/')
}

export async function deleteWatch(data: FormData): Promise<void> {
  const user = await requireUser()
  const id = idSchema.safeParse(data.get('id'))
  if (!id.success) return
  await db()`delete from watches where id = ${id.data} and user_id = ${user.id}`
  revalidatePath('/')
}
