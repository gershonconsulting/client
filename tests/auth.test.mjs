// Login and session signing, end to end through the real app (src/entry.ts).
// KV is in memory and Resend is mocked: nothing leaves this process.
import test from 'node:test'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { createHash, createHmac } from 'node:crypto'
import { readFileSync, readdirSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const root = new URL('../', import.meta.url).pathname
const out = join(mkdtempSync(join(tmpdir(), 'auth-')), 'app.mjs')
await build({
  entryPoints: [root + 'src/entry.ts'], bundle: true, format: 'esm', platform: 'browser', outfile: out, logLevel: 'silent',
  plugins: [{ name: 'manifest', setup(b) {
    b.onResolve({ filter: /^__STATIC_CONTENT_MANIFEST$/ }, a => ({ path: a.path, namespace: 'm' }))
    b.onLoad({ filter: /.*/, namespace: 'm' }, () => ({ contents: 'export default "{}"' }))
  } }],
})
const app = (await import(out)).default

const mails = []
globalThis.fetch = async (url, init) => {
  assert.equal(String(url), 'https://api.resend.com/emails', 'unexpected network call')
  mails.push(JSON.parse(init.body))
  return new Response('{"id":"x"}')
}

const kv = (seed = {}) => {
  const m = new Map(Object.entries(seed))
  return { m, get: async k => m.get(k) ?? null, put: async (k, v) => void m.set(k, String(v)), delete: async k => void m.delete(k), list: async ({ prefix = '' } = {}) => ({ keys: [...m.keys()].filter(k => k.startsWith(prefix)).map(name => ({ name })), list_complete: true }) }
}
const env = (o = {}) => ({ COMPANIES_KV: kv(), RESEND_API_KEY: 'test', ...o })
const sha = s => createHash('sha256').update(s).digest('hex')
const O = 'https://client.gershon.ai'
const login = (e, email, password) => app.request(O + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) }, e)
const users = (e, cookie) => app.request(O + '/api/users', { headers: cookie ? { Cookie: cookie } : {} }, e)
const cookieOf = r => (r.headers.get('set-cookie') || '').split(';')[0]
const forge = (key, user = 'olivier@attia.com', exp = Date.now() + 3.6e6) => {
  const p = `${exp}|${user}`
  return `gcrm_session=${btoa(p).replace(/=+$/, '')}.${createHmac('sha256', key).update(p).digest('hex')}`
}
const form = (e, path, f) => app.request(O + path, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(f) }, e)

/** Forgot-password flow with no account set up at all; returns the signed-in cookie. */
async function recover(e, email, password) {
  mails.length = 0
  await form(e, '/api/auth/password-link', { email })
  assert.equal(mails.length, 1)
  const link = new URL(mails[0].html.match(/href="([^"]*set-password[^"]*)"/)[1].replace(/&amp;/g, '&'))
  const q = Object.fromEntries(link.searchParams)
  assert.equal((await app.request(link.toString(), {}, e)).status, 200)
  const r = await form(e, '/login/set-password', { ...q, p1: password, p2: password })
  return { r, q, cookie: cookieOf(r) }
}

test('no built-in password: shared login is off unless Cloudflare configures it', async () => {
  for (const pw of ['', 'password', 'gershon', 'admin']) assert.equal((await login(env(), 'admin@gershonconsulting', pw)).status, 401)
  const e = env({ AUTH_PASSWORD_HASH: sha('configured in cloudflare') })
  assert.equal((await login(e, 'admin@gershonconsulting.com', 'configured in cloudflare')).status, 200)
  assert.equal((await login(e, 'admin@gershonconsulting.com', 'wrong')).status, 401)
  assert.equal((await login(env({ AUTH_PASSWORD_HASH: 'not-a-hash' }), 'admin@gershonconsulting', 'x')).status, 401)
})

test('no 64-hex credential is left in the login code', () => {
  assert.doesNotMatch(readFileSync(root + 'src/index.tsx', 'utf8'), /PASSWORD_HASH\s*=\s*'[0-9a-f]{64}'/)
  // The retired hash is recognised by its own SHA-256, so it must not appear anywhere in src/.
  const retired = readFileSync(root + 'src/auth-secret.ts', 'utf8').match(/RETIRED_HASH_SHA256 = '([0-9a-f]{64})'/)[1]
  for (const f of readdirSync(root + 'src')) for (const h of readFileSync(root + 'src/' + f, 'utf8').match(/\b[0-9a-f]{64}\b/g) || []) assert.notEqual(sha(h), retired, f)
})

