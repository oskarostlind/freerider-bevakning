import 'server-only'
import { createRemoteJWKSet, jwtVerify } from 'jose'
import { appUrl, env } from './env'

const ISSUER = 'https://token.actions.githubusercontent.com'
let jwks: ReturnType<typeof createRemoteJWKSet> | null = null

/** Verifierar en GitHub Actions OIDC-token från rätt repo och main-grenen. */
export async function verifyGithubOidc(authorization: string | null): Promise<boolean> {
  const token = authorization?.match(/^Bearer\s+(\S+)$/i)?.[1]
  if (!token) return false
  // Läses utanför try så att en saknad variabel ger ett tydligt fel i stället för 401.
  const audience = appUrl()
  const repository = env('GITHUB_REPOSITORY_ALLOWED')
  jwks ??= createRemoteJWKSet(new URL(`${ISSUER}/.well-known/jwks`))
  try {
    const { payload } = await jwtVerify(token, jwks, {
      issuer: ISSUER,
      audience,
      algorithms: ['RS256'],
    })
    return payload.repository === repository && payload.ref === 'refs/heads/main'
  } catch {
    return false
  }
}
