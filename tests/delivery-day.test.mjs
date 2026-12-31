// Delivery day of the client reports: December 2026 goes out on Monday, January 4, 2027,
// every other month stays on the first Friday. The clock is faked, no network, nothing is e-mailed.
import test from 'node:test'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const root = new URL('../', import.meta.url).pathname
const dir = mkdtempSync(join(tmpdir(), 'delivery-'))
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
const A = await load('src/v3-approval.ts')

const mails = []
globalThis.fetch = async (url, init) => {
  if (String(url) === 'https://api.resend.com/emails') { mails.push({ ...JSON.parse(init.body), key: new Headers(init.headers).get('Idempotency-Key') }); return new Response('{"id":"test"}') }
  return new Response('{}')
}
const app = (await load('src/entry.ts')).default

const RealDate = Date
async function at(iso, fn) {
  const now = new RealDate(iso).getTime()
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [now])) } static now() { return now } }
  try { return await fn() } finally { globalThis.Date = RealDate }
}
// A KV store where every December report has activity, for the clients asked for.
function kvWith(approvals = {}) {
  const store = new Map(Object.entries(approvals).map(([no, rec]) => [`v3:approval:2026-12:${no}`, JSON.stringify(rec)]))
  return { store, get: async (k, t) => { const v = store.get(k) ?? null; return v && (t === 'json' || t?.type === 'json') ? JSON.parse(v) : v }, put: async (k, v) => { store.set(k, v) }, delete: async (k) => { store.delete(k) }, list: async () => ({ keys: [], list_complete: true }) }
}
const env = kv => ({ COMPANIES_KV: kv, RESEND_API_KEY: 'test', SESSION_SECRET: 'test', REPORT_CRON_KEY: 'unit-test' })
const post = async (path, kv) => (await app.request('https://client.gershon.ai' + path, { method: 'POST', headers: { Authorization: 'Bearer unit-test' } }, env(kv))).json()

test('December 2026 is validated by noon and sent at 1 PM Eastern on Monday, January 4', () => {
  const w = A.deliveryWindow('2026-12')
  assert.equal(w.day, '2027-01-04')
  assert.equal(w.deadline.toISOString(), '2027-01-04T17:00:00.000Z')
  assert.equal(w.sendAt.toISOString(), '2027-01-04T18:00:00.000Z')
  assert.equal(w.deadlineLabel, 'Monday, January 4 at 12:00 PM Eastern')
  assert.equal(w.sendLabel, 'Monday, January 4 at 1:00 PM Eastern')
  assert.equal(w.onFirstFriday, false)
  assert.deepEqual(w.askDays, ['2026-12-31', '2027-01-01', '2027-01-04'])
})

test('every other month keeps its first Friday', () => {
  for (const [m, day] of [['2026-10', '2026-11-06'], ['2026-11', '2026-12-04'], ['2027-01', '2027-02-05'], ['2027-02', '2027-03-05'], ['2027-11', '2027-12-03'], ['2027-12', '2028-01-07']]) {
    const w = A.deliveryWindow(m)
    assert.equal(w.day, day, m)
    assert.equal(w.onFirstFriday, true, m)
    assert.equal(w.weekday, 'Friday', m)
    assert.equal(w.askDays.length, 2, m)
  }
})

test('December stays the month due until January 4, then January 2027 takes over', () => {
  for (const d of ['2026-12-31', '2027-01-01', '2027-01-02', '2027-01-04']) assert.equal(A.upcomingReportMonth(d), '2026-12', d)
  assert.equal(A.upcomingReportMonth('2027-01-05'), '2027-01')
  assert.equal(A.upcomingReportMonth('2027-02-05'), '2027-01')
  assert.equal(A.upcomingReportMonth('2027-02-06'), '2027-02')
  assert.equal(A.upcomingReportMonth('2026-12-04'), '2026-11')
})

test('a validation counts until Monday noon, not after', () => {
  const { deadline } = A.deliveryWindow('2026-12')
  assert.equal(A.isValidated({ olivier: '2027-01-04T16:59:00Z' }, 'either', deadline), true)
  assert.equal(A.isValidated({ olivier: '2027-01-04T17:01:00Z' }, 'either', deadline), false)
})

const VALID = { olivier: '2026-12-31T15:00:00Z' }
const deliverAll = async (kv, q = '') => { const out = []; for (const no of [175, 200, 212, 229, 233, 248, 250, 251, 252]) out.push(await post(`/api/v3/monthly/deliver?no=${no}${q}`, kv)); return out }

