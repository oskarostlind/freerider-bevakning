import { addInvite, removeInvite } from '@/app/actions/admin'
import { ActionForm } from '@/components/ActionForm'
import { ConfirmButton } from '@/components/ConfirmButton'
import { requireAdmin } from '@/lib/auth'
import { db } from '@/lib/db'

const dateFmt = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'medium', timeZone: 'Europe/Stockholm' })

export default async function AdminPage() {
  await requireAdmin()
  const sql = db()
  const [users, invites] = await Promise.all([
    sql`select id::text, email, is_admin, created_at,
          (select count(*)::int from watches w where w.user_id = u.id) as watches
        from users u order by created_at`,
    sql`select id::text, email, created_at from invites order by created_at`,
  ])

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Admin</h1>

      <section className="card space-y-3">
        <h2 className="font-semibold">Bjud in</h2>
        <ActionForm action={addInvite} submitLabel="Skicka inbjudan">
          <div>
            <label htmlFor="email">E-post</label>
            <input id="email" name="email" type="email" required className="input" />
          </div>
        </ActionForm>
      </section>

      <section className="card space-y-2">
        <h2 className="font-semibold">Väntande inbjudningar ({invites.length})</h2>
        {invites.length === 0 && <p className="text-sm text-neutral-600">Inga väntande inbjudningar.</p>}
        <ul className="divide-y divide-neutral-100">
          {invites.map((i) => (
            <li key={i.id} className="flex items-center justify-between gap-2 py-2 text-sm">
              <span className="min-w-0 truncate">
                {i.email} <span className="text-neutral-500">· {dateFmt.format(new Date(i.created_at))}</span>
              </span>
              <form action={removeInvite}>
                <input type="hidden" name="id" value={i.id} />
                <ConfirmButton message="Ta bort inbjudan?" className="btn">
                  Ta bort
                </ConfirmButton>
              </form>
            </li>
          ))}
        </ul>
      </section>

      <section className="card space-y-2">
        <h2 className="font-semibold">Användare ({users.length})</h2>
        <ul className="divide-y divide-neutral-100">
          {users.map((u) => (
            <li key={u.id} className="py-2 text-sm">
              <span className="break-all">{u.email}</span>
              {u.is_admin && <span className="ml-2 rounded bg-neutral-900 px-1.5 py-0.5 text-xs text-white">admin</span>}
              <div className="text-neutral-500">
                {u.watches} bevakningar · sedan {dateFmt.format(new Date(u.created_at))}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
