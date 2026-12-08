import { notFound } from 'next/navigation'
import { WatchForm } from '@/components/WatchForm'
import { requireUser } from '@/lib/auth'
import { getWatch } from '@/lib/watches'

export default async function EditWatchPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const user = await requireUser()
  const watch = await getWatch(user.id, id)
  if (!watch) notFound()
  return (
    <div className="card space-y-4">
      <h1 className="text-xl font-semibold">Redigera bevakning</h1>
      <WatchForm watch={watch} />
    </div>
  )
}