test('forged sessions are rejected whatever is configured', async () => {
  const configs = [{}, { ENCRYPTION_KEY: 'enc-key' }, { SESSION_SECRET: 'session-key' }, { AUTH_PASSWORD_HASH: sha('shared') }]
  for (const c of configs) for (const key of [' ', 'undefined', 'null', 'gershon-client-report', sha('shared'), 'enc-key']) {
    assert.equal((await users(env(c), forge(key))).status, 401, JSON.stringify(c) + ' ' + key)
  }
  assert.equal((await users(env({ SESSION_SECRET: 'session-key' }), forge('session-key'))).status, 200) // control: the forge helper is right
  assert.equal((await users(env({ SESSION_SECRET: 'session-key' }), forge('session-key', 'olivier@attia.com', 1))).status, 401)
  assert.equal((await users(env({ SESSION_SECRET: 'session-key' }), forge('session-key', 'olivier@attia.com', 'pw'))).status, 401)
  assert.equal((await users(env({ SESSION_SECRET: 'gershon-client-report' }), forge('gershon-client-report'))).status, 401)
})

test('owner gets in with no account, no shared password and no secret: e-mailed link, then own password', async () => {
  for (const c of [{}, { ENCRYPTION_KEY: 'enc-key' }, { SESSION_SECRET: 'session-key' }]) {
    for (const typed of ['olivier@attia.com', 'oattia@gmail.com', 'olivier@gershonconsulting.com', 'admin@gershonconsulting']) {
      const e = env(c)
      const { r, q, cookie } = await recover(e, typed, 'a long enough one')
      assert.deepEqual(mails[0].to, ['olivier@attia.com'])
      assert.equal(r.status, 302)
      assert.equal((await users(e, cookie)).status, 200)
      assert.equal((await login(e, typed, 'a long enough one')).status, 200)
      assert.equal((await login(e, typed, 'another password')).status, 401)
      // the link is single use
      assert.match(await (await form(e, '/login/set-password', { ...q, p1: 'attacker pass', p2: 'attacker pass' })).text(), /expired or was already used/)
    }
  }
})

test('owner recovery survives a stored user list without an owner', async () => {
  const e = env({ COMPANIES_KV: kv({ __app_users__: JSON.stringify([{ id: 'olivier', name: 'Someone', email: 'x@example.com', role: 'team' }]) }) })
  const { cookie } = await recover(e, 'olivier@attia.com', 'a long enough one')
  assert.equal((await users(e, cookie)).status, 200)
})

test('strangers get no link; team members sign in but cannot manage users', async () => {
  const e = env()
  mails.length = 0
  await form(e, '/api/auth/password-link', { email: 'stranger@example.com' })
  assert.equal(mails.length, 0)
  const { cookie } = await recover(e, 'juliana.ravao@gershonconsulting.com', 'juliana own pass')
  assert.equal((await users(e, cookie)).status, 403)
})

test('generated signing key: created once, stored, never returned', async () => {
  const e = env()
  const { cookie } = await recover(e, 'olivier@attia.com', 'a long enough one')
  const key = e.COMPANIES_KV.m.get('__signing_key__')
  assert.match(key, /^[0-9a-f]{64}$/)
  await login(e, 'olivier@attia.com', 'a long enough one')
  assert.equal(e.COMPANIES_KV.m.get('__signing_key__'), key)
  const other = { ...e, COMPANIES_KV: kv(Object.fromEntries(e.COMPANIES_KV.m)) } // another isolate, same stored key
  assert.equal((await users(other, cookie)).status, 200)
  for (const p of ['/api/users', '/api/companies?includeArchived=true', '/api/companies/__signing_key__']) {
    assert.ok(!(await (await app.request(O + p, { headers: { Cookie: cookie } }, e)).text()).includes(key), p)
  }
})

test('report links: the old public fallback no longer opens them; links signed with a real secret still do', async () => {
  const sig = (k, s) => createHmac('sha256', k).update(s).digest('hex')
  const { reportSig } = await (async () => {
    const o = out.replace('app.mjs', 'story.mjs')
    await build({ entryPoints: [root + 'src/v3-story.ts'], bundle: true, format: 'esm', platform: 'browser', outfile: o, logLevel: 'silent' })
    return import(o)
  })()
  assert.notEqual(await reportSig(env(), 245, '2026-11'), sig('gershon-client-report', 'client-report:245:2026-11').slice(0, 24))
  assert.equal(await reportSig(env({ ENCRYPTION_KEY: 'enc-key' }), 245, '2026-11'), sig('enc-key', 'client-report:245:2026-11').slice(0, 24))
  assert.equal(await reportSig(env({ SESSION_SECRET: 's' }), 245, '2026-11'), sig('s', 'client-report:245:2026-11').slice(0, 24))
})
