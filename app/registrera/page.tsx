import Link from 'next/link'
import { requestRegistration } from '@/app/actions/auth'
import { ActionForm } from '@/components/ActionForm'
import { AuthCard, EmailField } from '@/components/AuthCard'

export const metadata = { title: 'Skapa konto' }

export default function RegisterPage() {
  return (
    <AuthCard title="Skapa konto" intro="Tjänsten kräver inbjudan. Ange din e-post så skickar vi en länk om adressen är inbjuden.">
      <ActionForm action={requestRegistration} submitLabel="Skicka länk">
        <EmailField />
      </ActionForm>
      <p className="text-sm text-muted">
        Har du redan ett konto?{' '}
        <Link href="/login" className="link">
          Logga in
        </Link>
      </p>
    </AuthCard>
  )
}
