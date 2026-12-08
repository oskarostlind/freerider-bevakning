import Link from 'next/link'
import { redirect } from 'next/navigation'
import { login } from '@/app/actions/auth'
import { ActionForm } from '@/components/ActionForm'
import { AuthCard, EmailField } from '@/components/AuthCard'
import { getUser } from '@/lib/auth'

export default async function LoginPage() {
  if (await getUser()) redirect('/')
  return (
    <AuthCard title="Logga in">
      <ActionForm action={login} submitLabel="Logga in">
        <EmailField />
        <div>
          <label htmlFor="password">Lösenord</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required className="input" />
        </div>
      </ActionForm>
      <div className="flex justify-between text-sm">
        <Link href="/glomt-losenord" className="link">
          Glömt lösenordet?
        </Link>
        <Link href="/registrera" className="link">
          Skapa konto
        </Link>
      </div>
    </AuthCard>
  )
}
