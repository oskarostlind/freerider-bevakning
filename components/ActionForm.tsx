'use client'

import { startTransition, useActionState, type ReactNode } from 'react'
import { IconAlert, IconCheck, Spinner } from '@/components/icons'
import type { FormState } from '@/lib/form'

type Props = {
  action: (prev: FormState, data: FormData) => Promise<FormState>
  submitLabel: string
  children: ReactNode
  /** Lägg knapp + meddelanden i en fast list längst ner på mobil. */
  stickySubmit?: boolean
  /** Sekundär åtgärd bredvid knappen, t.ex. en Avbryt-länk. */
  secondary?: ReactNode
  className?: string
}

/** Formulär för Server Actions som visar fel/meddelande och behåller ifyllda fält vid fel. */
export function ActionForm({ action, submitLabel, children, stickySubmit, secondary, className = 'space-y-4' }: Props) {
  const [state, formAction, pending] = useActionState(action, {})

  const feedback = (
    <>
      {state.error && (
        <p role="alert" className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-sm font-medium text-danger">
          <IconAlert className="mt-px shrink-0" width={18} height={18} />
          <span>{state.error}</span>
        </p>
      )}
      {state.message && (
        <p role="status" className="flex items-start gap-2 rounded-xl border border-ok/30 bg-ok-soft px-3.5 py-2.5 text-sm font-medium text-ok">
          <IconCheck className="mt-px shrink-0" width={18} height={18} />
          <span>{state.message}</span>
        </p>
      )}
    </>
  )

  const button = (
    <button type="submit" disabled={pending} aria-busy={pending} className={`btn-primary ${secondary ? 'flex-1 sm:min-w-52 sm:flex-none' : 'w-full'}`}>
      {pending && <Spinner />}
      {pending ? 'Vänta…' : submitLabel}
    </button>
  )

  return (
    <form
      method="post"
      className={className}
      onSubmit={(e) => {
        // Egen submit så att React inte nollställer fälten när servern svarar med fel.
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        startTransition(() => formAction(data))
      }}
    >
      {children}
      {stickySubmit ? (
        <div className="sticky bottom-0 z-10 -mx-4 space-y-3 rounded-b-2xl border-t border-line bg-surface/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0 sm:pb-0 sm:backdrop-blur-none">
          {feedback}
          <div className="flex items-center gap-3 sm:justify-end">
            {secondary}
            {button}
          </div>
        </div>
      ) : (
        <>
          {feedback}
          {secondary ? (
            <div className="flex items-center gap-3">
              {secondary}
              {button}
            </div>
          ) : (
            button
          )}
        </>
      )}
    </form>
  )
}
