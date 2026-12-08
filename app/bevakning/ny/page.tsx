import { FormPage } from '@/components/FormPage'
import { WatchForm } from '@/components/WatchForm'
import { requireUser } from '@/lib/auth'

export const metadata = { title: 'Ny bevakning' }

export default async function NewWatchPage() {
  await requireUser()
  return (
    <FormPage title="Ny bevakning" intro="Berätta vilken sträcka du vill åka, så mejlar vi när en matchande resa dyker upp.">
      <WatchForm />
    </FormPage>
  )
}
