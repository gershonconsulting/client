# client.gershon.ai — status
Last updated: 2026-12-31

## Current state
- Hono on Cloudflare Pages (project gershoncrm-client), domains client.gershon.ai / client.gershoncrm.com.
- Leads per client = boxes in each client's Streak "– LG" pipeline (COMPANIES + COMPANIES_KV).
- Deploy route: merge to main → GitHub Actions builds and deploys (CI bumps the patch version).

## ✅ Done
- ✅ 2027-01-01 (Olivier: Campaign's dashboard display is "the norm for ALL dashboard of ALL our platform dashboards and summaries"): raised tiles, numbers that count up, dials next to percentages, bars that grow. Shared file ga-dash.js, copied unchanged from gershonconsulting/campaign docs/dashboard-standard. Display only, no figure changes. ❌ Not yet seen on the live site with real data.
- ✅ 2026-12-31: GET /api/weekly: read-only weekly figures for the board at dash.gershon.ai. Only the board's own signature opens it (public key at gershon-dash.pages.dev/.well-known/dash-jwks.json); no shared key exists. src/dash-auth.ts, src/dash-weekly.ts; tests/dash-weekly.test.mjs.
- ✅ 2026-12-31: December 2026's client reports go out on Monday, January 4, 2027 (validation until 12:00 PM Eastern, sending from 1:00 PM), not Friday, January 1 (Olivier). DELIVERY_DAY_OVERRIDES in src/v3-approval.ts moves the deadline, the send, the pages and the e-mails; every other month keeps its first Friday. client-delivery.yml starts every hour on January 4 because GitHub runs start 4 to 18 hours late; the app sends each report once (KV mark + Resend Idempotency-Key). tests/delivery-day.test.mjs.
- ✅ 2026-12-28 (security, Karen finding 8, part 1): /api/chat/*, /api/reports/weekly/send and /api/reports/monthly/send no longer answer strangers. They need this repository's GitHub Actions identity (no key to store) or REPORT_CRON_KEY. src/machine-auth.ts, called from src/entry.ts; tests/machine-auth.test.mjs.
- ✅ 2026-12-31 (security, Karen finding 8, part 2): the five scheduled /api/v3 routes (monthly run, deliver, summary, approval request, recipients sync) need the same identity. client-delivery, monthly-reports and recipients-sync ask GitHub for a token at each call and fail in red when refused.
- ✅ 2026-12-27: #251 Kiwa Digital and #252 DUKE Analytics added to CLIENT_REGISTRY and both scheduled loops, reported from January 2027 (registry `reportsFrom`; earlier months leave them out of the dashboard, gaps, scores and delivery). tests/registry.test.mjs checks the loops always match the registry.
- ✅ 2026-12-26: #245 PhiTech, #246 Enzymicals AG and #247 Flying Secoya are no longer clients (Olivier). Moved from CLIENT_REGISTRY to RECYCLED_KEYS and out of the first-Friday delivery loop: not shown, no validation row, no report sent. Stored data kept.
- ✅ 2026-12-24 (security, ready to merge): no built-in password and no guessable signing key any more (src/auth-secret.ts). Personal logins only, unless AUTH_PASSWORD_HASH is set in Cloudflare; the old public hash is refused even there. Sessions signed with SESSION_SECRET, else a key derived from ENCRYPTION_KEY, else a random key kept in KV. Tests run before every deploy (tests/auth.test.mjs) and on pull requests.
- ✅ 2026-12-01: #229 Altavia — Promote now on for the Alexandre account only (registry services ALL + accountPromote ['Alexandre']); dashboard: Alexandre's row shows the Promote numbers (counted in his score), Anne's row shows "Not in plan"; client page account cards show Promote in plan / not in plan.
- ✅ 2026-12-01: Promote counts only posts published through Publish from December 2026 on (Olivier: Valos showed every collected post, not ours). src/v3-data.ts PUBLISH_ONLY_FROM + collectPromotePublished → social /api/report/promote?resource=published (social v4.90.0, same Promote key). Followers unchanged; months before Dec unchanged.
- ✅ 2026-12-01: #250 Amphasys wired — registry key `amphasys` + registry `pipeline` default (Streak "Amphasys AG - LG", gershonconsulting.com org) used when Admin has no company record; stored Straight-in weeks whose line had no company (companyKey null) now match a client by label prefix ("Amphasys AG"), so past weeks count. Promote now adds up both social clients of Amphasys ("Amphasys" + "Amphasys Bioprocessing" showcase, registry socialExtra). #248 Meteor social id fix (70f395c) restored after being overwritten.
- ✅ 2026-11-19: /login page renamed "Client by Gershon.AI" (title + heading) via src/entry.ts (login route is declared before the title middleware); text only. CI bumps the patch version on deploy.
- ✅ 2026-11-19: "Client by Gershon.AI" wordmark + visible footer version on the landing page, v3 titles/sidebar (src/page-title.ts).
- ✅ 2026-11-10: POST /api/machine/leads — read-only lead counts per client (total, week, previous week, last 30 days, months, average per month) for health.gershon.ai's Business tab. Auth = SHA-256 of the client-platform-matrix secret; no new secret.

## ❌ Open
- ❌ January 4, 2027, after 1:00 PM Eastern: check that the validated December reports went out. If GitHub has not started the run, start "Client reports — validation & first-Friday delivery" by hand with action = deliver. Then remove the January 4 line from client-delivery.yml.
- ❌ Friday delivery in normal months: GitHub starts the 15:00 UTC run 4 to 18 hours late. A start before 1:00 PM Eastern or after midnight sends nothing. Not changed (Olivier kept it to December).
- ❌ #251 and #252: add the report e-mails in Settings (not in code: this repository is public), and link the Social client, the Streak "… - LG" pipeline and the Linalysis e-mail once they exist. Until then January shows them as data gaps.
- ❌ Before merging the 2026-12-24 security PR: owner uses "First time, or forgot your password?" on /login once and confirms the e-mail arrives (olivier@attia.com). Everybody is signed out once at the deploy.
- ❌ The old shared password stays readable as a hash in git history: change it anywhere it is reused.
- ❌ Unified design PR (nightly/2026-11-04-client-rebuilt) awaiting merge.
- ❌ DNS CNAME client.gershon.ai + LINKEDIN_CLIENT_SECRET (see HANDOFF.txt).
- ❌ Roles: team vs admin stored but not enforced.

## Known issues
- `tsc --noEmit` reports pre-existing type errors (KVNamespace types, COMPANIES indexing); `vite build` passes.
