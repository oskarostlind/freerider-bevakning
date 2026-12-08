// Signerade JWT:er (HS256) för sessioner och mejllänkar.
import { createHash } from 'node:crypto'
import { SignJWT, jwtVerify } from 'jose'
import { env } from './env'

export type Purpose = 'session' | 'register' | 'reset'

function key(): Uint8Array {
  const secret = env('AUTH_SECRET')
  if (secret.length < 32) throw new Error('AUTH_SECRET måste vara minst 32 tecken')
  return new TextEncoder().encode(secret)
}

export async function signToken(
  purpose: Purpose,
  claims: Record<string, string>,
  expiresIn: string,
): Promise<string> {
  return new SignJWT({ ...claims, purpose })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(key())
}

/** Verifierar token och syfte. Returnerar claims eller null. */
export async function verifyToken(token: string | undefined | null, purpose: Purpose) {
  if (!token) return null
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ['HS256'] })
    return payload.purpose === purpose ? payload : null
  } catch {
    return null
  }
}

/** Kort fingeravtryck av lösenordshashen – gör återställningslänkar engångs och loggar ut gamla sessioner. */
export function passwordFingerprint(passwordHash: string): string {
  return createHash('sha256').update(passwordHash).digest('base64url').slice(0, 16)
}
