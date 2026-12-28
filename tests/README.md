# Tests

`npm test` runs all of these, and a failure stops the deploy.

- `matrix-stats.test.mjs` (runs first, as `pretest`): the health matrix reads the month records under the key `getClientMonth` uses. On 2026-12-27 it was still reading an old key version (`v3:cm6` instead of `v3:cm10`), so no client score showed.
- `ga-subject.test.mjs`: e-mail subject standard.
- `auth.test.mjs`: login and session signing.
