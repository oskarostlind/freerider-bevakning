import { WatchForm } from '@/components/WatchForm'
import { requireUser } from '@/lib/auth'

export default async function NewWatchPage() {
  await requireUser()
  return (
    <div className="card space-y-4">
      <h1 className="text-xl font-semibold">Ny bevakning</h1>
      <WatchForm />
    </div>
  )
}
