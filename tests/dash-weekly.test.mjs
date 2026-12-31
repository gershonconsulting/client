// /api/weekly for the weekly board: who may read it, and the figures. Real app, Streak faked.
import test from 'node:test'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pass, refused, KEYS_URL, keysResponse } from './dash-pass.mjs'
const root = new URL('../', import.meta.url).pathname, dir = mkdtempSync(join(tmpdir(), 'dash-'))
const manifest = { name: 'manifest', setup(b) { b.onResolve({ filter: /^__STATIC_CONTENT_MANIFEST$/ }, a => ({ path: a.path, namespace: 'm' })); b.onLoad({ filter: /.*/, namespace: 'm' }, () => ({ contents: 'export default "{}"' })) } }
const load = async (entry, out) => { await build({ entryPoints: [root + entry], bundle: true, format: 'esm', platform: 'browser', outfile: join(dir, out), logLevel: 'silent', plugins: [manifest] }); return import(join(dir, out)) }
const app = (await load('src/entry.ts', 'app.mjs')).default, { leadsWeekly } = await load('src/dash-weekly.ts', 'w.mjs')
const at = d => ({ creationTimestamp: Date.parse(d) })
let streak = () => Response.json([at('2026-12-21T00:00:00Z'), at('2026-12-27T23:59:00Z'), at('2026-12-28T00:00:00Z'), at('2026-12-20T23:59:00Z')])
let streakCalls = 0
globalThis.fetch = async u => { if (String(u) === KEYS_URL) return keysResponse(); streakCalls++; return streak() }
const env = { COMPANIES_KV: { get: async () => null, put: async () => {}, delete: async () => {}, list: async () => ({ keys: [], list_complete: true }) } }
const get = (auth, q = 'start=2026-12-21&end=2026-12-27') => app.request('https://client.gershon.ai/api/weekly?' + q, { headers: auth ? { Authorization: auth } : {} }, env)

test('only the board gets in, and Streak is not called for anybody else', async () => {
  for (const a of await refused('client')) assert.equal((await get(a)).status, 401, a)
  assert.equal(streakCalls, 0)
  assert.equal((await get(await pass('client'), 'start=2026-01-01&end=2026-12-31')).status, 400)
})
test('a week is Monday 00:00 to Sunday 24:00', async () => {
  const r = await get(await pass('client')); assert.equal(r.status, 200)
  const d = await r.json(), n = d.table.rows.length
  assert.ok(n > 0); assert.equal(d.metrics[0].value, 2 * n); assert.equal(d.metrics[0].hint, `${n} the week before`)
})
test('an unreadable pipeline is shown as unknown, never as 0 leads', () => {
  const d = leadsWeekly([{ name: 'A', week: 1, prev_week: 0, last30: 1, avg_per_month: 1 }, { name: 'B', error: 'x' }])
  assert.deepEqual(d.table.rows[1], ['B', '—', '—', '—', '—']); assert.equal(d.metrics.at(-1).value, 1)
  assert.deepEqual(leadsWeekly([{ name: 'B', error: 'x' }]).metrics, [])
})
