// Scheduled routes: strangers are refused, our own schedules pass. Real app, no network.
import test from 'node:test'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const root = new URL('../', import.meta.url).pathname
const out = join(mkdtempSync(join(tmpdir(), 'machine-')), 'app.mjs')
await build({
  entryPoints: [root + 'src/entry.ts'], bundle: true, format: 'esm', platform: 'browser', outfile: out, logLevel: 'silent',
  plugins: [{ name: 'manifest', setup(b) {
    b.onResolve({ filter: /^__STATIC_CONTENT_MANIFEST$/ }, a => ({ path: a.path, namespace: 'm' }))
    b.onLoad({ filter: /.*/, namespace: 'm' }, () => ({ contents: 'export default "{}"' }))
  } }],
})
const app = (await import(out)).default

const RSA = { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }
const kp = await crypto.subtle.generateKey(RSA, true, ['sign', 'verify'])
const other = await crypto.subtle.generateKey(RSA, true, ['sign', 'verify'])
const pub = await crypto.subtle.exportKey('jwk', kp.publicKey)
const calls = []
globalThis.fetch = async (url) => {
  calls.push(String(url))
  assert.equal(String(url), 'https://token.actions.githubusercontent.com/.well-known/jwks', 'unexpected network call')
  return new Response(JSON.stringify({ keys: [{ ...pub, kid: 'k1' }] }))
}
const b64 = v => Buffer.from(v).toString('base64url')
const sec = Math.floor(Date.now() / 1000)
const good = { iss: 'https://token.actions.githubusercontent.com', aud: 'https://client.gershoncrm.com', exp: sec + 300, repository: 'gershonconsulting/client', ref: 'refs/heads/main' }
const sign = async (claims, key = kp.privateKey) => {
  const h = b64(JSON.stringify({ alg: 'RS256', kid: 'k1' })) + '.' + b64(JSON.stringify(claims))
  return h + '.' + b64(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(h)))
}
const kv = () => { const m = new Map(); return { get: async k => m.get(k) ?? null, put: async (k, v) => void m.set(k, v), delete: async k => void m.delete(k), list: async () => ({ keys: [], list_complete: true }) } }
const env = { COMPANIES_KV: kv(), REPORT_CRON_KEY: 'unit-test-cron-key' }
const call = (method, path, auth) => app.request('https://client.gershoncrm.com' + path, { method, headers: auth ? { Authorization: 'Bearer ' + auth } : {} }, env)

const ROUTES = [
  ['GET', '/api/chat/send-messages'], ['GET', '/api/chat/weekly-reminder'], ['GET', '/api/chat/send-messages/altavia'],
  ['POST', '/api/reports/weekly/send'], ['POST', '/api/reports/monthly/send'], ['POST', '/api/v3/monthly/run?no=200&force=1'],
  ['POST', '/api/v3/monthly/deliver?no=200&force=1'], ['POST', '/api/v3/monthly/deliver/summary?force=1'],
  ['POST', '/api/v3/approval/request?force=1'], ['POST', '/api/v3/recipients/sync'],
]

test('a stranger is refused on every scheduled route, whatever the key', async () => {
  for (const [m, p] of ROUTES) for (const a of [undefined, 'wrong', 'a.b.c']) assert.equal((await call(m, p, a)).status, 401, `${m} ${p} ${a}`)
})

test('our own workflow passes; other repository, branch, audience, date or signature does not', async () => {
  const path = '/api/v3/monthly/run'
  assert.equal((await call('POST', path, await sign(good))).status, 400) // reached the route: it asks for ?no=
  for (const bad of [{ repository: 'someone/client' }, { ref: 'refs/heads/feature' }, { aud: 'https://report.gershoncrm.com' }, { exp: sec - 600 }, { iss: 'https://evil.example' }])
    assert.equal((await call('POST', path, await sign({ ...good, ...bad }))).status, 401, JSON.stringify(bad))
  assert.equal((await call('POST', path, await sign(good, other.privateKey))).status, 401)
})

test('the cron key still works, and an unset key never does', async () => {
  assert.equal((await call('POST', '/api/v3/monthly/run', 'unit-test-cron-key')).status, 400)
  const noKey = { COMPANIES_KV: kv() }
  assert.equal((await app.request('https://client.gershoncrm.com/api/v3/monthly/run', { method: 'POST', headers: { Authorization: 'Bearer ' } }, noKey)).status, 401)
})

test('a machine identity opens nothing else', async () => {
  assert.equal((await call('GET', '/api/users', await sign(good))).status, 401)
  assert.equal((await call('GET', '/api/companies', 'unit-test-cron-key')).status, 401)
})

test('every scheduled workflow signs its calls', () => {
  for (const f of ['monthly-reports', 'client-delivery', 'recipients-sync']) {
    const y = readFileSync(root + `.github/workflows/${f}.yml`, 'utf8')
    assert.match(y, /id-token: write/, f)
    assert.match(y, /audience=https:\/\/client\.gershoncrm\.com/, f)
    assert.doesNotMatch(y, /curl -s -X POST/, f)
  }
})
