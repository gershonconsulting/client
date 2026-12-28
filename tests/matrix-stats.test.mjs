// /api/matrix-stats must read the month records under the key getClientMonth uses.
// It read an old key version (cm6 instead of cm10), so no score ever showed.
import test from 'node:test'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { createHash } from 'node:crypto'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const root = new URL('../', import.meta.url).pathname
const out = join(mkdtempSync(join(tmpdir(), 'matrix-')), 'm.mjs')
const secret = 'test-only'
await build({
  stdin: { contents: `export * from './src/matrix-stats.ts'; export { getClientMonth, monthWin, lastFullMonthKey, CLIENT_REGISTRY } from './src/v3-data.ts'`, resolveDir: root, loader: 'ts' },
  bundle: true, format: 'esm', platform: 'browser', outfile: out, logLevel: 'silent',
  plugins: [{ name: 'test-secret', setup(b) {
    // the real secret is not known here: swap its hash for the hash of a test value
    b.onLoad({ filter: /matrix-stats\.ts$/ }, a => {
      const src = readFileSync(a.path, 'utf8')
      const hash = createHash('sha256').update(secret).digest('hex')
      const contents = src.replace(/(MATRIX_SECRET_SHA256\s*=\s*)'[0-9a-f]{64}'/, `$1'${hash}'`)
      assert.notEqual(contents, src, 'hash constant found')
      return { contents, loader: 'ts' }
    })
  } }],
})
const M = await import(out)
const record = JSON.stringify({ promote: { pct: 60 }, network: { pct: 80 }, engage: { pct: 100 } })

// the key getClientMonth looks up, seen from outside
const keyOf = async month => {
  let key
  const kv = { get: async k => { key = k; return record } }
  await M.getClientMonth({ COMPANIES_KV: kv }, {}, M.CLIENT_REGISTRY.find(r => r.no === 233), month)
  return key
}
const ask = async (stored, key = secret) => {
  const r = await M.handleMatrixStats(new Request('https://client.gershon.ai/api/matrix-stats', {
    method: 'POST', body: JSON.stringify({ secret: key, people: [{ key: 'a', company: 'Valos' }] }),
  }), { COMPANIES_KV: { get: async k => stored[k] ?? null } })
  return { status: r.status, body: await r.json() }
}

test('the score of a stored month shows, this month first, then last month', async () => {
  for (const month of [M.monthWin().key, M.lastFullMonthKey()]) {
    const { body } = await ask({ [await keyOf(month)]: record })
    assert.match(body.results[0].note, /^#233 · score 80% \w{3}$/)
  }
})

test('no stored month: the client number only; wrong secret: refused', async () => {
  assert.equal((await ask({})).body.results[0].note, '#233')
  assert.equal((await ask({}, 'wrong')).status, 401)
})
