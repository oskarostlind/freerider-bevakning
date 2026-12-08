import type { ZodError } from 'zod'

export type FormState = { error?: string; message?: string }

/** Första valideringsfelet som läsbar text. */
export function firstError(err: ZodError): string {
  return err.issues[0]?.message ?? 'Ogiltiga uppgifter'
}
