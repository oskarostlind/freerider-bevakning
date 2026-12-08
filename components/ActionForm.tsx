'use client'

import { startTransition, useActionState, type ReactNode } from 'react'
import type { FormState } from '@/lib/form'

type Props = {
  action: (prev: FormState, data: FormData) => Promise<FormState>
  submitLabel: string
  children: ReactNode
}

/** Formulär för Server Actions som visar fel/meddelande och behåller ifyllda fält vid fel. */
export function ActionForm({ action, submitLabel, children }: Props) {
  const [state, formAction, pending] = useActionState(action, {})

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        // Egen submit så att React inte nollställer fälten när servern svarar med fel.
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        startTransition(() => formAction(data))
      }}
    >
      {children}
      {state.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
          {state.error}
        </p>
      )}
      {state.message && (
        <p role="status" className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800">
          {state.message}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? 'Vänta…' : submitLabel}
      </button>
    </form>
  )
}
