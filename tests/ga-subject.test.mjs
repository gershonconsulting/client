// Gershon.AI subject standard (v1.4.48) — pure test, no network.
// Run: node tests/ga-subject.test.mjs   (bundles src with the esbuild that ships with vite)
import assert from 'node:assert/strict'
import { buildSync } from 'esbuild'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const dir = mkdtempSync(join(tmpdir(), 'ga-'))
const load = async (entry) => {
  const out = join(dir, entry.replace(/\W+/g, '_') + '.mjs')
  buildSync({ entryPoints: [new URL('../' + entry, import.meta.url).pathname], bundle: true, format: 'esm', platform: 'neutral', outfile: out, logLevel: 'silent' })
  return import(out)
}
const G = await load('src/ga-subject.ts')
const R = await load('src/report-email.ts')
let n = 0
const eq = (a, b) => { assert.equal(a, b); n++ }

eq(G.gaSubject('Client', 'VALOS', 'November 2026 results', ['12 posts', '40 new connections']), 'Client by Gershon.AI - VALOS - November 2026 results - 12 posts · 40 new connections')
eq(G.gaSubject('Client', '', 'X', [null, '', false]), 'Client by Gershon.AI - Gershon Consulting - X')

eq(G.normalizeClientSubject('Client reports November 2026: 6 sent, 4 held back').subject, 'Client by Gershon.AI - All clients - Monthly client reports November 2026 - 6 sent · ⚠ 4 held back')
eq(G.normalizeClientSubject('Client reports November 2026: 10 sent, 0 held back').subject, 'Client by Gershon.AI - All clients - Monthly client reports November 2026 - 10 sent')
eq(G.normalizeClientSubject('Validate the November client reports by Friday').subject, 'Validate the November client reports by Friday')

// src/index.tsx weekly / monthly portfolio reports
eq(G.normalizeClientSubject('🔴 Weekly Report — 64% of target · 12 new leads — Week of Nov 24 — Dec 1, 2026').subject,
  'Client by Gershon.AI - All clients - Weekly report week of Nov 24 — Dec 1, 2026 - ⚠ 64% of target · 12 new leads')
eq(G.normalizeClientSubject('🟢 Monthly Report — 104% of target · 52 leads — November 2026').subject,
  'Client by Gershon.AI - All clients - Monthly report November 2026 - 104% of target · 52 leads')
// src/next-due.ts [07] → footer
const nd = G.normalizeClientSubject('[07] GC Pipeline Next Due Dates — 2026-12-01')
eq(nd.subject, 'Client by Gershon.AI - Gershon Consulting - Pipeline next due dates 2026-12-01')
eq(nd.footer, 'Task #07')
// src/v3.ts review prefix on a standard subject → footer
const rc = G.normalizeClientSubject('[Review copy — validate by Dec 5] Client by Gershon.AI - VALOS - November 2026 results - 12 posts')
eq(rc.subject, 'Client by Gershon.AI - VALOS - November 2026 results - 12 posts')
eq(rc.footer, 'Review copy — validate by Dec 5')
// unknown subjects (login / invite e-mails) untouched
eq(G.normalizeClientSubject('Your login to Gershon client results').subject, 'Your login to Gershon client results')
eq(G.normalizeClientSubject('Your login to Gershon client results').footer, null)

// Resend payload rewrite (what the fetch wrapper sends)
const p = R.standardizeSubject({ from: 'a@b.c', to: ['x@y.z'], subject: '[07] GC Pipeline Next Due Dates — 2026-12-01', html: '<html><body><p>x</p></body></html>' })
eq(p.subject, 'Client by Gershon.AI - Gershon Consulting - Pipeline next due dates 2026-12-01')
eq(p.html.includes('Task #07</div></body>'), true)
const same = { subject: 'Your access to Gershon client results', html: '<p/>' }
eq(R.standardizeSubject(same), same)

// src/v3-reports.ts monthly subjects, end to end through the real model + e-mail HTML
const V = await load('src/v3-reports.ts')
const cm = { no: 233, name: 'VALOS', promote: { posts: 12, engagement: 30, likes: 20, comments: 5, platforms: ['LinkedIn'], prevPosts: 8, followersGrowth: 0, followers: 0, daily: [{ date: '2026-11-03', posts: 5 }, { date: '2026-11-20', posts: 7 }], pct: 224, target: 5 }, network: { accepted: 40, sent: 200, messages: 0, rate: 20, prevAccepted: 30, opportunities: 0, namedOpps: [] }, engage: { newLeads: 3, meetings: 0, activeLeads: 5, meetingsTotal: 0 }, accounts: [], gaps: [] }
const m = V.clientModel(cm, 'November 2026', '2026-11')
const sent = R.standardizeSubject({ subject: '[Review copy] ' + m.subject, html: V.reportHtml(m) })
eq(sent.subject, 'Client by Gershon.AI - VALOS - November 2026 results - 12 posts · 40 new connections · 3 new leads')
eq(sent.html.includes('Review copy</div>'), true)
eq(G.normalizeClientSubject('GC Monthly review — November 2026 — 31% of plan').subject, 'Client by Gershon.AI - All clients - November 2026 monthly review - ⚠ 31% of plan')
eq(G.normalizeClientSubject('Gershon × Straight-in — November 2026: leads 64% of goal · acceptance 18.5% (goal 20%)').subject,
  'Client by Gershon.AI - Straight-in - November 2026 results - leads 64% of goal · acceptance 18.5% (goal 20%)')
eq(G.normalizeClientSubject('GC Data gaps — November 2026 — 7 items before the reports go out').subject, 'Client by Gershon.AI - All clients - November 2026 data gaps - ⚠ 7 items before the reports go out')
eq(G.normalizeClientSubject('GC Data gaps — November 2026 — 0 items before the reports go out').subject, 'Client by Gershon.AI - All clients - November 2026 data gaps - all data in')
// src/users.ts login / invite e-mails (v1.4.49)
eq(G.loginEmailSubject('Aina Rama', false), 'Client by Gershon.AI - Gershon Consulting - Your login is ready - Aina Rama')
eq(G.loginEmailSubject('Aina Rama', true), 'Client by Gershon.AI - Gershon Consulting - Password reset - Aina Rama')
eq(G.inviteEmailSubject('Juliana Ravao'), 'Client by Gershon.AI - Gershon Consulting - Your access to client results - Juliana Ravao')
console.log(`ok: ga subject ${n}/${n}`)
