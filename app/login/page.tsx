import Link from 'next/link'
import { redirect } from 'next/navigation'
import { login } from '@/app/actions/auth'
import { ActionForm } from '@/components/ActionForm'
import { AuthCard, EmailField } from '@/components/AuthCard'
import { getUser } from '@/lib/auth'

export const metadata = { title: 'Logga in' }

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
      <div className="-my-2 flex flex-wrap justify-between gap-x-4 text-sm">
        <Link href="/glomt-losenord" className="link inline-flex min-h-11 items-center">
          Glömt lösenordet?
        </Link>
        <Link href="/registrera" className="link inline-flex min-h-11 items-center">
          Skapa konto
        </Link>
      </div>
    </AuthCard>
  )
}
