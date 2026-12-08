import Link from 'next/link'
import { requestReset } from '@/app/actions/auth'
import { ActionForm } from '@/components/ActionForm'
import { AuthCard, EmailField } from '@/components/AuthCard'

export default function ForgotPasswordPage() {
  return (
    <AuthCard title="Glömt lösenordet" intro="Ange din e-post så skickar vi en länk för att välja ett nytt lösenord.">
      <ActionForm action={requestReset} submitLabel="Skicka länk">
        <EmailField />
      </ActionForm>
      <p className="text-sm">
        <Link href="/login" className="link">
          Tillbaka till inloggningen
        </Link>
      </p>
    </AuthCard>
  )
}
