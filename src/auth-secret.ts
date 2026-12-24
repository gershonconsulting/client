// ─────────────────────────────────────────────────────────────────────────────
// Where the login and signing secrets come from (2026-12-24).
//
// This repo used to ship a default password hash that was also the last-resort
// signing key, so anyone reading the code could forge a session. Nothing in the
// code is a credential any more:
//   • shared password : works only when AUTH_PASSWORD_HASH is set in Cloudflare
//   • session signing : SESSION_SECRET → derived from ENCRYPTION_KEY → random key
//                       generated once and kept in COMPANIES_KV (never returned)
//   • report links    : REPORT_LINK_SECRET → SESSION_SECRET → ENCRYPTION_KEY (as is,
//                       so links already sent to clients keep working) → random key
// ─────────────────────────────────────────────────────────────────────────────
const KEY_NAME = '__signing_key__'
/** SHA-256 of the retired public default hash: refused even if it is configured in Cloudflare. */
const RETIRED_HASH_SHA256 = '34957ce297ae507f5295009c67d998acec55edff9ab5343726ea734f8e7235bf'
const RETIRED_LINK_SECRET = 'gershon-client-report'

const toHex = (b: ArrayBuffer | Uint8Array) => Array.from(new Uint8Array(b as ArrayBuffer)).map(x => x.toString(16).padStart(2, '0')).join('')
const enc = new TextEncoder()
async function sha256(s: string): Promise<string> { return toHex(await crypto.subtle.digest('SHA-256', enc.encode(s))) }
async function derive(secret: string, label: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return toHex(await crypto.subtle.sign('HMAC', key, enc.encode(label)))
}

/** The value when it is a real secret; undefined when empty or a value that was public in this repo. */
async function usable(v: unknown): Promise<string | undefined> {
  if (typeof v !== 'string' || !v.trim() || v === RETIRED_LINK_SECRET) return undefined
  return (await sha256(v.trim().toLowerCase())) === RETIRED_HASH_SHA256 ? undefined : v
}

/** Hash of the shared password (Cloudflare secret), or null = shared login off, personal logins only. */
export async function sharedPasswordHash(env: any): Promise<string | null> {
  const h = String(env.AUTH_PASSWORD_HASH || '').trim().toLowerCase()
  return /^[0-9a-f]{64}$/.test(h) && (await usable(h)) ? h : null
}

// KV is eventually consistent: keep the key for a minute so one isolate never generates two,
// then read KV again so every isolate settles on the stored key.
const MEMO_MS = 60_000
const memo = new WeakMap<object, { key: string; at: number }>()
async function storedKey(kv: KVNamespace): Promise<string> {
  const m = memo.get(kv)
  if (m && Date.now() - m.at < MEMO_MS) return m.key
  let key = await kv.get(KEY_NAME)
  if (!key || !/^[0-9a-f]{64}$/.test(key)) {
    key = toHex(crypto.getRandomValues(new Uint8Array(32)))
    await kv.put(KEY_NAME, key)
  }
  memo.set(kv, { key, at: Date.now() })
  return key
}

/** Signs sessions and password-setup links. Throws (nobody gets in) rather than use a guessable key. */
export async function signingSecret(env: any): Promise<string> {
  const session = await usable(env.SESSION_SECRET)
  if (session) return session
  const encryption = await usable(env.ENCRYPTION_KEY)
  return derive(encryption || await storedKey(env.COMPANIES_KV), 'gershon-client/session-signing/v1')
}

/** Signs the client report links (/r/…) and approver links (/approve/…). */
export async function linkSecret(env: any): Promise<string> {
  return await usable(env.REPORT_LINK_SECRET) || await usable(env.SESSION_SECRET) || await usable(env.ENCRYPTION_KEY)
    || derive(await storedKey(env.COMPANIES_KV), 'gershon-client/report-links/v1')
}
