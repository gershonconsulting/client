// Gershon.AI email subject standard (Olivier, 2026-12-01; applied to Client 2026-12-02):
//   TOOL by Gershon.AI - CLIENT - What the email is about - Major elements
// Parts joined by " - ", Major elements by " · ". CLIENT = company (never a person),
// "All clients" for multi-client mail, "Gershon Consulting" for Gershon's own operations.
// Problems start Major elements with "⚠ ". No subject prefixes ([07], [Review copy], TEST):
// they go in the email footer. Spec: docs/EMAIL_SUBJECT_STANDARD.md (copy of gershonconsulting/radar).

export const CLIENT_TOOL = 'Client'

const clean = (s: unknown) => String(s ?? '').replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim()

/** TOOL by Gershon.AI - CLIENT - What - el1 · el2 */
export function gaSubject(tool: string, client: string | null | undefined, what: string, elements: string | Array<string | null | undefined | false> = []): string {
  const els = (Array.isArray(elements) ? elements : [elements]).filter((x) => x !== false && x != null).map(clean).filter(Boolean).join(' · ')
  return [`${clean(tool)} by Gershon.AI`, clean(client) || 'Gershon Consulting', clean(what), els].filter(Boolean).join(' - ')
}

export const isGaSubject = (s: string) => / by Gershon\.AI - /.test(String(s || ''))

const escText = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' } as any)[c])

/** Put a small grey footer line (old subject prefix: task number, review note…) just before </body>. */
export function withSubjectFooter(html: string, text: string): string {
  const f = `<div style="margin-top:18px;padding-top:8px;border-top:1px solid #e5e7eb;font-size:11px;color:#6b7280;font-family:Arial,Helvetica,sans-serif;">${escText(text)}</div>`
  return /<\/body>/i.test(html) ? html.replace(/<\/body>/i, `${f}</body>`) : html + f
}

/**
 * Bring a subject built elsewhere (src/index.tsx weekly/monthly report, src/next-due.ts [07],
 * src/v3-reports.ts monthly reports, src/v3.ts "[Review copy …]" prefix) into the standard. Returns the new subject and the
 * footer text the dropped prefix becomes (null when nothing was dropped).
 */
export function normalizeClientSubject(subject: string, html = ''): { subject: string; footer: string | null } {
  let s = clean(subject)
  const notes: string[] = []
  // Leading "[...]" prefixes → footer ("[07]" → "Task #07").
  let m: RegExpMatchArray | null
  while ((m = s.match(/^\[([^\]]*)\]\s*/))) {
    const tag = m[1].trim()
    notes.push(/^\d+$/.test(tag) ? `Task #${tag}` : tag)
    s = s.slice(m[0].length)
  }
  if (/^TEST\b/i.test(s)) { notes.push('TEST'); s = s.replace(/^TEST\b\s*[-—:]?\s*/i, '') }
  const footer = notes.length ? notes.join(' · ') : null
  if (isGaSubject(s)) return { subject: s, footer }

  // src/index.tsx: "🔴 Weekly Report — 64% of target · 12 new leads — Week of Nov 24 — Dec 1, 2026"
  const w = s.match(/^(\S+)?\s*(Weekly|Monthly) Report — (\d+)% of target · (\d+) (new leads|leads) — (.+)$/)
  if (w) {
    const [, emoji, kind, pct, leads, leadWord, label] = w
    const bad = emoji === '🔴' || (emoji !== '🟢' && emoji !== '🟡' && Number(pct) < 75)
    const period = kind === 'Weekly' ? label.replace(/^Week of\s+/i, 'week of ') : label
    return { subject: gaSubject(CLIENT_TOOL, 'All clients', `${kind} report ${period}`, [`${bad ? '⚠ ' : ''}${pct}% of target`, `${leads} ${leadWord}`]), footer }
  }
  // src/next-due.ts: "GC Pipeline Next Due Dates — 2026-12-01"
  const nd = s.match(/^GC Pipeline Next Due Dates — (.+)$/)
  if (nd) return { subject: gaSubject(CLIENT_TOOL, 'Gershon Consulting', `Pipeline next due dates ${nd[1]}`), footer }

  // src/v3-reports.ts (43 KB, built there; rewritten here so that file does not have to be re-uploaded):
  // client results "VALOS — your November 2026 results with Gershon" → elements from the e-mail's
  // "This month: 12 posts · 40 new connections · 3 new leads." line.
  const cr = s.match(/^(.+?) — your (.+?) results with Gershon$/)
  if (cr) {
    const line = String(html || '').match(/This month: ([^<]+?)\. Every action builds on the last\./)
    return { subject: gaSubject(CLIENT_TOOL, cr[1], `${cr[2]} results`, line ? line[1].split(' · ') : []), footer }
  }
  const ir = s.match(/^GC Monthly review — (.+?) — (\d+)% of plan$/)
  if (ir) return { subject: gaSubject(CLIENT_TOOL, 'All clients', `${ir[1]} monthly review`, [`${Number(ir[2]) < 40 ? '⚠ ' : ''}${ir[2]}% of plan`]), footer }
  const si = s.match(/^Gershon × Straight-in — (.+?): (leads [\d.]+% of goal) · (acceptance .+)$/)
  if (si) return { subject: gaSubject(CLIENT_TOOL, 'Straight-in', `${si[1]} results`, [si[2], si[3]]), footer }
  const dg = s.match(/^GC Data gaps — (.+?) — (\d+) items? before the reports go out$/)
  if (dg) return { subject: gaSubject(CLIENT_TOOL, 'All clients', `${dg[1]} data gaps`, [Number(dg[2]) ? `⚠ ${dg[2]} item${dg[2] === '1' ? '' : 's'} before the reports go out` : 'all data in']), footer }

  // src/v3.ts Friday summary (internal: report@, Aina, Olivier): "Client reports November 2026: 6 sent, 4 held back"
  const ds = s.match(/^Client reports (.+?): (\d+) sent, (\d+) held back$/)
  if (ds) return { subject: gaSubject(CLIENT_TOOL, 'All clients', `Monthly client reports ${ds[1]}`, [`${ds[2]} sent`, Number(ds[3]) > 0 && `⚠ ${ds[3]} held back`]), footer }

  // Anything else: left exactly as it was (login / invite e-mails in src/users.ts use loginEmailSubject / inviteEmailSubject below).
  return { subject: clean(subject), footer: null }
}

/** Login / password e-mail (src/users.ts). Users are the Gershon team, so CLIENT = "Gershon Consulting"; the person goes in Major elements. */
export function loginEmailSubject(name: string, hasPassword: boolean): string {
  return gaSubject(CLIENT_TOOL, 'Gershon Consulting', hasPassword ? 'Password reset' : 'Your login is ready', [name])
}

/** Invite e-mail (src/users.ts, POST /api/users/invite). */
export function inviteEmailSubject(name: string): string {
  return gaSubject(CLIENT_TOOL, 'Gershon Consulting', 'Your access to client results', [name])
}
