import { notFound } from 'next/navigation'
import { FormPage } from '@/components/FormPage'
import { WatchForm } from '@/components/WatchForm'
import { requireUser } from '@/lib/auth'
import { getWatch } from '@/lib/watches'

export const metadata = { title: 'Redigera bevakning' }

export default async function EditWatchPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const user = await requireUser()
  const watch = await getWatch(user.id, id)
  if (!watch) notFound()
  return (
    <FormPage title="Redigera bevakning">
      <WatchForm watch={watch} />
    </FormPage>
  )
}
