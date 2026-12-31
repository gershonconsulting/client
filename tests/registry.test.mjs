// Client list: numbers are unique, every scheduled loop covers them, and a new client
// stays out of the months before its reports start. No network, nothing is e-mailed.
import test from 'node:test'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { readFileSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const root = new URL('../', import.meta.url).pathname
const dir = mkdtempSync(join(tmpdir(), 'registry-'))
const load = async (entry) => {
  const out = join(dir, entry.replace(/\W+/g, '_') + '.mjs')
  await build({
    entryPoints: [root + entry], bundle: true, format: 'esm', platform: 'browser', outfile: out, logLevel: 'silent',
    plugins: [{ name: 'manifest', setup(b) {
      b.onResolve({ filter: /^__STATIC_CONTENT_MANIFEST$/ }, a => ({ path: a.path, namespace: 'm' }))
      b.onLoad({ filter: /.*/, namespace: 'm' }, () => ({ contents: 'export default "{}"' }))
    } }],
  })
  return import(out)
}
const D = await load('src/v3-data.ts')
const nos = D.CLIENT_REGISTRY.map(r => r.no)

test('client numbers and company keys are unique, and no ended client is listed', () => {
  assert.equal(new Set(nos).size, nos.length)
  const keys = D.CLIENT_REGISTRY.flatMap(r => r.keys)
  assert.equal(new Set(keys).size, keys.length)
  assert.deepEqual(keys.filter(k => D.RECYCLED_KEYS.includes(k)), [])
})

test('both scheduled report loops cover exactly the clients in the registry', () => {
  for (const f of ['client-delivery', 'monthly-reports']) {
    const loop = readFileSync(`${root}.github/workflows/${f}.yml`, 'utf8').match(/for NO in ([\d ]+);/)[1]
    assert.deepEqual(loop.trim().split(/\s+/).map(Number), nos, f)
  }
})

test('Kiwa Digital and DUKE Analytics are reported from January 2027 on', () => {
  const inMonth = m => D.clientsIn(m).map(r => r.no)
  assert.deepEqual(inMonth('2026-12'), nos.filter(n => n !== 251 && n !== 252))
  assert.deepEqual(inMonth('2027-01'), nos)
  assert.equal(D.registryByKey('kiwa-digital').name, 'Kiwa Digital')
  assert.equal(D.registryByKey('duke-analytics').name, 'DUKE Analytics')
})

test('the monthly run refuses a client before its first month and sends nothing', async () => {
  const app = (await load('src/entry.ts')).default
  let calls = 0
  globalThis.fetch = async () => { calls++; return new Response('{}') }
  const kv = { get: async () => null, put: async () => {}, delete: async () => {}, list: async () => ({ keys: [], list_complete: true }) }
  for (const no of [251, 252]) {
    const r = await app.request(`https://client.gershon.ai/api/v3/monthly/run?no=${no}&month=2026-11`, { method: 'POST', headers: { Authorization: 'Bearer unit-test' } }, { COMPANIES_KV: kv, RESEND_API_KEY: 'test', REPORT_CRON_KEY: 'unit-test' })
    assert.equal(r.status, 400)
    assert.match((await r.json()).error, /reports start in January 2027/)
  }
  assert.equal(calls, 0)
})
