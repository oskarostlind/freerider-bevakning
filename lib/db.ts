import { neon, type NeonQueryFunction } from '@neondatabase/serverless'
import { env } from './env'

let client: NeonQueryFunction<false, false> | null = null

/** Neon HTTP-klient, skapas vid första användning. */
export function db(): NeonQueryFunction<false, false> {
  client ??= neon(env('DATABASE_URL'))
  return client
}
