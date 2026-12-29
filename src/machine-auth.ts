// Who may call the scheduled routes (2026-12-28, Karen finding 8).
//
// These routes send reports or chat messages and used to answer anyone. Now src/entry.ts asks for one of:
//   • a GitHub Actions identity token from this repository's main branch: the workflows ask GitHub
//     for it (permissions: id-token: write), so there is no shared key to store or replace
//   • REPORT_CRON_KEY, for the Cloudflare cron Worker in cron/
// Same check as gershonconsulting/report functions/_lib/oidc.js.
import { cronAuthorized } from './next-due'

export const ISSUER = 'https://token.actions.githubusercontent.com'
export const AUDIENCE = 'https://client.gershoncrm.com'
const REPOSITORY = 'gershonconsulting/client'
const JWKS_URL = `${ISSUER}/.well-known/jwks`

const MACHINE_EXACT = [
  '/api/reports/weekly/send',
  '/api/reports/monthly/send',
  '/api/v3/monthly/run',
  '/api/v3/monthly/deliver',
  '/api/v3/monthly/deliver/summary',
  '/api/v3/approval/request',
  '/api/v3/recipients/sync',
]
export const isMachinePath = (path: string) => MACHINE_EXACT.includes(path) || path.startsWith('/api/chat/')

let cache: { at: number; keys: any[] } = { at: 0, keys: [] }

function bytes(s: string): Uint8Array {
  const b = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4))
  return Uint8Array.from(b, ch => ch.charCodeAt(0))
}
const json = (s: string) => JSON.parse(new TextDecoder().decode(bytes(s)))

async function keys(fresh = false): Promise<any[]> {
  if (!fresh && cache.keys.length && Date.now() - cache.at < 3600_000) return cache.keys
  const r = await fetch(JWKS_URL)
  if (!r.ok) throw new Error(`jwks ${r.status}`)
  cache = { at: Date.now(), keys: ((await r.json()) as any).keys || [] }
  return cache.keys
}

/** Throws unless the token was issued by GitHub to a workflow of this repository's main branch. */
export async function verifyGithubToken(token: string, now = Date.now()): Promise<void> {
  const parts = token.split('.')
  if (parts.length !== 3) throw new Error('not a token')
  const header = json(parts[0]), claims = json(parts[1])
  if (header.alg !== 'RS256') throw new Error('bad algorithm')
  const jwk = (await keys()).find(k => k.kid === header.kid) || (await keys(true)).find(k => k.kid === header.kid)
  if (!jwk) throw new Error('unknown key')
  const key = await crypto.subtle.importKey('jwk', { kty: 'RSA', n: jwk.n, e: jwk.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify'])
  if (!(await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, bytes(parts[2]), new TextEncoder().encode(`${parts[0]}.${parts[1]}`)))) throw new Error('bad signature')
  const sec = Math.floor(now / 1000)
  if (claims.iss !== ISSUER) throw new Error('bad issuer')
  if (![claims.aud].flat().includes(AUDIENCE)) throw new Error('bad audience')
  if (!(claims.exp > sec - 30) || (claims.nbf && claims.nbf > sec + 30)) throw new Error('expired')
  if (claims.repository !== REPOSITORY) throw new Error('other repository')
  if (claims.ref !== 'refs/heads/main') throw new Error('not the main branch')
}

/** True when the caller of a scheduled route proves it is one of our schedules. */
export async function machineAuthorized(c: any): Promise<boolean> {
  if (cronAuthorized(c)) return true
  const h = c.req.header('Authorization') || ''
  if (!h.startsWith('Bearer ') || h.split('.').length !== 3) return false
  try { await verifyGithubToken(h.slice(7).trim()); return true } catch { return false }
}
