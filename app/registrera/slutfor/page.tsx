import Link from 'next/link'
import { completeRegistration } from '@/app/actions/auth'
import { ActionForm } from '@/components/ActionForm'
import { AuthCard, NewPasswordFields } from '@/components/AuthCard'

export const metadata = { title: 'Välj lösenord' }

export default async function CompleteRegistrationPage({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const { token } = await searchParams
  if (typeof token !== 'string' || !token) {
    return (
      <AuthCard title="Länken saknas">
        <p className="text-sm leading-relaxed">
          Öppna länken från mejlet igen, eller <Link href="/registrera" className="link">begär en ny</Link>.
        </p>
      </AuthCard>
    )
  }
  return (
    <AuthCard title="Välj lösenord" intro="Sista steget – välj ett lösenord för ditt konto.">
      <ActionForm action={completeRegistration} submitLabel="Skapa konto">
        <NewPasswordFields token={token} />
      </ActionForm>
    </AuthCard>
  )
}
