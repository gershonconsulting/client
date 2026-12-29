// /api/chat/* needs the cron key or a signed-in user.
// Runs the real app (src/entry.ts) with KV in memory; every outgoing call is caught, nothing is sent.
import test from 'node:test'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { createHmac } from 'node:crypto'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const root = new URL('../', import.meta.url).pathname
const out = join(mkdtempSync(join(tmpdir(), 'chat-')), 'app.mjs')
await build({
  entryPoints: [root + 'src/entry.ts'], bundle: true, format: 'esm', platform: 'browser', outfile: out, logLevel: 'silent',
  plugins: [{ name: 'manifest', setup(b) {
    b.onResolve({ filter: /^__STATIC_CONTENT_MANIFEST$/ }, a => ({ path: a.path, namespace: 'm' }))
    b.onLoad({ filter: /.*/, namespace: 'm' }, () => ({ contents: 'export default "{}"' }))
  } }],
})
const app = (await import(out)).default

const calls = []
globalThis.fetch = async (url) => { calls.push(String(url)); return new Response('{}') }

const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
const ROOM = 'https://chat.googleapis.com/v1/spaces/test/messages'
const company = { key: 'acme', name: 'Acme', pipelineKey: 'pipe', googleChatWebhookUrl: ROOM, messages: DAYS.map((d) => ({ id: d, text: 'hello', dayOfWeek: d, enabled: true })) }
const m = new Map([['company:acme', JSON.stringify(company)]])
const KV = { get: async (k) => m.get(k) ?? null, put: async (k, v) => void m.set(k, String(v)), delete: async (k) => void m.delete(k), list: async ({ prefix = '' } = {}) => ({ keys: [...m.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }) }
const CRON = 'a-long-random-cron-key'
const get = (path, headers = {}, extra = { REPORT_CRON_KEY: CRON }) => {
  calls.length = 0
  return app.request('https://client.gershon.ai' + path, { headers }, { COMPANIES_KV: KV, SESSION_SECRET: 'session-key', ...extra })
}
const cookie = (key) => {
  const p = `${Date.now() + 3.6e6}|olivier@attia.com`
  return { Cookie: `gcrm_session=${btoa(p).replace(/=+$/, '')}.${createHmac('sha256', key).update(p).digest('hex')}` }
}
const PATHS = ['/api/chat/send-messages', '/api/chat/weekly-reminder', '/api/chat/send-messages/acme']

test('without key or session: 401 and nothing goes out', async () => {
  for (const p of PATHS) for (const h of [{}, { Authorization: 'Bearer wrong' }, { Authorization: 'Bearer ' }, cookie('forged')]) {
    assert.equal((await get(p, h)).status, 401, p)
    assert.deepEqual(calls, [], p)
  }
})

test('an unset or short cron key opens nothing', async () => {
  for (const extra of [{}, { REPORT_CRON_KEY: '' }, { REPORT_CRON_KEY: 'short' }]) {
    assert.equal((await get(PATHS[0], { Authorization: `Bearer ${extra.REPORT_CRON_KEY || ''}` }, extra)).status, 401)
    assert.deepEqual(calls, [])
  }
})

test('the cron key and a signed-in user still reach the sender', async () => {
  for (const h of [{ Authorization: `Bearer ${CRON}` }, cookie('session-key')]) {
    assert.equal((await get('/api/chat/send-messages/acme', h)).status, 200)
    assert.ok(calls.includes(ROOM))
  }
})
