import { addInvite, removeInvite, startSchedule } from '@/app/actions/admin'
import { ActionForm } from '@/components/ActionForm'
import { ConfirmButton } from '@/components/ConfirmButton'
import { plural } from '@/components/display'
import { IconTrash } from '@/components/icons'
import { Joined } from '@/components/Sep'
import { requireAdmin } from '@/lib/auth'
import { db } from '@/lib/db'
import { getScheduleStatus, type ScheduleStatus } from '@/lib/qstash'

export const metadata = { title: 'Admin' }

const dateFmt = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'medium', timeZone: 'Europe/Stockholm' })
const dateTimeFmt = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Stockholm' })

/** Läser schemat; fel hos QStash ska inte fälla adminsidan. */
async function engineStatus(): Promise<ScheduleStatus | null | 'error'> {
  try {
    return await getScheduleStatus()
  } catch (err) {
    console.error('Kunde inte läsa QStash-schemat:', err instanceof Error ? err.message : 'okänt fel')
    return 'error'
  }
}

function EngineCard({ status }: { status: ScheduleStatus | null | 'error' }) {
  const label =
    status === null ? 'Inte konfigurerad' : status === 'error' ? 'Kunde inte läsa status' : !status.exists ? 'Inget schema' : status.isPaused ? 'Pausad' : 'Aktiv'
  const active = status !== null && status !== 'error' && status.exists && !status.isPaused
  const updated = status && status !== 'error' && status.updatedAt ? new Date(status.updatedAt) : null
  return (
    <section aria-labelledby="engine-title" className="card">
      <div className="flex items-center justify-between gap-3">
        <h2 id="engine-title" className="font-display text-2xl font-bold">
          Bevakningsmotor
        </h2>
        <span className={`shrink-0 rounded-md px-1.5 py-px text-xs font-bold ${active ? 'bg-ok-soft text-ok' : 'bg-surface-2 text-muted'}`}>{label}</span>
      </div>
      <p className="mt-1 mb-4 text-sm text-muted">Kollar Hertz-flödet var 30:e minut via QStash och mejlar när nya resor matchar.</p>
      {status === null ? (
        <p className="text-sm text-ink-soft">Sätt QSTASH_TOKEN, QSTASH_CURRENT_SIGNING_KEY, QSTASH_NEXT_SIGNING_KEY och APP_URL för att starta.</p>
      ) : status === 'error' ? null : status.exists ? (
        <dl className="tnum grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          <dt className="text-muted">Schema</dt>
          <dd className="font-mono">{status.cron}</dd>
          <dt className="text-muted">Resor som följs</dt>
          <dd>{status.seenCount ?? 'ingen koll gjord än'}</dd>
          <dt className="text-muted">Senast ändrat</dt>
          <dd>{updated && !Number.isNaN(updated.getTime()) ? dateTimeFmt.format(updated) : '–'}</dd>
        </dl>
      ) : (
        <ActionForm action={startSchedule} submitLabel="Starta schemat">
          <p className="text-sm text-ink-soft">Första kollen sparar resorna som finns just nu utan att mejla.</p>
        </ActionForm>
      )}
    </section>
  )
}

function initials(email: string): string {
  const local = email.split('@')[0] ?? ''
  const parts = local.split(/[._+-]+/).filter(Boolean)
  const s = parts.length >= 2 ? parts[0][0] + parts[1][0] : local.slice(0, 2)
  return s.toUpperCase() || '?'
}

function Avatar({ email, dashed }: { email: string; dashed?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`font-display inline-flex size-10 shrink-0 items-center justify-center rounded-full text-[0.95rem] font-bold ${
        dashed ? 'border-2 border-dashed border-line-strong text-muted' : 'bg-pine-soft text-pine-text'
      }`}
    >
      {initials(email)}
    </span>
  )
}

export default async function AdminPage() {
  await requireAdmin()
  const sql = db()
  const [users, invites, engine] = await Promise.all([
    sql`select id::text, email, is_admin, created_at,
          (select count(*)::int from watches w where w.user_id = u.id) as watches
        from users u order by created_at`,
    sql`select id::text, email, created_at from invites order by created_at`,
    engineStatus(),
  ])

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-[2.5rem] leading-none font-extrabold sm:text-5xl">Admin</h1>
        <p className="mt-2.5 text-ink-soft">
          <Joined parts={[plural(users.length, 'användare', 'användare'), plural(invites.length, 'väntande inbjudan', 'väntande inbjudningar')]} />
        </p>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[22rem_1fr]">
      <div className="grid gap-8 lg:sticky lg:top-24">
      <section aria-labelledby="invite-title" className="card">
        <h2 id="invite-title" className="font-display text-2xl font-bold">
          Bjud in
        </h2>
        <p className="mt-1 mb-4 text-sm text-muted">Personen får ett mejl med en länk för att skapa konto.</p>
        <ActionForm action={addInvite} submitLabel="Skicka inbjudan">
          <div>
            <label htmlFor="email">E-post</label>
            <input id="email" name="email" type="email" inputMode="email" autoComplete="off" required placeholder="namn@exempel.se" className="input" />
          </div>
        </ActionForm>
      </section>
      <EngineCard status={engine} />
      </div>

      <div className="grid min-w-0 gap-8">
        <section aria-labelledby="invites-title" className="min-w-0">
          <h2 id="invites-title" className="font-display text-2xl font-bold">
            Väntande inbjudningar <span className="tnum text-muted">({invites.length})</span>
          </h2>
          {invites.length === 0 ? (
            <p className="mt-3 rounded-2xl border border-dashed border-line-strong px-4 py-5 text-sm text-muted">Inga väntande inbjudningar.</p>
          ) : (
            <ul className="card mt-3 divide-y divide-line p-0 sm:p-0">
              {invites.map((i) => (
                <li key={i.id} className="flex items-center gap-3 py-2.5 pr-2 pl-4">
                  <Avatar email={i.email} dashed />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-semibold" title={i.email}>
                      {i.email}
                    </div>
                    <div className="tnum text-sm text-muted">Inbjuden {dateFmt.format(new Date(i.created_at))}</div>
                  </div>
                  <form action={removeInvite}>
                    <input type="hidden" name="id" value={i.id} />
                    <ConfirmButton message="Ta bort inbjudan?" className="icon-btn hover:!bg-danger-soft hover:!text-danger">
                      <IconTrash />
                      <span className="sr-only">Ta bort</span>
                    </ConfirmButton>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="users-title" className="min-w-0">
          <h2 id="users-title" className="font-display text-2xl font-bold">
            Användare <span className="tnum text-muted">({users.length})</span>
          </h2>
          <ul className="card mt-3 divide-y divide-line p-0 sm:p-0">
            {users.map((u) => (
              <li key={u.id} className="flex items-center gap-3 px-4 py-3">
                <Avatar email={u.email} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-semibold" title={u.email}>
                      {u.email}
                    </span>
                    {u.is_admin && <span className="shrink-0 rounded-md bg-amber px-1.5 py-px text-xs font-bold text-amber-ink">admin</span>}
                  </div>
                  <div className="tnum text-sm text-muted">
                    <Joined parts={[plural(u.watches, 'bevakning', 'bevakningar'), `sedan ${dateFmt.format(new Date(u.created_at))}`]} />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
      </div>
    </div>
  )
}
