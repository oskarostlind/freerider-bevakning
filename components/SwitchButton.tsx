'use client'

import { useFormStatus } from 'react-dom'

/** Av/på-knapp för en bevakning. Visar det nya läget direkt medan formuläret skickas. */
export function SwitchButton({ active }: { active: boolean }) {
  const { pending } = useFormStatus()
  const on = pending ? !active : active
  return (
    <button
      type="submit"
      role="switch"
      aria-checked={active}
      aria-label={active ? 'Pausa bevakningen' : 'Aktivera bevakningen'}
      aria-busy={pending}
      disabled={pending}
      className="group -m-1.5 inline-flex size-[3.25rem] shrink-0 items-center justify-center rounded-full disabled:cursor-progress"
    >
      <span
        className={`relative h-7 w-12 rounded-full border transition-colors duration-200 ${
          on ? 'border-pine bg-pine' : 'border-line-strong bg-line'
        } group-hover:brightness-110`}
      >
        <span
          className={`absolute top-[3px] size-5 rounded-full bg-white shadow-sm transition-[left] duration-200 ease-out ${on ? 'left-[23px]' : 'left-[3px]'}`}
        />
      </span>
    </button>
  )
}
