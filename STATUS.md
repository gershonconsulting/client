# client.gershon.ai — status
Last updated: 2026-12-01

## Current state
- Hono on Cloudflare Pages (project gershoncrm-client), domains client.gershon.ai / client.gershoncrm.com.
- Leads per client = boxes in each client's Streak "– LG" pipeline (COMPANIES + COMPANIES_KV).
- Deploy route: merge to main → GitHub Actions builds and deploys (CI bumps the patch version).

## ✅ Done
- ✅ 2026-12-01: #229 Altavia — Promote now on for the Alexandre account only (registry services ALL + accountPromote ['Alexandre']); dashboard: Alexandre's row shows the Promote numbers (counted in his score), Anne's row shows "Not in plan"; client page account cards show Promote in plan / not in plan.
- ✅ 2026-12-01: Promote counts only posts published through Publish from December 2026 on (Olivier: Valos showed every collected post, not ours). src/v3-data.ts PUBLISH_ONLY_FROM + collectPromotePublished → social /api/report/promote?resource=published (social v4.90.0, same Promote key). Followers unchanged; months before Dec unchanged.
