import Link from 'next/link'
import { resetPassword } from '@/app/actions/auth'
import { ActionForm } from '@/components/ActionForm'
import { AuthCard, NewPasswordFields } from '@/components/AuthCard'

export const metadata = { title: 'Nytt lösenord' }

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const { token } = await searchParams
  if (typeof token !== 'string' || !token) {
    return (
      <AuthCard title="Länken saknas">
        <p className="text-sm leading-relaxed">
          Öppna länken från mejlet igen, eller <Link href="/glomt-losenord" className="link">begär en ny</Link>.
        </p>
      </AuthCard>
    )
  }
  return (
    <AuthCard title="Nytt lösenord">
      <ActionForm action={resetPassword} submitLabel="Spara lösenord">
        <NewPasswordFields token={token} />
      </ActionForm>
    </AuthCard>
  )
}
