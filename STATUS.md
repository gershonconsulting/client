# client.gershon.ai — status
Last updated: 2026-12-01

## Current state
- Hono on Cloudflare Pages (project gershoncrm-client), domains client.gershon.ai / client.gershoncrm.com.
- Leads per client = boxes in each client's Streak "– LG" pipeline (COMPANIES + COMPANIES_KV).
- Deploy route: merge to main → GitHub Actions builds and deploys (CI bumps the patch version).

## ✅ Done
- ✅ 2026-12-01: #229 Altavia — Promote now on for the Alexandre account only (registry services ALL + accountPromote ['Alexandre']); dashboard: Alexandre's row shows the Promote numbers (counted in his score), Anne's row shows "Not in plan"; client page account cards show Promote in plan / not in plan.
- ✅ 2026-12-01: Promote counts only posts published through Publish from December 2026 on (Olivier: Valos showed every collected post, not ours). src/v3-data.ts PUBLISH_ONLY_FROM + collectPromotePublished → social /api/report/promote?resource=published (social v4.90.0, same Promote key). Followers unchanged; months before Dec unchanged.
- ✅ 2026-12-01: #250 Amphasys wired — registry key `amphasys` + registry `pipeline` default (Streak "Amphasys AG - LG", gershonconsulting.com org) used when Admin has no company record; stored Straight-in weeks whose line had no company (companyKey null) now match a client by label prefix ("Amphasys AG"), so past weeks count. Promote now adds up both social clients of Amphasys ("Amphasys" + "Amphasys Bioprocessing" showcase, registry socialExtra). #248 Meteor social id fix (70f395c) restored after being overwritten.
- ✅ 2026-11-19: /login page renamed "Client by Gershon.AI" (title + heading) via src/entry.ts (login route is declared before the title middleware); text only. CI bumps the patch version on deploy.
- ✅ 2026-11-19: "Client by Gershon.AI" wordmark + visible footer version on the landing page, v3 titles/sidebar (src/page-title.ts).
- ✅ 2026-11-10: POST /api/machine/leads — read-only lead counts per client (total, week, previous week, last 30 days, months, average per month) for health.gershon.ai's Business tab. Auth = SHA-256 of the client-platform-matrix secret; no new secret.

## ❌ Open
- ❌ Unified design PR (nightly/2026-11-04-client-rebuilt) awaiting merge.
- ❌ DNS CNAME client.gershon.ai + LINKEDIN_CLIENT_SECRET (see HANDOFF.txt).
- ❌ Roles: team vs admin stored but not enforced.

## Known issues
- `tsc --noEmit` reports pre-existing type errors (KVNamespace types, COMPANIES indexing); `vite build` passes.