test('nothing goes to a client on January 1, 2 or 3, or Monday before 1 PM, even validated or forced', async () => {
  const kv = kvWith(Object.fromEntries([175, 200, 212, 229, 233, 248, 250].map(n => [n, VALID])))
  mails.length = 0
  for (const t of ['2027-01-01T15:00:00Z', '2027-01-01T18:30:00Z', '2027-01-02T04:30:00Z', '2027-01-03T18:30:00Z', '2027-01-04T17:59:00Z']) {
    await at(t, async () => {
      for (const r of await deliverAll(kv)) assert.equal(r.skipped, true, t)
      assert.equal((await post('/api/v3/monthly/deliver/summary', kv)).skipped, true, t)
      if (t < '2027-01-04') for (const r of await deliverAll(kv, '&month=2026-12&force=1')) assert.equal(r.skipped, true, t + ' forced')
    })
  }
  assert.equal(mails.length, 0)
})

test('on Monday after 1 PM the gate opens for validated reports only', async () => {
  const kv = kvWith({})
  mails.length = 0
  await at('2027-01-04T18:10:00Z', async () => {
    for (const no of [175, 233]) {
      const r = await post(`/api/v3/monthly/deliver?no=${no}`, kv)
      assert.equal(r.sent, false)
      assert.match(r.reason, /not validated by Aina or Olivier before Monday, January 4 at 12:00 PM Eastern/)
    }
  })
  await at('2027-01-05T05:10:00Z', async () => { for (const r of await deliverAll(kv)) assert.equal(r.skipped, true) })
  assert.equal(mails.length, 0)
})

test('a validated report with activity goes out once on Monday after 1 PM, to professional addresses only', async () => {
  const kv = kvWith({ 233: VALID, 248: VALID })
  kv.store.set('v3:auto-hold:248', 'by Olivier')
  await at('2027-01-04T18:10:00Z', async () => {
    await post('/api/v3/monthly/deliver?no=233', kv) // no activity yet: fills the month cache, sends nothing
    assert.equal(mails.length, 0)
    const ck = 'v3:cm10:2026-12:233', cm = JSON.parse(kv.store.get(ck))
    cm.promote = { posts: 12, target: 20, pct: 60, engagement: 30, likes: 25, comments: 5, shares: 0, platforms: ['LinkedIn'], prevPosts: 10, followers: 100, followersGrowth: 0, daily: [{ date: '2026-12-01', count: 12 }], ...(cm.promote?.posts ? cm.promote : {}) }
    kv.store.set(ck, JSON.stringify(cm))
    const r = await post('/api/v3/monthly/deliver?no=233', kv)
    assert.equal(r.sent, true, JSON.stringify(r))
    assert.ok((await post('/api/v3/monthly/deliver?no=233', kv)).already)
    assert.equal((await post('/api/v3/monthly/deliver?no=248', kv)).blocked, true, 'a report blocked by hand stays blocked')
  })
  assert.equal(mails.length, 1)
  assert.equal(mails[0].key, 'client-delivery-2026-12-233')
  assert.match(mails[0].subject, /December 2026/)
  assert.ok(mails[0].to.every(x => !A.isPersonalEmail(x)))
  mails.length = 0
})

test('the validation e-mail goes out on Dec 31 or Jan 1 with the Monday date, and the pages show it', async () => {
  const kv = kvWith({})
  for (const t of ['2026-12-31T14:00:00Z', '2027-01-01T08:30:00Z']) {
    mails.length = 0
    await at(t, async () => { await post('/api/v3/approval/request', kv) })
    for (const m of mails) {
      assert.match(m.html, /Monday, January 4 at 1:00 PM Eastern/)
      assert.match(m.html, /Monday, January 4 at 12:00 PM Eastern/)
      assert.doesNotMatch(m.subject + m.html, /January 1\b|first Friday/)
      assert.equal(m.to.every(x => x.endsWith('@gershonconsulting.com')), true)
    }
    assert.ok(mails.length > 0, 'a request goes out at ' + t)
  }
  mails.length = 0
  await at('2027-01-03T14:00:00Z', async () => { assert.equal((await post('/api/v3/approval/request', kv)).skipped, true) })
  assert.equal(mails.length, 0)
  await at('2027-01-02T14:00:00Z', async () => {
    const html = await (await app.request(`https://client.gershon.ai/approve/2026-12/olivier/${await A.approverSig(env(kv), '2026-12', 'olivier')}`, {}, env(kv))).text()
    assert.match(html, /validate the December 2026 client reports/)
    assert.match(html, /Deadline: <b>Monday, January 4 at 12:00 PM Eastern<\/b>/)
    assert.match(html, />Monday<\/th>/)
    assert.doesNotMatch(html, /Friday|deadline has passed/)
  })
})
