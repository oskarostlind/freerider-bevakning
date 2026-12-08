import Link from 'next/link'
import { requestReset } from '@/app/actions/auth'
import { ActionForm } from '@/components/ActionForm'
import { AuthCard, EmailField } from '@/components/AuthCard'

export const metadata = { title: 'Glömt lösenordet' }

export default function ForgotPasswordPage() {
  return (
    <AuthCard title="Glömt lösenordet" intro="Ange din e-post så skickar vi en länk för att välja ett nytt lösenord.">
      <ActionForm action={requestReset} submitLabel="Skicka länk">
        <EmailField />
      </ActionForm>
      <p className="-my-2 text-sm">
        <Link href="/login" className="link inline-flex min-h-11 items-center">
          Tillbaka till inloggningen
        </Link>
      </p>
    </AuthCard>
  )
}
