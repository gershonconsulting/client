import { dashAuthorized, weekFrom } from './dash-auth'
import { leadsWeekly } from './dash-weekly'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/cloudflare-workers'
import { registerV3, shell as v3Shell } from './v3'
import { registerUsers, linkedInConfigured, passwordLogin } from './users'
import { sharedPasswordHash, signingSecret } from './auth-secret'
import { RECYCLED_KEYS } from './v3-data'

type Bindings = {
  COMPANIES_KV: KVNamespace
  STREAK_API_KEY?: string
  ENCRYPTION_KEY: string
  GOOGLE_CLIENT_ID: string
  RESEND_API_KEY?: string
  REPORT_SECRET?: string
  REPORT_FROM_EMAIL?: string
  REPORT_TO_EMAIL?: string
  AUTH_USER?: string
  AUTH_PASSWORD_HASH?: string
  SESSION_SECRET?: string
  SOCIAL_PROMOTE_KEY?: string
  LINALYSIS_REPORT_KEY?: string   // shared secret of linalysis.net/api/client-month (same as the matrix secret)
  LINKEDIN_CLIENT_ID?: string
  LINKEDIN_CLIENT_SECRET?: string
}

const app = new Hono<{ Bindings: Bindings }>()

// Key for social.gershoncrm.com's machine route /api/report/promote (Cloudflare
// secret SOCIAL_PROMOTE_KEY; same value as PROMOTE_API_KEY on the social project).
// Captured per request so the module-level Promote helpers can send it without
// threading c.env through every call.
let _socialPromoteKey = ''
let _linalysisKey = ''
app.use('*', async (c, next) => {
  _socialPromoteKey = c.env.SOCIAL_PROMOTE_KEY || ''
  _linalysisKey = c.env.LINALYSIS_REPORT_KEY || ''
  await next()
})

// Enable CORS for frontend-backend communication
app.use('/api/*', cors())

// Load Streak API key: try KV (encrypted) first, fall back to env var
app.use('*', async (c, next) => {
  try {
    const encryptedKey = await c.env.COMPANIES_KV.get('__streak_api_key__')
    if (encryptedKey && c.env.ENCRYPTION_KEY) {
      streakApiKey = await decryptApiKey(encryptedKey, c.env.ENCRYPTION_KEY)
    } else if (c.env.STREAK_API_KEY) {
      streakApiKey = c.env.STREAK_API_KEY
    }
  } catch (e) {
    // Fall back to env var if decryption fails
    if (c.env.STREAK_API_KEY) {
      streakApiKey = c.env.STREAK_API_KEY
    }
  }
  await next()
})

// Require a valid session for every page and API route except the public ones
app.use('*', async (c, next) => {
  const path = new URL(c.req.url).pathname
  if (isPublicPath(path)) return next()

  const token = readCookie(c.req.header('Cookie'), SESSION_COOKIE)
  const user = token ? await verifySessionToken(c.env, token) : null

  if (!user) {
    if (path.startsWith('/api/')) {
      return c.json({ error: 'Unauthorized' }, 401)
    }
    const next_ = encodeURIComponent(path + (new URL(c.req.url).search || ''))
    return c.redirect(`/login?next=${next_}`, 302)
  }

  c.set('authUser' as never, user as never)
  await next()
})

// Login page
const LI_ERRORS: Record<string, string> = {
  not_registered: 'This LinkedIn account has no access yet. Ask Olivier to add you — he will send you an invite link.',
  cancelled: 'LinkedIn sign-in was cancelled.',
  state: 'The sign-in took too long or was opened in another tab. Please try again.',
  token: 'LinkedIn refused the sign-in. Please try again.',
  userinfo: 'LinkedIn did not return your profile. Please try again.',
  not_configured: 'LinkedIn sign-in is being activated. Use your e-mail and password for now.',
}
app.get('/login', (c) => {
  const next = c.req.query('next') || '/'
  const liErr = c.req.query('li_error')
  const error = c.req.query('error') === '1' ? 'Incorrect email or password.'
    : liErr ? (LI_ERRORS[liErr] || 'Sign-in failed. Please try again.') + (liErr === 'not_registered' && c.req.query('detail') ? ` (LinkedIn account: ${String(c.req.query('detail')).replace(/[<>&"]/g, '')})` : '')
    : undefined
  const invite = (c.req.query('invite') || '').replace(/[^a-zA-Z0-9-]/g, '').slice(0, 64)
  return c.html(renderLoginPage(next, error, invite, linkedInConfigured(c.env), c.req.query('sent') === '1', c.req.query('forgot') === '1'))
})

app.get('/favicon.ico', (c) => c.redirect('/static/clients-icon.svg', 301))

// Login submit — accepts both form posts and JSON
app.post('/api/auth/login', async (c) => {
  let email = ''
  let password = ''
  let next = '/'
  let wantsJson = false

  const contentType = c.req.header('Content-Type') || ''
  if (contentType.includes('application/json')) {
    wantsJson = true
    const body = await c.req.json().catch(() => ({} as any))
    email = String(body.email || '')
    password = String(body.password || '')
    next = String(body.next || '/')
  } else {
    const form = await c.req.parseBody()
    email = String(form.email || '')
    password = String(form.password || '')
    next = String(form.next || '/')
  }

  const logins = allowedLogins(c.env)
  const expectedUser = logins[0]
  const expectedHash = await sharedPasswordHash(c.env) // null = no shared password configured
  const providedHash = await sha256Hex(password)

  const userOk = logins.includes(email.trim().toLowerCase())
  let ok = userOk && !!expectedHash && safeEqual(providedHash, expectedHash)
  let sessionId = expectedUser
  if (!ok) {
    // Personal logins (Olivier, Aina, Juliana…): e-mail + own password — src/users.ts
    const personal = await passwordLogin(c.env.COMPANIES_KV, email, password).catch(() => null)
    if (personal) { ok = true; sessionId = personal }
  }

  if (!ok) {
    if (wantsJson) return c.json({ error: 'Invalid credentials' }, 401)
    return c.redirect(`/login?error=1&next=${encodeURIComponent(next)}`, 302)
  }

  const token = await createSessionToken(c.env, sessionId)
  c.header('Set-Cookie', `${SESSION_COOKIE}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${SESSION_TTL_SECONDS}`)

  // Only allow same-origin redirects
  const safeNext = next.startsWith('/') && !next.startsWith('//') ? next : '/'
  if (wantsJson) return c.json({ ok: true, redirect: safeNext })
  return c.redirect(safeNext, 302)
})

// Logout
app.all('/api/auth/logout', (c) => {
  c.header('Set-Cookie', `${SESSION_COOKIE}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`)
  return c.redirect('/login', 302)
})

// Serve static files
app.use('/static/*', serveStatic({ root: './public' }))

// v3: simplified Dashboard / Client / Reports / Settings + Gershon theme on legacy pages
registerV3(app, {
  callStreakAPI: (e: string) => callStreakAPI(e), socialFetch: (p: string) => socialFetch(p), getCompany: (kv: any, k: string) => getCompany(kv, k), classifyStage: (n: string) => classifyStage(n),
  // LinkedIn profile + company page per client-month, read from Linalysis (only when the key is set)
  get linalysisFetch() {
    if (!_linalysisKey) return undefined
    return async (body: { emails: string[]; start: string; end: string }) => {
      const r = await fetch('https://linalysis.net/api/client-month', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ secret: _linalysisKey, ...body }) })
      return r.ok ? r.json() : null
    }
  },
})

// Streak API configuration
let streakApiKey: string = ''
const STREAK_API_BASE = 'https://www.streak.com/api/v1'
// Promote channel is fed from social.gershoncrm.com (per-client social posts,
// engagement and follower snapshots). No auth — single-user app, public API.
const SOCIAL_API_BASE = 'https://social.gershoncrm.com'

// Since social v4.2 (Sept 23) its public API needs a signed-in session, so this
// app reads through the key-protected, Gershon-workspace-only machine route
//   /api/report/promote?resource=clients|summary|followers
// whose responses are identical to /api/clients?light=1, /api/analytics/summary
// and /api/followers. Callers keep the old paths and go through socialFetch().
function socialFetch(path: string): Promise<Response> {
  const [p, q = ''] = path.split('?')
  const resource = p.endsWith('/api/clients') ? 'clients'
    : p.endsWith('/api/analytics/summary') ? 'summary'
    : p.endsWith('/api/followers') ? 'followers'
    : p.endsWith('/api/promote/published') ? 'published' : ''
  if (!resource || !_socialPromoteKey) return fetch(`${SOCIAL_API_BASE}${path}`)
  const params = new URLSearchParams(q)
  params.delete('light')
  params.set('resource', resource)
  return fetch(`${SOCIAL_API_BASE}/api/report/promote?${params.toString()}`, {
    headers: { Authorization: `Bearer ${_socialPromoteKey}` },
  })
}

// Authorized admin emails
const ADMIN_EMAILS = [
  'oattia@gmail.com',
  'olivier@gershonconsulting.com',
  'aina.andriamangason@gmail.com',
  'winnielauren3@gmail.com',
  'zakaria.omahdi@mabsilico.com',
]

// --- Authentication ---------------------------------------------------------
// Everyone signs in with a personal login (src/users.ts): own password or LinkedIn;
// "First time, or forgot your password?" on /login e-mails the setup link.
// One optional shared login exists only when Cloudflare holds its secret — there is
// no built-in password (src/auth-secret.ts):
//   wrangler pages secret put AUTH_USER
//   wrangler pages secret put AUTH_PASSWORD_HASH   (sha256 hex of the password)
//   wrangler pages secret put SESSION_SECRET       (any long random string)
const DEFAULT_AUTH_USER = 'admin@gershonconsulting'
const SESSION_COOKIE = 'gcrm_session'
const SESSION_TTL_SECONDS = 60 * 60 * 12 // 12 hours

// Paths that must stay reachable without a session (login flow, static assets,
// and the cron-triggered endpoints that external schedulers call).
const PUBLIC_PATH_PREFIXES = [
  '/login',
  '/api/auth/',
  '/static/',
  '/favicon',
  '/api/chat/',
  '/r/', // signed interactive client reports (HMAC link, see v3-story.ts)
  '/approve/', // signed validation links for Aina / Olivier (HMAC, see v3-approval.ts)
]
const PUBLIC_EXACT_PATHS = [
  '/', // landing page when signed out; the handler redirects to the dashboard when signed in
  '/api/reports/weekly/send',
  '/api/reports/monthly/send',
  '/api/v3/monthly/run',
  '/api/v3/monthly/deliver',
  '/api/v3/monthly/deliver/summary',
  '/api/v3/approval/request',
  '/api/v3/recipients/sync', // pushes Settings recipients to Social (no input, counts only)
  '/api/weekly', // weekly board figures; checks the board's signature itself (dash-auth.ts)
  '/api/machine/leads', // read-only lead counts for health.gershon.ai; checks a SHA-256 of the matrix secret
]

function isPublicPath(path: string): boolean {
  if (PUBLIC_EXACT_PATHS.includes(path)) return true
  return PUBLIC_PATH_PREFIXES.some(p => path.startsWith(p))
}

// The configured login is `admin@gershonconsulting` (no TLD). People naturally
// type the .com form, so accept both — they identify the same single account.
function allowedLogins(env: Bindings): string[] {
  const primary = (env.AUTH_USER || DEFAULT_AUTH_USER).trim().toLowerCase()
  const logins = [primary]
  const at = primary.lastIndexOf('@')
  if (at > 0) {
    const local = primary.slice(0, at)
    const domain = primary.slice(at + 1)
    if (!domain.includes('.')) logins.push(`${local}@${domain}.com`)
    else if (domain.endsWith('.com')) logins.push(`${local}@${domain.slice(0, -4)}`)
  }
  return logins
}

async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('')
}

async function hmacHex(secret: string, payload: string): Promise<string> {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload))
  return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, '0')).join('')
}

// Constant-time-ish string comparison
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

async function createSessionToken(env: Bindings, user: string): Promise<string> {
  const expires = Date.now() + SESSION_TTL_SECONDS * 1000
  const payload = `${expires}|${user}`
  const sig = await hmacHex(await signingSecret(env), payload)
  return `${btoa(payload).replace(/=+$/, '')}.${sig}`
}

async function verifySessionToken(env: Bindings, token: string): Promise<string | null> {
  try {
    const [encoded, sig] = token.split('.')
    if (!encoded || !sig) return null
    const payload = atob(encoded)
    const expected = await hmacHex(await signingSecret(env), payload)
    if (!safeEqual(sig, expected)) return null
    const [expires, user] = payload.split('|')
    if (!expires || !(Number(expires) > Date.now())) return null
    return user || null
  } catch {
    return null
  }
}

function readCookie(header: string | undefined, name: string): string | null {
  if (!header) return null
  for (const part of header.split(';')) {
    const [k, ...rest] = part.trim().split('=')
    if (k === name) return rest.join('=')
  }
  return null
}

// Sign in with LinkedIn + Users admin panel (owner only) — src/users.ts
registerUsers(app, {
  createSessionToken: (env: Bindings, user: string) => createSessionToken(env, user),
  sessionUser: async (c: any) => { const t = readCookie(c.req.header('Cookie'), SESSION_COOKIE); return t ? verifySessionToken(c.env, t) : null },
  sessionCookie: SESSION_COOKIE,
  sessionTtl: SESSION_TTL_SECONDS,
  sign: async (env: Bindings, payload: string) => hmacHex(await signingSecret(env), payload),
}, (body: string) => v3Shell({ title: 'Users', active: 'users', h1: 'Users <span class="muted" style="font-size:13px;font-weight:500">who can sign in with LinkedIn</span>', body }))

function renderHomePage(): string {
  const feature = (icon: string, color: string, title: string, body: string) => `
    <div class="bg-white rounded-2xl border border-gray-200 p-6 hover:shadow-lg transition-shadow">
      <div class="w-11 h-11 rounded-xl ${color} flex items-center justify-center mb-4">
        <i class="fas ${icon} text-white"></i>
      </div>
      <h3 class="font-bold text-gray-900 mb-2">${title}</h3>
      <p class="text-sm text-gray-600 leading-relaxed">${body}</p>
    </div>`

  const step = (n: string, title: string, body: string) => `
    <div class="relative">
      <div class="w-10 h-10 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center mb-4">${n}</div>
      <h3 class="font-bold text-gray-900 mb-2">${title}</h3>
      <p class="text-sm text-gray-600 leading-relaxed">${body}</p>
    </div>`

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex, nofollow">
  <title>client.gershonCRM — Client Performance Dashboard</title>
  <meta name="description" content="One live view of every campaign Gershon Consulting runs for a client: social reach, LinkedIn network growth, and meetings booked.">
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
</head>
<body class="bg-white text-gray-900 antialiased">

  <!-- Nav -->
  <header class="sticky top-0 z-30 bg-white/80 backdrop-blur border-b border-gray-100">
    <div class="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
      <div class="flex items-center gap-2.5">
        <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center">
          <i class="fas fa-chart-line text-white text-sm"></i>
        </div>
        <span class="font-bold tracking-tight">client.gershonCRM</span>
      </div>
      <nav class="flex items-center gap-6 text-sm">
        <a href="#how" class="hidden sm:block text-gray-600 hover:text-gray-900">How it works</a>
        <a href="#channels" class="hidden sm:block text-gray-600 hover:text-gray-900">Channels</a>
        <a href="/login" class="bg-gray-900 hover:bg-gray-800 text-white px-4 py-2 rounded-lg font-medium transition-colors">Sign in</a>
      </nav>
    </div>
  </header>

  <!-- Hero -->
  <section class="relative overflow-hidden">
    <div class="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-indigo-50"></div>
    <div class="relative max-w-6xl mx-auto px-6 pt-20 pb-24 text-center">
      <span class="inline-flex items-center gap-2 text-xs font-semibold text-blue-700 bg-blue-100 px-3 py-1.5 rounded-full mb-6">
        <i class="fas fa-lock text-[10px]"></i>Gershon Consulting — client reporting
      </span>
      <h1 class="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.1] max-w-3xl mx-auto">
        Every campaign you run for a client — on one page.
      </h1>
      <p class="mt-6 text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
        Social reach, LinkedIn network growth and meetings booked all live in different tools.
        This dashboard pulls the three together, per client, and answers the only question that
        matters on a review call: is it working?
      </p>
      <div class="mt-9 flex flex-col sm:flex-row gap-3 justify-center">
        <a href="/login" class="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold px-7 py-3.5 rounded-xl shadow-lg transition-all">
          Open your dashboard
        </a>
        <a href="#how" class="bg-white border border-gray-300 hover:border-gray-400 text-gray-700 font-semibold px-7 py-3.5 rounded-xl transition-colors">
          See what's inside →
        </a>
      </div>
      <p class="mt-5 text-xs text-gray-400">Private platform — access is by account only.</p>
    </div>
  </section>

  <!-- Channels -->
  <section id="channels" class="py-20 border-t border-gray-100">
    <div class="max-w-6xl mx-auto px-6">
      <h2 class="text-3xl font-extrabold tracking-tight text-center">Three channels, one scoreboard</h2>
      <p class="mt-4 text-gray-600 text-center max-w-2xl mx-auto">
        Each client campaign runs across three motions. The dashboard scores all three side by side,
        so a channel that has gone quiet is obvious at a glance.
      </p>
      <div class="mt-12 grid md:grid-cols-3 gap-6">
        ${feature('fa-bullhorn', 'bg-orange-500', 'Promote', 'Posts published, impressions, reach and follower growth — the top of the funnel. Measured as posts per day against target.')}
        ${feature('fa-users', 'bg-blue-500', 'Network', 'Connection requests sent and accepted, messages, InMails, page invites and profile visits. Measured as acceptance rate.')}
        ${feature('fa-handshake', 'bg-green-500', 'Engage', 'Leads and meetings landing in the pipeline — the outcome the client actually pays for. Measured against the monthly meetings goal.')}
      </div>
    </div>
  </section>

  <!-- How it works -->
  <section id="how" class="py-20 bg-gray-50 border-y border-gray-100">
    <div class="max-w-6xl mx-auto px-6">
      <h2 class="text-3xl font-extrabold tracking-tight text-center">How it works</h2>
      <div class="mt-12 grid md:grid-cols-3 gap-10">
        ${step('1', 'Connect the sources', 'Each client is configured once with its pipeline and its reporting links. No manual data entry after that.')}
        ${step('2', 'Data refreshes itself', 'The platform reads each source directly and recomputes every metric on load — no stale spreadsheet, no copy-paste.')}
        ${step('3', 'Report and decide', 'Open one client for the full breakdown, or the overview for every client at once. Export or email the weekly and monthly reports.')}
      </div>
    </div>
  </section>

  <!-- Where the data comes from -->
  <section class="py-20">
    <div class="max-w-6xl mx-auto px-6">
      <h2 class="text-3xl font-extrabold tracking-tight text-center">Where the numbers come from</h2>
      <p class="mt-4 text-gray-600 text-center max-w-2xl mx-auto">Every figure traces back to a named source. Nothing is estimated.</p>
      <div class="mt-12 max-w-3xl mx-auto divide-y divide-gray-100 border border-gray-200 rounded-2xl overflow-hidden">
        <div class="flex items-center gap-4 p-5 bg-white">
          <div class="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center shrink-0"><i class="fas fa-bullhorn text-orange-500"></i></div>
          <div><p class="font-semibold">Promote</p><p class="text-sm text-gray-600">Collected from social.gershonCRM.com</p></div>
        </div>
        <div class="flex items-center gap-4 p-5 bg-white">
          <div class="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center shrink-0"><i class="fas fa-users text-blue-500"></i></div>
          <div><p class="font-semibold">Network</p><p class="text-sm text-gray-600">Campaign reports supplied each week, per client</p></div>
        </div>
        <div class="flex items-center gap-4 p-5 bg-white">
          <div class="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center shrink-0"><i class="fas fa-handshake text-green-500"></i></div>
          <div><p class="font-semibold">Engage</p><p class="text-sm text-gray-600">Read live from the Streak CRM pipeline</p></div>
        </div>
      </div>
    </div>
  </section>

  <!-- Also inside -->
  <section class="py-20 bg-gray-50 border-y border-gray-100">
    <div class="max-w-6xl mx-auto px-6">
      <h2 class="text-3xl font-extrabold tracking-tight text-center">Also inside</h2>
      <div class="mt-12 grid md:grid-cols-3 gap-6">
        ${feature('fa-th-large', 'bg-indigo-500', 'Cross-client overview', 'Every client as a scored card — leads against goal, plus the three channel columns. Spot the account that needs attention before the client calls.')}
        ${feature('fa-rocket', 'bg-purple-500', 'Onboarding tracker', 'Where each new client sits in setup, so nothing stalls silently between signature and first campaign.')}
        ${feature('fa-envelope-open-text', 'bg-teal-500', 'Weekly & monthly reports', 'Generated from the same live data and sent by email — the client review writes itself.')}
      </div>
    </div>
  </section>

  <!-- Access -->
  <section class="py-20">
    <div class="max-w-3xl mx-auto px-6 text-center">
      <div class="w-14 h-14 rounded-2xl bg-gray-900 flex items-center justify-center mx-auto mb-6">
        <i class="fas fa-shield-halved text-white text-xl"></i>
      </div>
      <h2 class="text-3xl font-extrabold tracking-tight">Client data, kept in-house</h2>
      <p class="mt-4 text-gray-600 leading-relaxed">
        This platform holds live commercial data for every client on the books. It sits behind a
        sign-in, sessions expire, and it is excluded from search engines. Access is granted per person —
        there is no public sign-up.
      </p>
      <a href="/login" class="inline-block mt-8 bg-gray-900 hover:bg-gray-800 text-white font-semibold px-7 py-3.5 rounded-xl transition-colors">
        Sign in →
      </a>
    </div>
  </section>

  <!-- Footer -->
  <footer class="border-t border-gray-100 py-10">
    <div class="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-gray-500">
      <p>Client performance reporting for Gershon Consulting.</p>
      <div class="flex items-center gap-6">
        <a href="mailto:tools@gershonconsulting.com" class="hover:text-gray-900">tools@gershonconsulting.com</a>
        <a href="/login" class="hover:text-gray-900">Sign in</a>
      </div>
    </div>
    <p class="text-center text-xs text-gray-400 mt-6">Gershon Consulting — Internal Use Only</p>
  </footer>

</body>
</html>`
}

function renderLoginPage(next: string, error?: string, invite = '', liOn = true, sent = false, forgot = false): string {
  const liHref = '/api/auth/linkedin/login?next=' + encodeURIComponent(next === '/' ? '/dashboard' : next) + (invite ? '&invite=' + invite : '')
  // Linalysis design, Gershon.ai red — same tokens as /static/gershon.css
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex, nofollow">
  <title>Sign in — client.gershonCRM</title>
  <link rel="icon" type="image/svg+xml" href="/static/clients-icon.svg">
  <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
  <link rel="stylesheet" href="/static/gershon.css?v=3">
  <style>
    .login-wrap{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:linear-gradient(135deg,#fff5f5,#fafafa 55%)}
    .login{width:100%;max-width:400px}
    .login .card{padding:28px}
    .login input{width:100%;border:1px solid var(--border);border-radius:8px;padding:11px 12px;font:inherit;background:#fff}
    .login input:focus{outline:none;border-color:var(--brand);box-shadow:0 0 0 3px rgba(254,27,4,.12)}
    .login label{display:block;font-size:12px;font-weight:700;margin:0 0 6px}
    .login .btn.primary{width:100%;justify-content:center;padding:12px;font-size:14px;margin-top:6px}
    .login .li-btn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;box-sizing:border-box;background:#0a66c2;color:#fff;font-weight:700;font-size:15px;padding:12px;border-radius:8px;text-decoration:none}
    .login .li-btn:hover{background:#004182}
    .login .li-btn.off{background:#9bb7d4;pointer-events:none}
    .login .or{display:flex;align-items:center;gap:10px;color:var(--text-muted);font-size:12px;margin:18px 0}
    .login .or:before,.login .or:after{content:"";flex:1;height:1px;background:var(--border)}
    .login .inv{background:#eef5fc;border:1px solid #c7dcf2;color:#0a4a8c;border-radius:8px;padding:10px 12px;font-size:13px;margin-bottom:14px}
    .login .err{background:var(--error-light);color:var(--error);border-radius:8px;padding:10px 12px;font-size:13px;margin-bottom:14px}
  </style>
</head>
<body>
  <div class="login-wrap"><div class="login">
    <div style="display:flex;align-items:center;gap:10px;justify-content:center;margin-bottom:22px">
      <img src="/static/clients-icon.svg" alt="" width="42" height="42">
      <div><div style="font-weight:800;font-size:21px;color:var(--brand);letter-spacing:-.02em;line-height:1">Gershon</div><div style="font-size:11px;font-weight:700;color:var(--text-muted);letter-spacing:.08em;text-transform:uppercase">Client results</div></div>
    </div>
    <div class="card">
      ${error ? `<div class="err"><i class="fas fa-circle-exclamation"></i> ${error}</div>` : ''}
      ${invite ? `<div class="inv"><b>You have been invited.</b> Sign in with LinkedIn once on this page to activate your access.</div>` : ''}
      <a class="li-btn${liOn ? '' : ' off'}" href="${liHref}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect width="24" height="24" rx="4" fill="#fff"/><path fill="#0a66c2" d="M6.94 8.5H4.3V19h2.64zM5.62 4.5a1.53 1.53 0 1 0 0 3.06 1.53 1.53 0 0 0 0-3.06zM19.7 13.1c0-2.83-1.5-4.15-3.52-4.15a3.04 3.04 0 0 0-2.75 1.51V8.5h-2.53V19h2.64v-5.2c0-1.37.26-2.7 1.96-2.7 1.67 0 1.7 1.57 1.7 2.79V19h2.5z"/></svg>${liOn ? 'Sign in with LinkedIn' : 'LinkedIn sign-in — being activated'}</a>
      <div class="or">or with e-mail and password</div>
      <form method="POST" action="/api/auth/login">
        <input type="hidden" name="next" value="${next.replace(/"/g, '&quot;')}" />
        <div style="margin-bottom:14px"><label for="email">Email address</label>
          <input id="email" name="email" type="text" inputmode="email" autocapitalize="none" spellcheck="false" autocomplete="username" required autofocus /></div>
        <div style="margin-bottom:16px"><label for="password">Password</label>
          <input id="password" name="password" type="password" autocomplete="current-password" required /></div>
        <button type="submit" class="btn primary">Sign in</button>
      </form>
      ${sent ? `<div class="inv" style="margin:16px 0 0"><b>Check your inbox.</b> If this e-mail has access, a link to choose your password is on its way.</div>` : ''}
      <details style="margin-top:16px;font-size:13px"${forgot ? ' open' : ''}><summary style="cursor:pointer;color:var(--brand);font-weight:700">First time, or forgot your password?</summary>
        <form method="POST" action="/api/auth/password-link" style="margin-top:12px">
          <label for="pwEmail">Your work e-mail</label>
          <input id="pwEmail" name="email" type="email" autocomplete="email" required placeholder="name@gershonconsulting.com" />
          <button type="submit" class="btn" style="width:100%;justify-content:center;margin-top:10px">E-mail me a link to set my password</button>
        </form>
      </details>
    </div>
    <p style="text-align:center;font-size:12px;color:var(--text-muted);margin-top:16px">Gershon Consulting — internal use only</p>
  </div></div>
</body>
</html>`
}

// --- Encryption helpers (AES-GCM via Web Crypto API) ---

async function deriveKey(encryptionKey: string): Promise<CryptoKey> {
  const enc = new TextEncoder()
  const keyMaterial = await crypto.subtle.digest('SHA-256', enc.encode(encryptionKey))
  return crypto.subtle.importKey('raw', keyMaterial, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt'])
}

async function encryptApiKey(key: string, encryptionKey: string): Promise<string> {
  const enc = new TextEncoder()
  const cryptoKey = await deriveKey(encryptionKey)
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, cryptoKey, enc.encode(key))
  const combined = new Uint8Array(iv.length + new Uint8Array(ciphertext).length)
  combined.set(iv)
  combined.set(new Uint8Array(ciphertext), iv.length)
  let binary = ''
  for (let i = 0; i < combined.length; i++) {
    binary += String.fromCharCode(combined[i])
  }
  return btoa(binary)
}

async function decryptApiKey(encrypted: string, encryptionKey: string): Promise<string> {
  const binary = atob(encrypted)
  const combined = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    combined[i] = binary.charCodeAt(i)
  }
  const iv = combined.slice(0, 12)
  const ciphertext = combined.slice(12)
  const cryptoKey = await deriveKey(encryptionKey)
  const decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, cryptoKey, ciphertext)
  return new TextDecoder().decode(decrypted)
}

// --- Google token verification ---

async function verifyGoogleToken(token: string, clientId: string): Promise<{email: string, name: string} | null> {
  try {
    const response = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(token))
    if (!response.ok) return null
    const data = await response.json() as Record<string, string>
    if (data.aud !== clientId) return null
    if (!data.email || data.email_verified !== 'true') return null
    return { email: data.email, name: data.name || data.email }
  } catch {
    return null
  }
}

// Multi-Company Pipeline Configuration
const COMPANIES = {
  'mabsilico': {
    name: 'MabSilico',
    pipelineKey: 'agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgOqI26zZCAw',
    url: 'https://www.streak.com/a/pipelines/agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgOqI26zZCAw',
    networkSheetGid: '910674612',
    sources: {
      promote: '',
      network: 'https://docs.google.com/spreadsheets/d/1NzUlKfHTW6v7i-S59GjtBFlzQwTX2AaeK4gQ4fVSAsw/edit?gid=910674612#gid=910674612',
      engage: 'https://www.streak.com/a/pipelines/agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgOqI26zZCAw'
    },
  },
  'finance-montreal': {
    name: 'Finance Montreal (Steve)',
    pipelineKey: 'agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgI7YkpykCQw',
    url: 'https://www.streak.com/a/pipelines/agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgI7YkpykCQw'
  },
  'apm-music': {
    name: 'APM Music',
    pipelineKey: 'agxzfm1haWxmb29nYWVyRAsSDE9yZ2FuaXphdGlvbiIdYWluYS5hbmRyaWFtYW5nYXNvbkBnbWFpbC5jb20MCxIIV29ya2Zsb3cYgIClnNb8gwsM',
    url: 'https://www.streak.com/a/pipelines/agxzfm1haWxmb29nYWVyRAsSDE9yZ2FuaXphdGlvbiIdYWluYS5hbmRyaWFtYW5nYXNvbkBnbWFpbC5jb20MCxIIV29ya2Zsb3cYgIClnNb8gwsM'
  },
  'ducrocq': {
    name: 'Ducrocq',
    pipelineKey: 'agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgNaSl4OGCww',
    url: 'https://www.streak.com/a/pipelines/agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgNaSl4OGCww'
  },
  'milvue': {
    name: 'Milvue',
    pipelineKey: 'agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgMX-7baZCgw',
    url: 'https://www.streak.com/a/pipelines/agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgMX-7baZCgw'
  },
  'seekyo': {
    name: 'Seekyo Therapeutics',
    pipelineKey: 'agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgLnYo_uUCww',
    url: 'https://www.streak.com/a/pipelines/agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgLnYo_uUCww'
  },
  'altavia': {
    name: 'Altavia (Anne)',
    pipelineKey: 'agxzfm1haWxmb29nYWVyRAsSDE9yZ2FuaXphdGlvbiIdYWluYS5hbmRyaWFtYW5nYXNvbkBnbWFpbC5jb20MCxIIV29ya2Zsb3cYgICFz_elmwgM',
    url: 'https://www.streak.com/a/pipelines/agxzfm1haWxmb29nYWVyRAsSDE9yZ2FuaXphdGlvbiIdYWluYS5hbmRyaWFtYW5nYXNvbkBnbWFpbC5jb20MCxIIV29ya2Zsb3cYgICFz_elmwgM'
  },
  'valos': {
    name: 'Valos',
    pipelineKey: 'agxzfm1haWxmb29nYWVyRAsSDE9yZ2FuaXphdGlvbiIdYWluYS5hbmRyaWFtYW5nYXNvbkBnbWFpbC5jb20MCxIIV29ya2Zsb3cYgICF5ei7lgkM',
    url: 'https://www.streak.com/a/pipelines/agxzfm1haWxmb29nYWVyRAsSDE9yZ2FuaXphdGlvbiIdYWluYS5hbmRyaWFtYW5nYXNvbkBnbWFpbC5jb20MCxIIV29ya2Zsb3cYgICF5ei7lgkM'
  },
  'dab-embedded': {
    name: 'DAB-Embedded',
    pipelineKey: 'agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgKWyqIboCww',
    url: 'https://www.streak.com/a/pipelines/agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgKWyqIboCww'
  },
  'finance-montreal-noza': {
    name: 'Finance Montreal (Noza)',
    pipelineKey: 'agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgKWVvvDkCgw',
    url: 'https://www.streak.com/a/pipelines/agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgKWVvvDkCgw'
  },
  // #229 second LinkedIn account (Olivier, 2026-11-02). Streak pipeline set in Admin or in Settings → Altavia profiles.
  'altavia-alexandre': {
    name: 'Altavia (Alexandre)',
    pipelineKey: '',
    url: ''
  }
}

// Default pipeline for backward compatibility
const PIPELINE_KEY = COMPANIES['mabsilico'].pipelineKey
const PIPELINE_NAME = COMPANIES['mabsilico'].name
const FIT_FIELD = 'Fit'
const INTEREST_FIELD = 'Interest'

// Google Sheets configuration
const GOOGLE_SHEET_ID = '1NzUlKfHTW6v7i-S59GjtBFlzQwTX2AaeK4gQ4fVSAsw'
const GOOGLE_SHEET_BASE_URL = `https://docs.google.com/spreadsheets/d/${GOOGLE_SHEET_ID}/export?format=csv`

// Helper function to make Streak API calls
async function callStreakAPI(endpoint: string) {
  const auth = btoa(`${streakApiKey}:`)
  const response = await fetch(`${STREAK_API_BASE}${endpoint}`, {
    headers: {
      'Authorization': `Basic ${auth}`,
      'Content-Type': 'application/json'
    }
  })
  
  if (!response.ok) {
    throw new Error(`Streak API error: ${response.statusText}`)
  }
  
  return response.json()
}

// ── Email Reports via Resend ──────────────────────────────────────

async function sendEmail(resendApiKey: string, options: { from: string, to: string[], subject: string, html: string }) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${resendApiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: options.from,
      to: options.to,
      subject: options.subject,
      html: options.html
    })
  })
  if (!response.ok) {
    const err = await response.text()
    throw new Error(`Resend API error: ${err}`)
  }
  return response.json()
}

async function collectReportData(kv: any) {
  const companies = await getAllCompanies(kv)
  const results = []

  for (const company of companies) {
    if (company.archived) continue
    if (!company.pipelineKey) continue

    const services = company.services || { promote: true, network: true, engage: true }

    try {
      // ── Engage (Streak) ──────────────────────────────────────────────
      const [pipeline, boxes] = await Promise.all([
        callStreakAPI(`/pipelines/${company.pipelineKey}`),
        callStreakAPI(`/pipelines/${company.pipelineKey}/boxes`)
      ])

      const allBoxes = Array.isArray(boxes) ? boxes : []
      const now = Date.now()
      const oneWeekAgo = now - 7 * 24 * 60 * 60 * 1000
      const oneMonthAgo = now - 30 * 24 * 60 * 60 * 1000

      // creationTimestamp is the correct Streak field (createdTimestamp is always
      // undefined — the old bug that zeroed every "new leads" count).
      const newThisWeek = allBoxes.filter((b: any) => (b.creationTimestamp || 0) > oneWeekAgo).length
      const newThisMonth = allBoxes.filter((b: any) => (b.creationTimestamp || 0) > oneMonthAgo).length

      // Stage list + Fit/Interest field resolution
      const stageMap = pipeline.stageOrder || []
      const stages = Array.isArray(stageMap) ? stageMap.map((key: string) => ({
        key, name: pipeline.stages?.[key]?.name || 'Unknown'
      })) : []
      const fields = Array.isArray(pipeline.fields) ? pipeline.fields : []
      const fitField = fields.find((f: any) => f && f.name === FIT_FIELD)
      const interestField = fields.find((f: any) => f && f.name === INTEREST_FIELD)

      const stageDistribution: Record<string, number> = {}
      const funnel: Record<string, number> = { contacted: 0, connected: 0, meeting: 0, proposal: 0, won: 0, recycled: 0 }
      const fitDist: Record<string, number> = {}
      const interestDist: Record<string, number> = {}

      const dropName = (field: any, box: any) => {
        if (!field || !box.fields || !box.fields[field.key]) return null
        const items = field.dropdownSettings?.items
        const item = Array.isArray(items) ? items.find((i: any) => i && i.key === box.fields[field.key]) : null
        return item ? item.name : null
      }

      allBoxes.forEach((box: any) => {
        const stage = stages.find((s: any) => s.key === box.stageKey)
        const stageName = stage ? stage.name : 'Unknown'
        stageDistribution[stageName] = (stageDistribution[stageName] || 0) + 1
        funnel[classifyStage(stageName)] = (funnel[classifyStage(stageName)] || 0) + 1
        const fit = dropName(fitField, box) || 'Not Set'
        fitDist[fit] = (fitDist[fit] || 0) + 1
        const interest = dropName(interestField, box) || 'Not Set'
        interestDist[interest] = (interestDist[interest] || 0) + 1
      })

      const activeLeads = allBoxes.length - (funnel.recycled || 0)
      const meetingsPlus = (funnel.meeting || 0) + (funnel.proposal || 0) + (funnel.won || 0)
      const contactedBase = allBoxes.length - (funnel.recycled || 0)
      const convToMeeting = contactedBase > 0 ? Math.round((meetingsPlus / contactedBase) * 1000) / 10 : 0
      const highFit = fitDist['High'] || 0
      const highInterest = interestDist['High'] || 0

      // Campaign duration
      const timestamps = allBoxes.map((b: any) => b.creationTimestamp).filter((t: any) => t)
      const campaignStartMs = timestamps.length ? Math.min(...timestamps) : now
      const campaignMonths = Math.max(1, Math.round((now - campaignStartMs) / (30.44 * 24 * 60 * 60 * 1000)))

      // Freshness
      const highFreshness = allBoxes.filter((b: any) => (b.freshness || 0) > 0.5).length
      const medFreshness = allBoxes.filter((b: any) => (b.freshness || 0) >= 0.2 && (b.freshness || 0) <= 0.5).length
      const lowFreshness = allBoxes.filter((b: any) => (b.freshness || 0) < 0.2).length

      // ── Network (Straight-in) ────────────────────────────────────────
      let network: any = null
      if (services.network !== false && company.straightInReportId) {
        const si = await fetchStraightInData(company.straightInReportId).catch(() => null)
        if (si && si.configured) {
          network = {
            configured: true,
            invitations: si.connectionsSent || 0,
            accepted: si.accepted || 0,
            acceptanceRate: Math.round((si.acceptanceRate || 0) * 10) / 10,
            messages: si.messages || 0,
            opportunities: si.opportunityCount || 0,
            followUps: si.followUps || 0,
            profileVisits: si.profileVisits || 0,
            prevInvitations: si.prevConnectionsSent || 0,
            prevAccepted: si.prevAccepted || 0,
            prevAcceptanceRate: Math.round((si.prevAcceptanceRate || 0) * 10) / 10,
            periodLabel: si.periodLabel || '',
          }
        }
      }

      // ── Promote (social.gershoncrm.com) ──────────────────────────────
      let promote: any = null
      if (services.promote !== false) {
        promote = await fetchSocialData(company).catch(() => null)
      }

      results.push({
        key: company.key,
        name: company.name,
        services,
        // Engage
        totalLeads: allBoxes.length,
        activeLeads,
        newThisWeek,
        newThisMonth,
        avgLeadsPerMonth: Math.round((allBoxes.length / campaignMonths) * 10) / 10,
        campaignMonths,
        stageDistribution,
        funnel,
        convToMeeting,
        meetingsPlus,
        highFit,
        highInterest,
        fitDistribution: fitDist,
        interestDistribution: interestDist,
        freshness: { high: highFreshness, medium: medFreshness, low: lowFreshness },
        pipelineUrl: company.url || `https://www.streak.com/a/pipelines/${company.pipelineKey}`,
        // Network + Promote
        network,
        promote,
      })
    } catch (err) {
      results.push({
        key: company.key, name: company.name, services,
        error: (err as Error).message,
        totalLeads: 0, activeLeads: 0, newThisWeek: 0, newThisMonth: 0,
        avgLeadsPerMonth: 0, campaignMonths: 0, stageDistribution: {},
        funnel: { contacted: 0, connected: 0, meeting: 0, proposal: 0, won: 0, recycled: 0 },
        convToMeeting: 0, meetingsPlus: 0, highFit: 0, highInterest: 0,
        fitDistribution: {}, interestDistribution: {},
        freshness: { high: 0, medium: 0, low: 0 }, pipelineUrl: '',
        network: null, promote: null,
      })
    }
  }

  return results
}
// ── Comprehensive three-channel report ────────────────────────────────────────
// One document, one section per client, every number pulled in (no "open this
// link to see the data"). Promote = social.gershoncrm.com, Network = Straight-in,
// Engage = Streak. Used by the in-app Report view and the weekly/monthly emails.

const _fmt = (n: number) => (n == null ? '0' : Number(n).toLocaleString('en-US'))
const _pctColor = (p: number) => p >= 100 ? '#16a34a' : p >= 60 ? '#ca8a04' : '#dc2626'
const _delta = (cur: number, prev: number) => {
  const d = (cur || 0) - (prev || 0)
  if (!prev && !cur) return ''
  const up = d >= 0
  return `<span style="font-size:11px;color:${up ? '#16a34a' : '#dc2626'};font-weight:600;">${up ? '▲' : '▼'} ${_fmt(Math.abs(d))}</span>`
}

function funnelBarHtml(funnel: any) {
  const total = FUNNEL_ORDER.reduce((s, k) => s + (funnel[k] || 0), 0) || 1
  const colors: Record<string, string> = {
    contacted: '#93c5fd', connected: '#60a5fa', meeting: '#6366f1',
    proposal: '#8b5cf6', won: '#22c55e', recycled: '#e2e8f0'
  }
  const segs = FUNNEL_ORDER.filter(k => (funnel[k] || 0) > 0).map(k => {
    const w = Math.max(2, Math.round(((funnel[k] || 0) / total) * 100))
    return `<td style="width:${w}%;background:${colors[k]};height:22px;text-align:center;font-size:10px;color:${k === 'recycled' ? '#64748b' : '#fff'};font-weight:700;" title="${FUNNEL_LABELS[k]}">${funnel[k]}</td>`
  }).join('')
  const legend = FUNNEL_ORDER.filter(k => (funnel[k] || 0) > 0).map(k =>
    `<span style="font-size:10px;color:#64748b;margin-right:10px;"><span style="display:inline-block;width:8px;height:8px;background:${colors[k]};border-radius:2px;margin-right:3px;"></span>${FUNNEL_LABELS[k]}</span>`
  ).join('')
  return `<table style="width:100%;border-collapse:collapse;border-radius:5px;overflow:hidden;"><tr>${segs}</tr></table><div style="margin-top:6px;">${legend}</div>`
}

function metric(label: string, value: string, sub?: string, color?: string) {
  return `<div style="flex:1;min-width:78px;padding:8px 6px;">
    <div style="font-size:19px;font-weight:800;color:${color || '#1e293b'};line-height:1.1;">${value}</div>
    <div style="font-size:10px;color:#64748b;text-transform:uppercase;letter-spacing:.4px;margin-top:2px;">${label}</div>
    ${sub ? `<div style="font-size:10px;color:#94a3b8;margin-top:1px;">${sub}</div>` : ''}
  </div>`
}

function channelHeader(icon: string, name: string, source: string, on: boolean) {
  return `<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 12px;background:${on ? '#f1f5f9' : '#f8fafc'};border-bottom:1px solid #e2e8f0;">
    <div style="font-size:13px;font-weight:700;color:#334155;">${icon} ${name}</div>
    <div style="font-size:9px;color:#94a3b8;text-transform:uppercase;letter-spacing:.5px;">${source}</div>
  </div>`
}

function promotePanel(p: any, period: string) {
  if (!p || !p.configured) {
    return channelHeader('📣', 'Promote', 'social', false) +
      `<div style="padding:14px 12px;font-size:12px;color:#94a3b8;">No social account tracked for this client.</div>`
  }
  const posts = period === 'week' ? p.postsThisWeek : p.posts30
  const eng = period === 'week' ? p.engagement7 : p.engagement30
  const windowLbl = period === 'week' ? 'last 7d' : 'last 30d'
  const foll = period === 'week' ? p.followersGrowth7 : p.followersGrowth30
  const plats = p.platformNames.map((n: string) => n.charAt(0) + n.slice(1).toLowerCase()).join(' + ')
  const top = (p.topPosts && p.topPosts[0]) ? p.topPosts[0] : null
  return channelHeader('📣', 'Promote', 'social', true) +
    `<div style="display:flex;flex-wrap:wrap;padding:6px 6px;">
      ${metric('Posts', _fmt(posts), windowLbl, '#0ea5e9')}
      ${metric('Engagement', _fmt(eng), 'likes+comments+shares', '#0ea5e9')}
      ${metric('Followers', _fmt(p.followersTotal), `${foll >= 0 ? '+' : ''}${_fmt(foll)} ${windowLbl}`, '#0ea5e9')}
      ${metric('Posts/wk', String(p.avgPostsPerWeek), 'avg', '#0ea5e9')}
    </div>
    ${plats ? `<div style="padding:0 12px 6px;font-size:10px;color:#94a3b8;">${plats}</div>` : ''}
    ${top ? `<div style="margin:0 12px 10px;padding:8px 10px;background:#f0f9ff;border-radius:6px;">
        <div style="font-size:9px;color:#0369a1;text-transform:uppercase;letter-spacing:.5px;font-weight:700;">Top post · ${_fmt(top.engagement)} eng</div>
        <div style="font-size:11px;color:#334155;margin-top:3px;">${(top.snippet || '').replace(/</g,'&lt;').slice(0, 120)}${(top.snippet||'').length>120?'…':''}</div>
      </div>` : ''}`
}

function networkPanel(n: any, period: string) {
  if (!n || !n.configured) {
    return channelHeader('🤝', 'Network', 'Straight-in', false) +
      `<div style="padding:14px 12px;font-size:12px;color:#94a3b8;">No Straight-in campaign report connected.</div>`
  }
  const objective = 20
  const pct = objective > 0 ? Math.round((n.acceptanceRate / objective) * 100) : 0
  return channelHeader('🤝', 'Network', 'Straight-in', true) +
    `<div style="display:flex;flex-wrap:wrap;padding:6px 6px;">
      ${metric('Invitations', _fmt(n.invitations), _delta(n.invitations, n.prevInvitations) || 'sent', '#6366f1')}
      ${metric('Accepted', _fmt(n.accepted), _delta(n.accepted, n.prevAccepted) || '', '#6366f1')}
      ${metric('Accept rate', `${n.acceptanceRate}%`, `vs ${objective}% goal`, _pctColor(pct))}
      ${metric('Messages', _fmt(n.messages), '', '#6366f1')}
    </div>
    <div style="display:flex;flex-wrap:wrap;padding:0 6px 6px;">
      ${metric('Opportunities', _fmt(n.opportunities), '', '#8b5cf6')}
      ${metric('Follow-ups', _fmt(n.followUps), '', '#94a3b8')}
      ${metric('Profile visits', _fmt(n.profileVisits), '', '#94a3b8')}
      ${n.periodLabel ? `<div style="flex:1;min-width:120px;padding:8px 6px;"><div style="font-size:10px;color:#94a3b8;">Period</div><div style="font-size:11px;color:#64748b;font-weight:600;">${n.periodLabel}</div></div>` : '<div style="flex:1;min-width:78px;"></div>'}
    </div>`
}

function engagePanel(d: any, period: string) {
  const newLeads = period === 'week' ? d.newThisWeek : d.newThisMonth
  const target = period === 'week' ? 2.5 : 10
  const pct = Math.round((newLeads / target) * 100)
  const windowLbl = period === 'week' ? 'this week' : 'this month'
  return channelHeader('💬', 'Engage', 'Streak CRM', true) +
    `<div style="display:flex;flex-wrap:wrap;padding:6px 6px;">
      ${metric('New leads', _fmt(newLeads), `${windowLbl} · ${pct}% of ${target}`, _pctColor(pct))}
      ${metric('Active', _fmt(d.activeLeads), `${_fmt(d.totalLeads)} total`, '#334155')}
      ${metric('→ Meeting', `${d.convToMeeting}%`, `${_fmt(d.meetingsPlus)} in play`, '#22c55e')}
      ${metric('High fit/int', `${_fmt(d.highFit)}/${_fmt(d.highInterest)}`, '', '#7c3aed')}
    </div>
    <div style="padding:4px 12px 12px;">
      <div style="font-size:9px;color:#94a3b8;text-transform:uppercase;letter-spacing:.5px;margin-bottom:5px;">Pipeline funnel</div>
      ${funnelBarHtml(d.funnel)}
    </div>`
}

function clientSection(d: any, period: string) {
  if (d.error) {
    return `<div style="background:#fff;border:1px solid #fecaca;border-radius:10px;padding:16px;margin-bottom:16px;">
      <div style="font-weight:700;color:#334155;font-size:15px;">${d.name}</div>
      <div style="color:#dc2626;font-size:12px;margin-top:4px;">⚠️ ${d.error}</div>
    </div>`
  }
  const svc = d.services || {}
  const badge = (on: boolean, txt: string) =>
    `<span style="display:inline-block;padding:2px 8px;border-radius:10px;font-size:9px;font-weight:700;letter-spacing:.3px;margin-left:5px;background:${on ? '#eef2ff' : '#f1f5f9'};color:${on ? '#4f46e5' : '#cbd5e1'};">${txt}</span>`
  const panel = (inner: string) => `<td valign="top" style="width:33.33%;background:#fff;border:1px solid #e2e8f0;border-radius:8px;">${inner}</td>`
  const spacer = `<td style="width:10px;"></td>`
  return `<div style="margin-bottom:18px;">
    <div style="display:flex;align-items:center;justify-content:space-between;padding:0 2px 8px;">
      <div>
        <span style="font-size:16px;font-weight:800;color:#1e293b;">${d.name}</span>
        ${badge(svc.promote !== false, 'Promote')}${badge(svc.network !== false, 'Network')}${badge(svc.engage !== false, 'Engage')}
      </div>
      <div style="font-size:11px;color:#94a3b8;">${d.campaignMonths}mo · ${_fmt(d.totalLeads)} leads · ${d.avgLeadsPerMonth}/mo avg</div>
    </div>
    <table style="width:100%;border-collapse:separate;border-spacing:0;"><tr>
      ${panel(promotePanel(d.promote, period))}
      ${spacer}
      ${panel(networkPanel(d.network, period))}
      ${spacer}
      ${panel(engagePanel(d, period))}
    </tr></table>
  </div>`
}

interface ReportOpts { label: string; period: 'week' | 'month'; title?: string; only?: string | null }

function generateComprehensiveReportHtml(data: any[], opts: ReportOpts) {
  const period = opts.period
  const scoped = opts.only ? data.filter(d => d.key === opts.only) : data
  const active = scoped.filter(d => !d.error)

  // Portfolio totals for the period
  const totNewLeads = active.reduce((s, d) => s + (period === 'week' ? d.newThisWeek : d.newThisMonth), 0)
  const totInvites = active.reduce((s, d) => s + (d.network?.invitations || 0), 0)
  const totAccepted = active.reduce((s, d) => s + (d.network?.accepted || 0), 0)
  const acceptRate = totInvites > 0 ? Math.round((totAccepted / totInvites) * 1000) / 10 : 0
  const totPosts = active.reduce((s, d) => s + (d.promote ? (period === 'week' ? d.promote.postsThisWeek : d.promote.posts30) : 0), 0)
  const totEng = active.reduce((s, d) => s + (d.promote ? (period === 'week' ? d.promote.engagement7 : d.promote.engagement30) : 0), 0)
  const totOpps = active.reduce((s, d) => s + (d.network?.opportunities || 0), 0)
  const totMeetings = active.reduce((s, d) => s + (d.meetingsPlus || 0), 0)

  const leadTarget = active.length * (period === 'week' ? 2.5 : 10)
  const overallPct = leadTarget > 0 ? Math.round((totNewLeads / leadTarget) * 100) : 0
  const statusEmoji = overallPct >= 100 ? '🟢' : overallPct >= 60 ? '🟡' : '🔴'

  // Sort: worst performers surface in the needs-attention list; sections ordered by leads
  const sorted = [...scoped].sort((a, b) => (b.totalLeads || 0) - (a.totalLeads || 0))
  const attention = active
    .map(d => ({ d, pct: Math.round(((period === 'week' ? d.newThisWeek : d.newThisMonth) / (period === 'week' ? 2.5 : 10)) * 100) }))
    .filter(x => x.pct < 60)
    .sort((a, b) => a.pct - b.pct)
    .slice(0, 8)

  const title = opts.title || (opts.only ? `${scoped[0]?.name || 'Client'} — Full Report` : 'Client Performance Report')

  const scoreCard = (icon: string, label: string, big: string, sub: string, color: string) =>
    `<td valign="top" style="width:33.33%;padding:14px 12px;background:#fff;border:1px solid #e2e8f0;border-radius:10px;">
      <div style="font-size:10px;color:#94a3b8;text-transform:uppercase;letter-spacing:.6px;">${icon} ${label}</div>
      <div style="font-size:26px;font-weight:800;color:${color};margin-top:4px;line-height:1;">${big}</div>
      <div style="font-size:11px;color:#64748b;margin-top:4px;">${sub}</div>
    </td>`

  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1e293b;">
<div style="max-width:960px;margin:0 auto;padding:20px 16px 40px;">

  <div style="background:linear-gradient(135deg,#4f46e5,#7c3aed);border-radius:14px;padding:26px 28px;color:#fff;">
    <div style="font-size:12px;color:rgba(255,255,255,.75);letter-spacing:2px;text-transform:uppercase;">Gershon.AI · Promote · Network · Engage</div>
    <h1 style="margin:6px 0 2px;font-size:24px;font-weight:800;">${title}</h1>
    <div style="font-size:13px;color:rgba(255,255,255,.85);">${opts.label} · ${statusEmoji} ${overallPct}% of lead target</div>
  </div>

  ${!opts.only ? `<table style="width:100%;border-collapse:separate;border-spacing:10px 14px;margin:2px 0 6px;"><tr>
    ${scoreCard('📣', 'Promote', _fmt(totPosts), `${_fmt(totEng)} engagements`, '#0ea5e9')}
    ${scoreCard('🤝', 'Network', _fmt(totInvites), `${_fmt(totAccepted)} accepted · ${acceptRate}% · ${_fmt(totOpps)} opps`, '#6366f1')}
    ${scoreCard('💬', 'Engage', _fmt(totNewLeads), `new leads · ${_fmt(totMeetings)} in meeting+`, '#22c55e')}
  </tr></table>
  <div style="font-size:11px;color:#94a3b8;padding:0 4px 14px;">${active.length} active clients${period === 'week' ? ' · last 7 days' : ' · last 30 days'}</div>` : ''}

  ${sorted.map(d => clientSection(d, period)).join('')}

  ${!opts.only && attention.length ? `<div style="background:#fff;border:1px solid #fecaca;border-radius:10px;padding:16px 18px;margin-top:6px;">
    <div style="font-size:14px;font-weight:800;color:#b91c1c;margin-bottom:8px;">🔴 Needs attention (${period === 'week' ? 'weekly' : 'monthly'} lead target)</div>
    ${attention.map(x => `<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid #fef2f2;font-size:12px;">
      <span style="color:#334155;font-weight:600;">${x.d.name}</span>
      <span style="color:#dc2626;">${x.pct}% · ${_fmt(period === 'week' ? x.d.newThisWeek : x.d.newThisMonth)} new lead${(period === 'week' ? x.d.newThisWeek : x.d.newThisMonth) === 1 ? '' : 's'}</span>
    </div>`).join('')}
  </div>` : ''}

  <div style="text-align:center;padding:24px 0 0;font-size:11px;color:#94a3b8;">
    <p style="margin:0;">Client by <strong>Gershon.AI</strong> · Promote (social.gershoncrm.com) · Network (Straight-in) · Engage (Streak)</p>
    <p style="margin:4px 0 0;">Generated ${new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}</p>
  </div>

</div></body></html>`
}

// Backwards-compatible wrappers used by the email-send endpoints.
function generateWeeklyReportHtml(data: any[], weekLabel: string) {
  return generateComprehensiveReportHtml(data, { label: weekLabel, period: 'week', title: 'Weekly Performance Report' })
}
function generateMonthlyReportHtml(data: any[], monthLabel: string) {
  return generateComprehensiveReportHtml(data, { label: monthLabel, period: 'month', title: 'Monthly Performance Report' })
}

// Helper function to fetch and parse Network data from Google Sheets
// Parse a Google Sheets URL to extract sheetId and gid
function parseSheetUrl(urlOrGid: string): { sheetId: string, gid: string } {
  // If it looks like a full URL, extract sheet ID and gid
  if (urlOrGid.includes('docs.google.com')) {
    const sheetIdMatch = urlOrGid.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/)
    const gidMatch = urlOrGid.match(/[?&#]gid=(\d+)/)
    const sheetId = sheetIdMatch ? sheetIdMatch[1] : GOOGLE_SHEET_ID
    const gid = gidMatch ? gidMatch[1] : '0'
    return { sheetId, gid }
  }
  // Otherwise treat as a raw GID using default sheet
  return { sheetId: GOOGLE_SHEET_ID, gid: urlOrGid }
}

async function fetchNetworkData(urlOrGid: string) {
  try {
    const { sheetId, gid } = parseSheetUrl(urlOrGid)
    const url = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}`
    const response = await fetch(url)
    
    if (!response.ok) {
      throw new Error(`Google Sheets error: ${response.statusText}`)
    }
    
    const csvText = await response.text()
    const lines = csvText.split('\n').filter(line => line.trim())

    // Parse CSV — auto-detect column layout from header row
    // Format A (9+ cols): W, From, To, Invitations, Messages, Inmails, Follow ups, Acceptance, Opportunities
    // Format B (8 cols):  From, To, Invitations, Messages, Inmails, Follow ups, Acceptance, Opportunities
    const data = []
    if (lines.length < 2) return { totalInvitations: 0, totalAccepted: 0, avgAcceptanceRate: 0, thisWeek: { invitations: 0, acceptance: 0 }, lastWeek: { invitations: 0, acceptance: 0 }, recentWeeks: [], allData: [] }

    const headerCols = lines[0].split(',').map(h => h.trim().toLowerCase())
    const hasWeekCol = headerCols[0] === 'w' || headerCols[0] === 'week'
    const offset = hasWeekCol ? 0 : -1  // shift column indices when W column is missing

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i]
      const cols = line.split(',')

      // Invitations is at index 3 (with W) or 2 (without W)
      const invIdx = 3 + offset
      const msgIdx = 4 + offset
      const accIdx = 7 + offset
      const oppIdx = 8 + offset
      const fromIdx = 1 + offset
      const toIdx = 2 + offset

      if (cols.length >= (hasWeekCol ? 9 : 8) && cols[invIdx] && cols[invIdx].trim()) {
        const invitations = parseInt(cols[invIdx]) || 0
        const messages = parseInt(cols[msgIdx]) || 0
        const acceptance = cols[accIdx] ? cols[accIdx].replace('%', '').trim() : '0'
        const acceptanceRate = parseFloat(acceptance) || 0

        data.push({
          week: hasWeekCol ? cols[0] : String(i),
          from: cols[fromIdx],
          to: cols[toIdx],
          invitations,
          messages,
          acceptance: acceptanceRate,
          opportunities: (oppIdx < cols.length) ? (parseInt(cols[oppIdx]) || 0) : 0
        })
      }
    }
    
    // Calculate metrics
    const totalInvitations = data.reduce((sum, row) => sum + row.invitations, 0)
    
    // Calculate total accepted - the acceptance rate represents messages/invitations ratio
    // So if acceptance is 75%, it means 75 messages were received from 100 invitations
    // We want to calculate actual accepted connections, not messages
    // For simplicity, we'll use the acceptance rate directly as the percentage of accepted invitations
    const totalAccepted = data.reduce((sum, row) => {
      // Cap acceptance at 100% for calculation purposes
      const cappedRate = Math.min(row.acceptance, 100)
      return sum + Math.round(row.invitations * cappedRate / 100)
    }, 0)
    
    // Calculate average acceptance rate, capping individual values at 100%
    const validRates = data.map(row => Math.min(row.acceptance, 100))
    const avgAcceptanceRate = validRates.length > 0 
      ? validRates.reduce((sum, rate) => sum + rate, 0) / validRates.length 
      : 0
    
    // Network objective is 20% acceptance rate
    const networkObjective = 20
    const objectiveAchievement = avgAcceptanceRate > 0 ? (avgAcceptanceRate / networkObjective) * 100 : 0
    
    // Get recent data (last 4 weeks)
    const recentData = data.slice(-4)
    const thisWeekData = data[data.length - 1] || { invitations: 0, acceptance: 0 }
    const lastWeekData = data[data.length - 2] || { invitations: 0, acceptance: 0 }
    
    return {
      totalInvitations,
      totalAccepted,
      avgAcceptanceRate: Math.round(avgAcceptanceRate * 10) / 10, // Round to 1 decimal
      networkObjective,
      objectiveAchievement: Math.round(objectiveAchievement * 10) / 10,
      thisWeek: {
        invitations: thisWeekData.invitations,
        acceptance: Math.min(thisWeekData.acceptance, 100) // Cap at 100%
      },
      lastWeek: {
        invitations: lastWeekData.invitations,
        acceptance: Math.min(lastWeekData.acceptance, 100) // Cap at 100%
      },
      recentWeeks: recentData.map(week => ({
        ...week,
        acceptance: Math.min(week.acceptance, 100) // Cap display at 100%
      })),
      allData: data
    }
  } catch (error) {
    console.error('Error fetching network data:', error)
    return {
      totalInvitations: 0,
      totalAccepted: 0,
      avgAcceptanceRate: 0,
      thisWeek: { invitations: 0, acceptance: 0 },
      lastWeek: { invitations: 0, acceptance: 0 },
      recentWeeks: [],
      allData: []
    }
  }
}

async function fetchStraightInData(reportId: string) {
  try {
    const url = `https://prospecthub.straight-in.com/api/retain/public/campaign-reports/${reportId}`
    const response = await fetch(url)
    if (!response.ok) throw new Error(`Straight-in API error: ${response.statusText}`)
    const data = await response.json() as any
    const totals = data?.snapshot?.totals || {}
    const prevTotals = data?.snapshot?.previousTotals || {}
    const deltas = data?.snapshot?.deltas || {}
    const funnel = data?.snapshot?.funnel || {}
    const opportunities = data?.snapshot?.opportunities || []
    return {
      connectionsSent: totals.connectionsSent || 0,
      accepted: totals.accepted || 0,
      acceptanceRate: totals.acceptanceRate || 0,
      messages: totals.messages || 0,
      opportunityCount: totals.opportunityCount || 0,
      followUps: totals.followUps || 0,
      openProfileInmails: totals.openProfileInmails || 0,
      pageInvites: totals.pageInvites || 0,
      profileVisits: totals.openProfileVisits || 0,
      prevConnectionsSent: prevTotals.connectionsSent || 0,
      prevAccepted: prevTotals.accepted || 0,
      prevMessages: prevTotals.messages || 0,
      prevOpportunityCount: prevTotals.opportunityCount || 0,
      prevAcceptanceRate: prevTotals.acceptanceRate || 0,
      periodStart: data?.periodStart || data?.snapshot?.periodStart || '',
      periodEnd: data?.periodEnd || data?.snapshot?.periodEnd || '',
      periodLabel: data?.snapshot?.periodLabel || '',
      deltas,
      funnel,
      opportunities,
      configured: true
    }
  } catch (error) {
    console.error('Error fetching Straight-in data:', error)
    return null
  }
}

// Map a Straight-in campaign report into the shape the Network view/exec dashboard expect.
// Straight-in reports are period snapshots (current cumulative totals + the previous report's
// totals), so we surface Current-vs-Previous rather than a weekly time series.
function buildNetworkFromStraightIn(si: any) {
  if (!si) return null
  const objective = 20 // Network view acceptance objective (%)
  const rate = Number(si.acceptanceRate) || 0
  const prevRate = Number(si.prevAcceptanceRate) || 0
  const fmtDate = (d: string) => {
    if (!d) return ''
    const dt = new Date(d)
    return isNaN(dt.getTime()) ? '' : dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }
  const curFrom = fmtDate(si.periodStart)
  const curTo = fmtDate(si.periodEnd)
  const curPeriod = si.periodLabel || (curFrom ? (curTo ? curFrom + ' – ' + curTo : curFrom) : 'Current')
  return {
    source: 'straightin',
    totalInvitations: si.connectionsSent || 0,
    totalAccepted: si.accepted || 0,
    avgAcceptanceRate: rate,
    networkObjective: objective,
    objectiveAchievement: Math.round((rate / objective) * 1000) / 10,
    totalMessages: si.messages || 0,
    totalFollowUps: si.followUps || 0,
    totalOpportunities: si.opportunityCount || 0,
    thisWeek: { invitations: si.connectionsSent || 0, acceptance: rate },
    lastWeek: { invitations: si.prevConnectionsSent || 0, acceptance: prevRate },
    thisWeekLabel: 'Current Report',
    lastWeekLabel: 'Previous Report',
    recentWeeks: [
      { week: '1', from: 'Previous', to: 'report', invitations: si.prevConnectionsSent || 0, messages: si.prevMessages || 0, acceptance: prevRate, opportunities: si.prevOpportunityCount || 0 },
      { week: '2', from: curFrom || 'Current', to: curTo || 'report', invitations: si.connectionsSent || 0, messages: si.messages || 0, acceptance: rate, opportunities: si.opportunityCount || 0 }
    ],
    periodLabel: curPeriod,
    allData: [1, 2]
  }
}

// API Routes

// Get pipeline information
app.get('/api/pipeline', async (c) => {
  try {
    const pipeline = await callStreakAPI(`/pipelines/${PIPELINE_KEY}`)
    return c.json(pipeline)
  } catch (error) {
    return c.json({ error: error.message }, 500)
  }
})

// Get all boxes from pipeline
app.get('/api/boxes', async (c) => {
  try {
    const boxes = await callStreakAPI(`/pipelines/${PIPELINE_KEY}/boxes`)
    return c.json(boxes)
  } catch (error) {
    return c.json({ error: error.message }, 500)
  }
})

// Get specific box details
app.get('/api/boxes/:boxKey', async (c) => {
  try {
    const boxKey = c.req.param('boxKey')
    const box = await callStreakAPI(`/boxes/${boxKey}`)
    return c.json(box)
  } catch (error) {
    return c.json({ error: error.message }, 500)
  }
})

// Google Sheets compatible endpoints - return plain text for IMPORTDATA
// Get count by stage
app.get('/api/sheets/stage/:stageName/count', async (c) => {
  try {
    const stageName = c.req.param('stageName')
    const [pipeline, boxes] = await Promise.all([
      callStreakAPI(`/pipelines/${PIPELINE_KEY}`),
      callStreakAPI(`/pipelines/${PIPELINE_KEY}/boxes`)
    ])
    
    const stageMap = pipeline.stageOrder || []
    const stages = Array.isArray(stageMap) ? stageMap.map(key => ({
      key,
      name: pipeline.stages?.[key]?.name || 'Unknown'
    })) : []
    
    const count = Array.isArray(boxes) ? boxes.filter(box => {
      const stage = stages.find(s => s && s.key === box.stageKey)
      return stage && stage.name.toLowerCase() === stageName.toLowerCase()
    }).length : 0
    
    return c.text(count.toString())
  } catch (error) {
    return c.text('ERROR')
  }
})

// Get count by priority
app.get('/api/sheets/priority/:priorityName/count', async (c) => {
  try {
    const priorityName = c.req.param('priorityName')
    const [pipeline, boxes] = await Promise.all([
      callStreakAPI(`/pipelines/${PIPELINE_KEY}`),
      callStreakAPI(`/pipelines/${PIPELINE_KEY}/boxes`)
    ])
    
    const fields = Array.isArray(pipeline.fields) ? pipeline.fields : []
    const priorityField = fields.find(f => f && f.name === 'Priority')
    
    const count = Array.isArray(boxes) ? boxes.filter(box => {
      if (!priorityField || !box.fields || !box.fields[priorityField.key]) {
        return priorityName.toLowerCase() === 'no priority'
      }
      const priorityKey = box.fields[priorityField.key]
      const items = priorityField.dropdownSettings?.items
      const priorityItem = Array.isArray(items) ? items.find(i => i && i.key === priorityKey) : null
      const priority = priorityItem ? priorityItem.name : 'No Priority'
      return priority.toLowerCase().includes(priorityName.toLowerCase())
    }).length : 0
    
    return c.text(count.toString())
  } catch (error) {
    return c.text('ERROR')
  }
})

// Get count by country
app.get('/api/sheets/country/:countryName/count', async (c) => {
  try {
    const countryName = c.req.param('countryName')
    const [pipeline, boxes] = await Promise.all([
      callStreakAPI(`/pipelines/${PIPELINE_KEY}`),
      callStreakAPI(`/pipelines/${PIPELINE_KEY}/boxes`)
    ])
    
    const fields = Array.isArray(pipeline.fields) ? pipeline.fields : []
    const countryField = fields.find(f => f && f.name === 'Country')
    
    const count = Array.isArray(boxes) ? boxes.filter(box => {
      if (!countryField || !box.fields || !box.fields[countryField.key]) {
        return countryName.toLowerCase() === 'unknown'
      }
      const countryKey = box.fields[countryField.key]
      const items = countryField.dropdownSettings?.items
      const countryItem = Array.isArray(items) ? items.find(i => i && i.key === countryKey) : null
      const country = countryItem ? countryItem.name : 'Unknown'
      return country.toLowerCase() === countryName.toLowerCase()
    }).length : 0
    
    return c.text(count.toString())
  } catch (error) {
    return c.text('ERROR')
  }
})

// Get total boxes count
app.get('/api/sheets/total', async (c) => {
  try {
    const boxes = await callStreakAPI(`/pipelines/${PIPELINE_KEY}/boxes`)
    const count = Array.isArray(boxes) ? boxes.length : 0
    return c.text(count.toString())
  } catch (error) {
    return c.text('ERROR')
  }
})

// Get boxes with due dates (relevant stages only)
// Get count by freshness level
app.get('/api/sheets/freshness/:level/count', async (c) => {
  try {
    const level = c.req.param('level').toLowerCase()
    const boxes = await callStreakAPI(`/pipelines/${PIPELINE_KEY}/boxes`)
    
    const count = Array.isArray(boxes) ? boxes.filter(box => {
      const freshness = box.freshness || 0
      if (level === 'high') {
        return freshness > 0.5
      } else if (level === 'medium') {
        return freshness >= 0.2 && freshness <= 0.5
      } else if (level === 'low') {
        return freshness < 0.2
      }
      return false
    }).length : 0
    
    return c.text(count.toString())
  } catch (error) {
    return c.text('ERROR')
  }
})

// Get count by FIT level
app.get('/api/sheets/fit/:fitLevel/count', async (c) => {
  try {
    const fitLevel = c.req.param('fitLevel')
    const [pipeline, boxes] = await Promise.all([
      callStreakAPI(`/pipelines/${PIPELINE_KEY}`),
      callStreakAPI(`/pipelines/${PIPELINE_KEY}/boxes`)
    ])
    
    const fields = Array.isArray(pipeline.fields) ? pipeline.fields : []
    const fitField = fields.find(f => f && f.name === FIT_FIELD)
    
    const count = Array.isArray(boxes) ? boxes.filter(box => {
      if (!fitField || !box.fields || !box.fields[fitField.key]) {
        return fitLevel.toLowerCase() === 'not set'
      }
      const fitKey = box.fields[fitField.key]
      const items = fitField.dropdownSettings?.items
      const fitItem = Array.isArray(items) ? items.find(i => i && i.key === fitKey) : null
      const fit = fitItem ? fitItem.name : 'Not Set'
      return fit.toLowerCase() === fitLevel.toLowerCase()
    }).length : 0
    
    return c.text(count.toString())
  } catch (error) {
    return c.text('ERROR')
  }
})

// Get count by INTEREST level
app.get('/api/sheets/interest/:interestLevel/count', async (c) => {
  try {
    const interestLevel = c.req.param('interestLevel')
    const [pipeline, boxes] = await Promise.all([
      callStreakAPI(`/pipelines/${PIPELINE_KEY}`),
      callStreakAPI(`/pipelines/${PIPELINE_KEY}/boxes`)
    ])
    
    const fields = Array.isArray(pipeline.fields) ? pipeline.fields : []
    const interestField = fields.find(f => f && f.name === INTEREST_FIELD)
    
    const count = Array.isArray(boxes) ? boxes.filter(box => {
      if (!interestField || !box.fields || !box.fields[interestField.key]) {
        return interestLevel.toLowerCase() === 'not set'
      }
      const interestKey = box.fields[interestField.key]
      const items = interestField.dropdownSettings?.items
      const interestItem = Array.isArray(items) ? items.find(i => i && i.key === interestKey) : null
      const interest = interestItem ? interestItem.name : 'Not Set'
      return interest.toLowerCase() === interestLevel.toLowerCase()
    }).length : 0
    
    return c.text(count.toString())
  } catch (error) {
    return c.text('ERROR')
  }
})

// Helper: look up a single company by key — checks hardcoded first, then KV
// Auto-extract pipeline key from Streak URL, or fix if user pasted a strk_ API key
function resolvePipelineKey(pipelineKey: string, engageUrl?: string): string {
  // If pipelineKey looks like a Streak API key (strk_...) instead of a pipeline key,
  // try to extract the real pipeline key from the engage URL
  if (pipelineKey && pipelineKey.startsWith('strk_') && engageUrl) {
    const match = engageUrl.match(/\/pipelines\/([a-zA-Z0-9_-]{20,})/)
    if (match) return match[1]
  }
  // If pipelineKey is a full URL, extract the key part
  if (pipelineKey && pipelineKey.includes('/pipelines/')) {
    const match = pipelineKey.match(/\/pipelines\/([a-zA-Z0-9_-]{20,})/)
    if (match) return match[1]
  }
  return pipelineKey
}

async function getCompany(kv: KVNamespace, key: string): Promise<any | null> {
  // Hardcoded companies have priority (they may be overridden via KV)
  const kvRaw = await kv.get(`company:${key}`)
  if (kvRaw) return JSON.parse(kvRaw)
  if (COMPANIES[key]) {
    const c = COMPANIES[key]
    return { key, name: c.name, pipelineKey: c.pipelineKey, url: c.url || '', networkSheetGid: c.networkSheetGid || '', sources: c.sources || {} }
  }
  return null
}

// Helper: load all companies (hardcoded defaults + KV overrides)
async function getAllCompanies(kv: KVNamespace, includeArchived = false) {
  const merged: Record<string, any> = {}

  // Start with hardcoded defaults
  for (const key of Object.keys(COMPANIES)) {
    const c = COMPANIES[key]
    merged[key] = { key, name: c.name, pipelineKey: c.pipelineKey, url: c.url || '', networkSheetGid: c.networkSheetGid || '', sources: c.sources || {}, archived: false }
  }

  // Overlay with KV entries (new companies or overrides, including archived flag)
  const kvList = await kv.list({ prefix: 'company:' })
  for (const item of kvList.keys) {
    const raw = await kv.get(item.name)
    if (raw) {
      const company = JSON.parse(raw)
      merged[company.key] = company
    }
  }

  // Companies we no longer work with (v3-data RECYCLED_KEYS) count as archived, whatever their stored record says.
  const all = Object.values(merged).map((c: any) => RECYCLED_KEYS.includes(c.key) ? { ...c, archived: true } : c)
  return includeArchived ? all : all.filter((c: any) => !c.archived)
}

app.get('/api/companies', async (c) => {
  const includeArchived = c.req.query('includeArchived') === 'true'
  const companiesList = await getAllCompanies(c.env.COMPANIES_KV, includeArchived)
  return c.json({ companies: companiesList, count: companiesList.length })
})

/** Leads per active client (Streak boxes by creation date), for `start` <= t < `end`. */
async function leadCounts(env: Bindings, start: number, end: number): Promise<any[]> {
  const day = 86400000
  const companies = await getAllCompanies(env.COMPANIES_KV, false)
  return Promise.all(companies.map(async (co: any) => {
    try {
      const boxes = await callStreakAPI(`/pipelines/${co.pipelineKey}/boxes`)
      const ts = (Array.isArray(boxes) ? boxes : []).map((x: any) => Number(x.creationTimestamp) || 0).filter(Boolean)
      const first = ts.length ? Math.min(...ts) : null
      const months = first ? Math.max(1, Math.round((end - first) / (30.44 * day) * 10) / 10) : 0
      return {
        key: co.key, name: co.name, total: ts.length,
        week: ts.filter(t => t >= start && t < end).length,
        prev_week: ts.filter(t => t >= start - 7 * day && t < start).length,
        last30: ts.filter(t => t >= end - 30 * day && t < end).length,
        months, avg_per_month: months ? Math.round(ts.length / months * 10) / 10 : 0,
        first_lead: first ? new Date(first).toISOString().slice(0, 10) : null,
      }
    } catch (e: any) { return { key: co.key, name: co.name, error: String(e?.message || e) } }
  }))
}

// Read-only lead counts per client for health.gershon.ai (Business tab).
// POST {secret, weekStart?, weekEnd?} (dates YYYY-MM-DD). Auth: SHA-256 of the
// client-platform-matrix secret, so no new secret is needed and none is stored here.
const MACHINE_SECRET_SHA = 'a0bd24f14ca4d279b49b83bd43efad23545ba720156bdbb33c043392e9d33982'
app.post('/api/machine/leads', async (c) => {
  let b: any = {}
  try { b = await c.req.json() } catch {}
  if (typeof b.secret !== 'string' || (await sha256Hex(b.secret)) !== MACHINE_SECRET_SHA) return c.json({ ok: false, error: 'unauthorized' }, 401)
  const day = 86400000
  const end = /^\d{4}-\d{2}-\d{2}$/.test(b.weekEnd || '') ? Date.parse(b.weekEnd + 'T00:00:00Z') : Date.now()
  const start = /^\d{4}-\d{2}-\d{2}$/.test(b.weekStart || '') ? Date.parse(b.weekStart + 'T00:00:00Z') : end - 7 * day
  const rows = await leadCounts(c.env, start, end)
  return c.json({ ok: true, start: new Date(start).toISOString().slice(0, 10), end: new Date(end).toISOString().slice(0, 10), generated_at: new Date().toISOString(), companies: rows })
})

// This week's figures for the weekly board. Read-only; only the board's signature opens it (dash-auth.ts).
app.get('/api/weekly', async (c) => {
  if (!(await dashAuthorized(c.req.header('Authorization'), 'client'))) return c.json({ error: 'Unauthorized' }, 401)
  const w = weekFrom(c.req.url)
  if (!w) return c.json({ error: 'start and end must be a Monday-to-Sunday week' }, 400)
  const ms = (d: string) => Date.parse(d + 'T00:00:00Z')
  const rows = await leadCounts(c.env, ms(w.start), ms(w.after))
  return c.json(leadsWeekly(rows), 200, { 'Cache-Control': 'no-store' })
})

app.post('/api/companies', async (c) => {
  try {
    const body = await c.req.json()
    const { name, pipelineKey, networkUrl, promoteUrl, engageUrl, notionUrl, networkGid, key: providedKey, googleChatUrl, googleChatWebhookUrl, straightInReportId, messages, services } = body

    if (!name) {
      return c.json({ error: 'name is required' }, 400)
    }

    // Use provided key or auto-generate from name
    const key = providedKey || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

    // Auto-fix pipeline key if user pasted a strk_ API key or full URL
    const resolvedPipelineKey = pipelineKey ? resolvePipelineKey(pipelineKey, engageUrl) : ''

    const company: any = {
      key,
      name,
      pipelineKey: resolvedPipelineKey,
      url: engageUrl || (resolvedPipelineKey ? `https://www.streak.com/a/pipelines/${resolvedPipelineKey}` : ''),
      sources: {
        promote: promoteUrl || '',
        network: networkUrl || '',
        engage: engageUrl || (resolvedPipelineKey ? `https://www.streak.com/a/pipelines/${resolvedPipelineKey}` : ''),
        notion: notionUrl || ''
      },
    }
    if (networkGid) company.networkSheetGid = networkGid
    if (googleChatUrl) company.googleChatUrl = googleChatUrl
    if (googleChatWebhookUrl) company.googleChatWebhookUrl = googleChatWebhookUrl
    if (messages && messages.length > 0) company.messages = messages
    if (straightInReportId) company.straightInReportId = straightInReportId
    company.services = services || { promote: true, network: true, engage: true }

    await c.env.COMPANIES_KV.put(`company:${key}`, JSON.stringify(company))
    return c.json({ success: true, company })
  } catch (err) {
    return c.json({ error: 'Failed to save company' }, 500)
  }
})

// --- Google Chat Scheduled Messages ---
// Resolve dynamic variables like [leads:Lead], [leads:Contacted] in message text
async function resolveMessageVariables(text: string, pipelineKey: string): Promise<string> {
  // Find all [leads:StageName] patterns
  const pattern = /\[leads:([^\]]+)\]/gi
  const matches = [...text.matchAll(pattern)]
  if (matches.length === 0) return text

  // Fetch pipeline and boxes once
  const [pipeline, boxes] = await Promise.all([
    callStreakAPI(`/pipelines/${pipelineKey}`),
    callStreakAPI(`/pipelines/${pipelineKey}/boxes`)
  ])

  // Build stage name map
  const stageOrder = pipeline.stageOrder || []
  const stages: Record<string, string> = {}
  for (const key of stageOrder) {
    stages[key] = pipeline.stages?.[key]?.name || 'Unknown'
  }

  // Replace each variable with the count
  let resolved = text
  for (const match of matches) {
    const stageName = match[1]
    const count = Array.isArray(boxes)
      ? boxes.filter((box: any) => {
          const boxStage = stages[box.stageKey] || ''
          return boxStage.toLowerCase() === stageName.toLowerCase()
        }).length
      : 0
    resolved = resolved.replace(match[0], count.toString())
  }
  return resolved
}

// Get current day of week in EST
function getCurrentDayEST(): string {
  const now = new Date()
  // Convert to EST (UTC-5)
  const estOffset = -5 * 60
  const utcMinutes = now.getUTCHours() * 60 + now.getUTCMinutes()
  const estMinutes = utcMinutes + estOffset
  const estDate = new Date(now)
  estDate.setUTCMinutes(estDate.getUTCMinutes() + estOffset)
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
  return days[estDate.getUTCDay()]
}

// Send all scheduled messages that match the current day (called by external cron)
app.get('/api/chat/send-messages', async (c) => {
  try {
    const results: any[] = []
    const companies = await getAllCompanies(c.env.COMPANIES_KV)
    const today = getCurrentDayEST()

    for (const company of companies) {
      if (!company.googleChatWebhookUrl || !company.messages || !company.pipelineKey) continue

      // Filter messages scheduled for today that are enabled
      const todayMessages = company.messages.filter((msg: any) =>
        msg.enabled && msg.dayOfWeek === today
      )

      for (const msg of todayMessages) {
        try {
          const resolvedText = await resolveMessageVariables(msg.text, company.pipelineKey)

          const webhookRes = await fetch(company.googleChatWebhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=UTF-8' },
            body: JSON.stringify({ text: resolvedText })
          })

          results.push({
            company: company.name,
            messageId: msg.id,
            sent: webhookRes.ok,
            status: webhookRes.status,
            resolvedText
          })
        } catch (msgErr: any) {
          results.push({
            company: company.name,
            messageId: msg.id,
            error: msgErr.message,
            sent: false
          })
        }
      }
    }

    return c.json({ success: true, day: today, results, timestamp: new Date().toISOString() })
  } catch (err: any) {
    return c.json({ error: err.message }, 500)
  }
})

// Legacy endpoint: send the default lead reminder to all companies
app.get('/api/chat/weekly-reminder', async (c) => {
  try {
    const results: any[] = []
    const companies = await getAllCompanies(c.env.COMPANIES_KV)

    for (const company of companies) {
      if (!company.googleChatWebhookUrl || !company.pipelineKey) continue

      try {
        const [pipeline, boxes] = await Promise.all([
          callStreakAPI(`/pipelines/${company.pipelineKey}`),
          callStreakAPI(`/pipelines/${company.pipelineKey}/boxes`)
        ])

        const stageOrder = pipeline.stageOrder || []
        const stages: Record<string, string> = {}
        for (const key of stageOrder) {
          stages[key] = pipeline.stages?.[key]?.name || 'Unknown'
        }

        const leadCount = Array.isArray(boxes)
          ? boxes.filter((box: any) => {
              const stageName = stages[box.stageKey] || ''
              return stageName.toLowerCase() === 'lead'
            }).length
          : 0

        const message = `As a reminder, you still have ${leadCount} leads in your Streak that are still at the stage of LEAD, they should be CONTACTED or better. Also, a FIT would be important to share for future campaigns. Thanks.`

        const webhookRes = await fetch(company.googleChatWebhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json; charset=UTF-8' },
          body: JSON.stringify({ text: message })
        })

        results.push({ company: company.name, leadCount, sent: webhookRes.ok, status: webhookRes.status })
      } catch (companyErr: any) {
        results.push({ company: company.name, error: companyErr.message, sent: false })
      }
    }

    return c.json({ success: true, results, timestamp: new Date().toISOString() })
  } catch (err: any) {
    return c.json({ error: err.message }, 500)
  }
})

// Send messages for a specific company (for testing)
app.get('/api/chat/send-messages/:companyKey', async (c) => {
  try {
    const companyKey = c.req.param('companyKey').toLowerCase()
    const company = await getCompany(c.env.COMPANIES_KV, companyKey)

    if (!company) {
      return c.json({ error: 'Company not found' }, 404)
    }
    if (!company.googleChatWebhookUrl) {
      return c.json({ error: `No Google Chat webhook configured for ${company.name}` }, 400)
    }
    if (!company.pipelineKey) {
      return c.json({ error: `No pipeline key configured for ${company.name}` }, 400)
    }
    if (!company.messages || company.messages.length === 0) {
      return c.json({ error: `No messages configured for ${company.name}` }, 400)
    }

    const results: any[] = []
    for (const msg of company.messages) {
      if (!msg.enabled) continue
      try {
        const resolvedText = await resolveMessageVariables(msg.text, company.pipelineKey)
        const webhookRes = await fetch(company.googleChatWebhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json; charset=UTF-8' },
          body: JSON.stringify({ text: resolvedText })
        })
        results.push({ messageId: msg.id, dayOfWeek: msg.dayOfWeek, time: msg.time, sent: webhookRes.ok, resolvedText })
      } catch (msgErr: any) {
        results.push({ messageId: msg.id, error: msgErr.message, sent: false })
      }
    }

    return c.json({
      success: true,
      company: company.name,
      results,
      timestamp: new Date().toISOString()
    })
  } catch (err: any) {
    return c.json({ error: err.message }, 500)
  }
})

app.delete('/api/companies/:key', async (c) => {
  try {
    const key = c.req.param('key')
    // Only allow deleting KV-stored companies (not hardcoded defaults)
    await c.env.COMPANIES_KV.delete(`company:${key}`)
    return c.json({ success: true })
  } catch (err) {
    return c.json({ error: 'Failed to delete company' }, 500)
  }
})

app.put('/api/companies/:key', async (c) => {
  try {
    const key = c.req.param('key')
    const body = await c.req.json()
    const { name, pipelineKey, networkUrl, promoteUrl, engageUrl, networkGid, googleChatUrl, googleChatWebhookUrl, straightInReportId, messages, services } = body

    // Load existing company (include archived so we can restore)
    const all = await getAllCompanies(c.env.COMPANIES_KV, true)
    const existing = all.find((co: any) => co.key === key)
    if (!existing) {
      return c.json({ error: 'Company not found' }, 404)
    }

    const { archived } = body
    // Auto-fix pipeline key if user pasted a strk_ API key or full URL
    const resolvedPK = pipelineKey ? resolvePipelineKey(pipelineKey, engageUrl || existing.url) : existing.pipelineKey
    const updated: any = {
      ...existing,
      key,
      name: name || existing.name,
      pipelineKey: resolvedPK,
      sources: {
        promote: promoteUrl !== undefined ? promoteUrl : (existing.sources?.promote || ''),
        network: networkUrl !== undefined ? networkUrl : (existing.sources?.network || ''),
        engage: engageUrl !== undefined ? engageUrl : (existing.sources?.engage || existing.url || ''),
      }
    }
    if (networkGid !== undefined) {
      if (networkGid) updated.networkSheetGid = networkGid
      else delete updated.networkSheetGid
    }
    if (engageUrl) updated.url = engageUrl
    if (archived !== undefined) updated.archived = archived
    if (googleChatUrl !== undefined) updated.googleChatUrl = googleChatUrl
    if (googleChatWebhookUrl !== undefined) updated.googleChatWebhookUrl = googleChatWebhookUrl
    if (messages !== undefined) updated.messages = messages
    if (straightInReportId !== undefined) {
      if (straightInReportId) updated.straightInReportId = straightInReportId
      else delete updated.straightInReportId
    }
    if (services !== undefined) updated.services = services

    await c.env.COMPANIES_KV.put(`company:${key}`, JSON.stringify(updated))
    return c.json({ success: true, company: updated })
  } catch (err) {
    return c.json({ error: 'Failed to update company' }, 500)
  }
})

// Get total leads for a specific company (case-insensitive)
app.get('/api/sheets/:companyName/total', async (c) => {
  try {
    const companyName = c.req.param('companyName').toLowerCase()
    const company = await getCompany(c.env.COMPANIES_KV, companyName)
    
    if (!company) {
      return c.text('COMPANY_NOT_FOUND')
    }
    
    const boxes = await callStreakAPI(`/pipelines/${company.pipelineKey}/boxes`)
    const count = Array.isArray(boxes) ? boxes.length : 0
    
    return c.text(count.toString())
  } catch (error) {
    return c.text('ERROR')
  }
})

// Get leads created in a specific month for a company (format: YYYY-MM)
app.get('/api/sheets/:companyName/month/:yearMonth/count', async (c) => {
  try {
    const companyName = c.req.param('companyName').toLowerCase()
    const yearMonth = c.req.param('yearMonth') // Format: YYYY-MM
    const company = await getCompany(c.env.COMPANIES_KV, companyName)
    
    if (!company) {
      return c.text('COMPANY_NOT_FOUND')
    }
    
    const boxes = await callStreakAPI(`/pipelines/${company.pipelineKey}/boxes`)
    const [year, month] = yearMonth.split('-').map(Number)
    
    const count = Array.isArray(boxes) ? boxes.filter(box => {
      const createdDate = new Date(box.creationTimestamp)
      return createdDate.getFullYear() === year && (createdDate.getMonth() + 1) === month
    }).length : 0
    
    return c.text(count.toString())
  } catch (error) {
    return c.text('ERROR')
  }
})

// Get leads count for the past week for a company
app.get('/api/sheets/:companyName/week/count', async (c) => {
  try {
    const companyName = c.req.param('companyName').toLowerCase()
    const company = await getCompany(c.env.COMPANIES_KV, companyName)
    
    if (!company) {
      return c.text('ERROR')
    }
    
    const boxes = await callStreakAPI(`/pipelines/${company.pipelineKey}/boxes`)
    
    if (!Array.isArray(boxes)) {
      return c.text('0')
    }
    
    // Calculate timestamp for 7 days ago
    const now = Date.now()
    const oneWeekAgo = now - (7 * 24 * 60 * 60 * 1000)
    
    // Count boxes created in the past 7 days
    const weekCount = boxes.filter(box => {
      const creationTime = box.creationTimestamp || 0
      return creationTime >= oneWeekAgo
    }).length
    
    return c.text(weekCount.toString())
  } catch (error) {
    return c.text('ERROR')
  }
})

// Get campaign duration in months for a company
app.get('/api/sheets/:companyName/duration/total', async (c) => {
  try {
    const companyName = c.req.param('companyName').toLowerCase()
    const company = await getCompany(c.env.COMPANIES_KV, companyName)
    
    if (!company) {
      return c.text('0')
    }
    
    const boxes = await callStreakAPI(`/pipelines/${company.pipelineKey}/boxes`)
    
    if (!Array.isArray(boxes) || boxes.length === 0) {
      return c.text('0')
    }
    
    // Find the earliest creation timestamp
    const timestamps = boxes.map(box => box.creationTimestamp).filter(t => t)
    
    if (timestamps.length === 0) {
      return c.text('0')
    }
    
    const earliestTimestamp = Math.min(...timestamps)
    const firstLeadDate = new Date(earliestTimestamp)
    const now = new Date()
    
    // Calculate months between first lead and now
    const yearsDiff = now.getFullYear() - firstLeadDate.getFullYear()
    const monthsDiff = now.getMonth() - firstLeadDate.getMonth()
    const campaignDurationMonths = (yearsDiff * 12) + monthsDiff + 1 // +1 to include current month
    
    return c.text(campaignDurationMonths.toString())
  } catch (error) {
    return c.text('0')
  }
})

// Get monthly lead statistics for a company (last 12 months)
app.get('/api/sheets/:companyName/monthly-stats', async (c) => {
  try {
    const companyName = c.req.param('companyName').toLowerCase()
    const company = await getCompany(c.env.COMPANIES_KV, companyName)
    
    if (!company) {
      return c.json({ error: 'Company not found' }, 404)
    }
    
    const boxes = await callStreakAPI(`/pipelines/${company.pipelineKey}/boxes`)
    const companyBoxes = Array.isArray(boxes) ? boxes : []
    
    // Calculate monthly stats for last 12 months
    const now = new Date()
    const monthlyStats = []
    
    for (let i = 11; i >= 0; i--) {
      const targetDate = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const year = targetDate.getFullYear()
      const month = targetDate.getMonth() + 1
      
      const count = companyBoxes.filter(box => {
        const createdDate = new Date(box.creationTimestamp)
        return createdDate.getFullYear() === year && (createdDate.getMonth() + 1) === month
      }).length
      
      const percentage = ((count / 10) * 100).toFixed(1)
      
      monthlyStats.push({
        month: `${year}-${String(month).padStart(2, '0')}`,
        count: count,
        objective: 10,
        percentage: parseFloat(percentage)
      })
    }
    
    // Calculate average
    const totalLeads = monthlyStats.reduce((sum, stat) => sum + stat.count, 0)
    const average = (totalLeads / 12).toFixed(1)
    const averagePercentage = ((parseFloat(average) / 10) * 100).toFixed(1)
    
    return c.json({
      company: company.name,
      companyKey: companyName,
      objective: 10,
      monthlyStats: monthlyStats,
      summary: {
        totalLeads: totalLeads,
        average: parseFloat(average),
        averagePercentage: parseFloat(averagePercentage)
      }
    })
  } catch (error) {
    return c.json({ error: error.message }, 500)
  }
})

// Get analytics summary
app.get('/api/analytics', async (c) => {
  try {
    // Get company from query parameter or default to MabSilico
    const companyKey = c.req.query('company') || 'mabsilico'
    const company = await getCompany(c.env.COMPANIES_KV, companyKey)
    
    if (!company) {
      return c.json({ error: 'Invalid company key' }, 400)
    }
    
    const pipelineKey = company.pipelineKey
    if (!pipelineKey) {
      return c.json({ error: `No Streak pipeline key configured for "${company.name}". Please set it in the Admin Panel.` }, 400)
    }
    const [pipeline, boxes] = await Promise.all([
      callStreakAPI(`/pipelines/${pipelineKey}`),
      callStreakAPI(`/pipelines/${pipelineKey}/boxes`)
    ])
    
    // Calculate analytics
    const totalBoxes = Array.isArray(boxes) ? boxes.length : 0
    const stageDistribution = {}
    const originDistribution = {}
    const fitDistribution = {}
    const interestDistribution = {}
    const countryDistribution = {}
    const languageDistribution = {}
    const freshnessDistribution = { 'High (>0.5)': 0, 'Medium (0.2-0.5)': 0, 'Low (<0.2)': 0 }

    
    // Find stage and field keys
    const stageMap = pipeline.stageOrder || []
    const stages = Array.isArray(stageMap) ? stageMap.map(key => ({
      key,
      name: pipeline.stages?.[key]?.name || 'Unknown'
    })) : []
    const fields = Array.isArray(pipeline.fields) ? pipeline.fields : []
    const originField = fields.find(f => f && f.name === 'Origin')
    const fitField = fields.find(f => f && f.name === FIT_FIELD)
    const interestField = fields.find(f => f && f.name === INTEREST_FIELD)
    const dueDateField = fields.find(f => f && f.name === 'Est Start Date')
    const countryField = fields.find(f => f && f.name === 'Country')
    const languageField = fields.find(f => f && f.name === 'Language')
    
    if (Array.isArray(boxes)) {
      boxes.forEach(box => {
        if (!box) return
        
        // Get stage info (used multiple times)
        const stage = stages.find(s => s && s.key === box.stageKey)
        const stageName = stage ? stage.name : 'Unknown'
        stageDistribution[stageName] = (stageDistribution[stageName] || 0) + 1
        
        // Count by origin
        if (originField && box.fields && box.fields[originField.key]) {
          const originKey = box.fields[originField.key]
          const items = originField.dropdownSettings?.items
          const originItem = Array.isArray(items) ? items.find(i => i && i.key === originKey) : null
          const originName = originItem ? originItem.name : 'Unknown'
          originDistribution[originName] = (originDistribution[originName] || 0) + 1
        }
        
        // Count by FIT
        if (fitField && box.fields && box.fields[fitField.key]) {
          const fitKey = box.fields[fitField.key]
          const items = fitField.dropdownSettings?.items
          const fitItem = Array.isArray(items) ? items.find(i => i && i.key === fitKey) : null
          const fitName = fitItem ? fitItem.name : 'Not Set'
          fitDistribution[fitName] = (fitDistribution[fitName] || 0) + 1
        } else {
          fitDistribution['Not Set'] = (fitDistribution['Not Set'] || 0) + 1
        }
        
        // Count by INTEREST
        if (interestField && box.fields && box.fields[interestField.key]) {
          const interestKey = box.fields[interestField.key]
          const items = interestField.dropdownSettings?.items
          const interestItem = Array.isArray(items) ? items.find(i => i && i.key === interestKey) : null
          const interestName = interestItem ? interestItem.name : 'Not Set'
          interestDistribution[interestName] = (interestDistribution[interestName] || 0) + 1
        } else {
          interestDistribution['Not Set'] = (interestDistribution['Not Set'] || 0) + 1
        }
        
        // Count by country
        if (countryField && box.fields && box.fields[countryField.key]) {
          const countryKey = box.fields[countryField.key]
          const items = countryField.dropdownSettings?.items
          const countryItem = Array.isArray(items) ? items.find(i => i && i.key === countryKey) : null
          const countryName = countryItem ? countryItem.name : 'Unknown'
          countryDistribution[countryName] = (countryDistribution[countryName] || 0) + 1
        } else {
          countryDistribution['Unknown'] = (countryDistribution['Unknown'] || 0) + 1
        }
        
        // Count by language
        if (languageField && box.fields && box.fields[languageField.key]) {
          const languageKey = box.fields[languageField.key]
          const items = languageField.dropdownSettings?.items
          const languageItem = Array.isArray(items) ? items.find(i => i && i.key === languageKey) : null
          const languageName = languageItem ? languageItem.name : 'Unknown'
          languageDistribution[languageName] = (languageDistribution[languageName] || 0) + 1
        } else {
          languageDistribution['Unknown'] = (languageDistribution['Unknown'] || 0) + 1
        }
        
        // Count by freshness
        const freshness = box.freshness || 0
        if (freshness > 0.5) {
          freshnessDistribution['High (>0.5)']++
        } else if (freshness >= 0.2) {
          freshnessDistribution['Medium (0.2-0.5)']++
        } else {
          freshnessDistribution['Low (<0.2)']++
        }
      })
    }
    
    // Calculate percentages
    const fitPercentages = {}
    Object.keys(fitDistribution).forEach(key => {
      fitPercentages[key] = totalBoxes > 0 ? ((fitDistribution[key] / totalBoxes) * 100).toFixed(1) : 0
    })
    
    const interestPercentages = {}
    Object.keys(interestDistribution).forEach(key => {
      interestPercentages[key] = totalBoxes > 0 ? ((interestDistribution[key] / totalBoxes) * 100).toFixed(1) : 0
    })
    
    // Calculate monthly lead tracking (last 12 months)
    const now = new Date()
    const monthlyLeads = []
    const leadObjective = 10
    
    for (let i = 11; i >= 0; i--) {
      const targetDate = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const year = targetDate.getFullYear()
      const month = targetDate.getMonth() + 1
      
      const count = Array.isArray(boxes) ? boxes.filter(box => {
        const createdDate = new Date(box.creationTimestamp)
        return createdDate.getFullYear() === year && (createdDate.getMonth() + 1) === month
      }).length : 0
      
      const percentage = ((count / leadObjective) * 100).toFixed(1)
      
      monthlyLeads.push({
        month: `${year}-${String(month).padStart(2, '0')}`,
        monthName: targetDate.toLocaleString('en-US', { month: 'short', year: 'numeric' }),
        count: count,
        objective: leadObjective,
        percentage: parseFloat(percentage),
        status: count >= leadObjective ? 'achieved' : 'pending'
      })
    }
    
    // Calculate average
    const totalMonthlyLeads = monthlyLeads.reduce((sum, m) => sum + m.count, 0)
    const averageLeadsPerMonth = (totalMonthlyLeads / 12).toFixed(1)
    const averagePercentage = ((parseFloat(averageLeadsPerMonth) / leadObjective) * 100).toFixed(1)
    
    // Calculate campaign duration (from first lead to now)
    let campaignDurationMonths = 0
    let firstLeadDate = null
    
    if (Array.isArray(boxes) && boxes.length > 0) {
      // Find the earliest lead creation date
      const timestamps = boxes.map(box => box.creationTimestamp).filter(t => t)
      if (timestamps.length > 0) {
        const earliestTimestamp = Math.min(...timestamps)
        firstLeadDate = new Date(earliestTimestamp)
        
        // Calculate months between first lead and now
        const yearsDiff = now.getFullYear() - firstLeadDate.getFullYear()
        const monthsDiff = now.getMonth() - firstLeadDate.getMonth()
        campaignDurationMonths = (yearsDiff * 12) + monthsDiff + 1 // +1 to include current month
      }
    }
    
    // Fetch network data for this company.
    // Priority: Straight-in campaign report (primary) → Google Sheet (fallback).
    let networkData = null
    if (company.straightInReportId) {
      const si = await fetchStraightInData(company.straightInReportId).catch(() => null)
      if (si) networkData = buildNetworkFromStraightIn(si)
    }
    if (!networkData) {
      const networkSource = company.networkSheetGid || company.sources?.network
      if (networkSource) {
        networkData = await fetchNetworkData(networkSource)
      }
    }

    return c.json({
      company: company.name,
      companyKey: companyKey,
      services: company.services || { promote: true, network: true, engage: true },
      totalBoxes,
      campaignDurationMonths,
      firstLeadDate: firstLeadDate ? firstLeadDate.toISOString() : null,
      networkData,
      stageDistribution,
      originDistribution,
      fitDistribution,
      fitPercentages,
      interestDistribution,
      interestPercentages,
      countryDistribution,
      languageDistribution,
      freshnessDistribution,
      monthlyLeads: monthlyLeads,
      leadObjective: leadObjective,
      averageLeadsPerMonth: parseFloat(averageLeadsPerMonth),
      averagePercentage: parseFloat(averagePercentage),
      recentBoxes: Array.isArray(boxes) ? boxes.filter(box => {
        // Filter for High FIT and High INTEREST
        const hasFit = fitField && box.fields && box.fields[fitField.key]
        const hasInterest = interestField && box.fields && box.fields[interestField.key]
        
        let fitName = 'Not Set'
        if (hasFit) {
          const fitKey = box.fields[fitField.key]
          const items = fitField.dropdownSettings?.items
          const fitItem = Array.isArray(items) ? items.find(i => i && i.key === fitKey) : null
          fitName = fitItem ? fitItem.name : 'Not Set'
        }
        
        let interestName = 'Not Set'
        if (hasInterest) {
          const interestKey = box.fields[interestField.key]
          const items = interestField.dropdownSettings?.items
          const interestItem = Array.isArray(items) ? items.find(i => i && i.key === interestKey) : null
          interestName = interestItem ? interestItem.name : 'Not Set'
        }
        
        // Show boxes with High FIT or High INTEREST
        return fitName === 'High' || interestName === 'High'
      }).slice(0, 10).map(box => {
        const stage = stages.find(s => s && s.key === box.stageKey)
        
        // Get FIT
        let fit = 'Not Set'
        if (fitField && box.fields && box.fields[fitField.key]) {
          const fitKey = box.fields[fitField.key]
          const items = fitField.dropdownSettings?.items
          const fitItem = Array.isArray(items) ? items.find(i => i && i.key === fitKey) : null
          fit = fitItem ? fitItem.name : 'Not Set'
        }
        
        // Get INTEREST
        let interest = 'Not Set'
        if (interestField && box.fields && box.fields[interestField.key]) {
          const interestKey = box.fields[interestField.key]
          const items = interestField.dropdownSettings?.items
          const interestItem = Array.isArray(items) ? items.find(i => i && i.key === interestKey) : null
          interest = interestItem ? interestItem.name : 'Not Set'
        }
        
        // Get due date
        let dueDate = null
        if (dueDateField && box.fields && box.fields[dueDateField.key]) {
          dueDate = new Date(box.fields[dueDateField.key]).toISOString()
        }
        
        // Get country
        let country = 'Unknown'
        if (countryField && box.fields && box.fields[countryField.key]) {
          const countryKey = box.fields[countryField.key]
          const items = countryField.dropdownSettings?.items
          const countryItem = Array.isArray(items) ? items.find(i => i && i.key === countryKey) : null
          country = countryItem ? countryItem.name : 'Unknown'
        }
        
        // Get language
        let language = 'Unknown'
        if (languageField && box.fields && box.fields[languageField.key]) {
          const languageKey = box.fields[languageField.key]
          const items = languageField.dropdownSettings?.items
          const languageItem = Array.isArray(items) ? items.find(i => i && i.key === languageKey) : null
          language = languageItem ? languageItem.name : 'Unknown'
        }
        
        // Get freshness
        const freshness = box.freshness || 0
        
        return {
          name: box.name || 'Unnamed',
          key: box.boxKey,
          stage: stage ? stage.name : 'Unknown',
          fit: fit,
          interest: interest,
          dueDate: dueDate,
          country: country,
          language: language,
          freshness: freshness.toFixed(3),
          lastUpdated: new Date(box.lastUpdatedTimestamp).toISOString()
        }
      }) : []
    })
  } catch (error) {
    return c.json({ error: error.message }, 500)
  }
})

// ── Promote Data ─────────────────────────────────────────────────────────────
async function fetchPromoteData(promoteUrl: string) {
  const { sheetId, gid } = parseSheetUrl(promoteUrl)
  const csvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}`
  const response = await fetch(csvUrl)
  if (!response.ok) throw new Error(`Google Sheets error: ${response.statusText}`)

  const csvText = await response.text()
  const lines = csvText.split('\n').filter(l => l.trim())
  if (lines.length < 2) return { platforms: {} }

  // Parse header row
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/\s+/g, '_'))
  const idx = (name: string) => headers.indexOf(name)

  const rows: any[] = []
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',')
    if (cols.length < 5) continue
    rows.push({
      date:        cols[idx('date')]?.trim() || '',
      platform:    (cols[idx('platform')]?.trim() || 'linkedin').toLowerCase(),
      followers:   parseInt(cols[idx('follower_count')]) || 0,
      impressions: parseFloat(cols[idx('impressions')]) || 0,
      reach:       parseInt(cols[idx('reach')]) || 0,
      likes:       parseInt(cols[idx('like_count')]) || 0,
      comments:    parseInt(cols[idx('comment_count')]) || 0,
      shares:      parseInt(cols[idx('share_count')]) || 0,
      clicks:      parseInt(cols[idx('click_count')]) || 0,
      engagements: parseInt(cols[idx('overall_engagements')]) || 0,
      engRate:     parseFloat(cols[idx('engagement_rate')]) || 0,
      netGrowth:   parseInt(cols[idx('net_audience_growth')]) || 0,
      posts:       parseInt(cols[idx('post_count')]) || 0,
    })
  }

  // Group by platform
  const byPlatform: Record<string, any[]> = {}
  rows.forEach(r => {
    if (!byPlatform[r.platform]) byPlatform[r.platform] = []
    byPlatform[r.platform].push(r)
  })

  const result: Record<string, any> = {}

  for (const [platform, data] of Object.entries(byPlatform)) {
    const sorted = [...data].sort((a, b) => a.date.localeCompare(b.date))
    const followersStart = sorted[0].followers
    const followersEnd   = sorted[sorted.length - 1].followers
    const followersGrowth = followersEnd - followersStart
    const followersGrowthPct = followersStart > 0
      ? +((followersGrowth / followersStart) * 100).toFixed(1) : 0

    const totalPosts       = sorted.reduce((s, r) => s + r.posts, 0)
    const totalImpressions = Math.round(sorted.reduce((s, r) => s + r.impressions, 0))
    const totalReach       = sorted.reduce((s, r) => s + r.reach, 0)
    const totalEngagements = sorted.reduce((s, r) => s + r.engagements, 0)
    const totalLikes       = sorted.reduce((s, r) => s + r.likes, 0)
    const totalComments    = sorted.reduce((s, r) => s + r.comments, 0)
    const totalShares      = sorted.reduce((s, r) => s + r.shares, 0)

    // Avg engagement rate — skip zero-impression days
    const validRates = sorted.filter(r => r.impressions > 0 && r.engRate > 0).map(r => r.engRate)
    const avgEngRate = validRates.length > 0
      ? +(validRates.reduce((a, b) => a + b, 0) / validRates.length * 100).toFixed(2) : 0

    // Weekly breakdown — ISO week starting Monday
    const weeksMap: Record<string, any> = {}
    sorted.forEach(r => {
      const d = new Date(r.date)
      const day = d.getDay()
      const monday = new Date(d)
      monday.setDate(d.getDate() - (day === 0 ? 6 : day - 1))
      const wk = monday.toISOString().split('T')[0]
      if (!weeksMap[wk]) weeksMap[wk] = { week: wk, posts: 0, impressions: 0, engagements: 0, reach: 0, netGrowth: 0 }
      weeksMap[wk].posts       += r.posts
      weeksMap[wk].impressions += Math.round(r.impressions)
      weeksMap[wk].engagements += r.engagements
      weeksMap[wk].reach       += r.reach
      weeksMap[wk].netGrowth   += r.netGrowth
    })
    const weeklyBreakdown = Object.values(weeksMap).sort((a: any, b: any) => a.week.localeCompare(b.week))
    const weeksCount = weeklyBreakdown.length || 1
    const avgPostsPerWeek = +(totalPosts / weeksCount).toFixed(1)

    // Daily series for charts
    const dailyData = sorted.map(r => ({
      date: r.date, followers: r.followers, posts: r.posts,
      impressions: Math.round(r.impressions), engagements: r.engagements, reach: r.reach
    }))

    result[platform] = {
      followersStart, followersEnd, followersGrowth, followersGrowthPct,
      totalPosts, avgPostsPerWeek, totalImpressions, totalReach,
      totalEngagements, totalLikes, totalComments, totalShares,
      avgEngRate, weeklyBreakdown, dailyData,
      dateRange: { from: sorted[0].date, to: sorted[sorted.length - 1].date }
    }
  }

  return { platforms: result }
}

// ── Promote channel: social.gershoncrm.com ────────────────────────────────────
// Cache the social client roster for one request-batch so we resolve name→id once.
let _socialClientsCache: { at: number; list: any[] } | null = null
async function getSocialClients(): Promise<any[]> {
  const now = Date.now()
  if (_socialClientsCache && (now - _socialClientsCache.at) < 5 * 60 * 1000) {
    return _socialClientsCache.list
  }
  try {
    const res = await socialFetch(`/api/clients?light=1`)
    if (!res.ok) throw new Error(`social /api/clients ${res.status}`)
    const raw = await res.json() as any
    const list = Array.isArray(raw) ? raw : (raw.clients || raw.data || [])
    _socialClientsCache = { at: now, list }
    return list
  } catch (e) {
    return []
  }
}

function normName(s: string): string {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/\b(sarl|sas|sa|ag|inc|llc|ltd|corp|gmbh|group|north america|na)\b/g, '')
    .replace(/[^a-z0-9]+/g, '')
    .trim()
}

// Resolve a CRM company to its social.gershoncrm.com client.
// Priority: explicit company.socialClientId → company.socialSlug → fuzzy name/slug match.
async function resolveSocialClient(company: any): Promise<any | null> {
  const clients = await getSocialClients()
  if (!clients.length) return null
  if (company.socialClientId) {
    const byId = clients.find((c: any) => c.id === company.socialClientId)
    if (byId) return byId
  }
  if (company.socialSlug) {
    const bySlug = clients.find((c: any) => c.slug === company.socialSlug)
    if (bySlug) return bySlug
  }
  const target = normName(company.name)
  // Exact normalized name match first
  let hit = clients.find((c: any) => normName(c.name) === target)
  if (hit) return hit
  // Slug-normalized match
  hit = clients.find((c: any) => normName(c.slug) === target)
  if (hit) return hit
  // Prefix/contains match (both directions), longest name wins to avoid false hits
  const candidates = clients
    .filter((c: any) => {
      const n = normName(c.name)
      return target.length >= 4 && (n.startsWith(target) || target.startsWith(n))
    })
    .sort((a: any, b: any) => normName(b.name).length - normName(a.name).length)
  return candidates[0] || null
}

// Pull comprehensive Promote metrics for one CRM company from social.gershoncrm.com.
// Returns null when the company has no matching social client.
async function fetchSocialData(company: any): Promise<any | null> {
  const sc = await resolveSocialClient(company)
  if (!sc) return null
  try {
    const [a30, a7, foll] = await Promise.all([
      socialFetch(`/api/analytics/summary?clientId=${sc.id}&days=30`).then(r => r.ok ? r.json() : null).catch(() => null),
      socialFetch(`/api/analytics/summary?clientId=${sc.id}&days=7`).then(r => r.ok ? r.json() : null).catch(() => null),
      socialFetch(`/api/followers?clientId=${sc.id}`).then(r => r.ok ? r.json() : null).catch(() => null),
    ])
    const d30 = (a30 && a30.data) || {}
    const d7 = (a7 && a7.data) || {}
    const t30 = d30.totals || { posts: 0, likes: 0, comments: 0, shares: 0, engagement: 0 }
    const t7 = d7.totals || { posts: 0, likes: 0, comments: 0, shares: 0, engagement: 0 }

    // Followers: latest count per platform + 7/30-day deltas.
    const summary = (foll && foll.data && foll.data.summary) || {}
    let followersTotal = 0, followersGrowth30 = 0, followersGrowth7 = 0
    const followerPlatforms: any[] = []
    for (const [plat, v] of Object.entries(summary) as any[]) {
      const count = v.count || 0
      followersTotal += count
      if (typeof v.previous30 === 'number') followersGrowth30 += (count - v.previous30)
      if (typeof v.previous7 === 'number') followersGrowth7 += (count - v.previous7)
      followerPlatforms.push({
        platform: plat, count,
        growth7: typeof v.previous7 === 'number' ? count - v.previous7 : null,
        growth30: typeof v.previous30 === 'number' ? count - v.previous30 : null,
        date: v.date || ''
      })
    }

    const platformsOut: Record<string, any> = {}
    for (const [plat, v] of Object.entries(d30.byPlatform || {}) as any[]) {
      platformsOut[plat] = {
        posts: v.posts || 0, likes: v.likes || 0, comments: v.comments || 0, shares: v.shares || 0,
        engagement: (v.likes || 0) + (v.comments || 0) + (v.shares || 0)
      }
    }

    const postsThisWeek = t7.posts || 0
    const avgPostsPerWeek = Math.round(((t30.posts || 0) / 30 * 7) * 10) / 10

    return {
      configured: true,
      clientId: sc.id,
      clientName: sc.name,
      clientSlug: sc.slug,
      // 30-day window
      posts30: t30.posts || 0,
      likes30: t30.likes || 0,
      comments30: t30.comments || 0,
      shares30: t30.shares || 0,
      engagement30: t30.engagement || ((t30.likes || 0) + (t30.comments || 0) + (t30.shares || 0)),
      // 7-day window
      postsThisWeek,
      engagement7: t7.engagement || ((t7.likes || 0) + (t7.comments || 0) + (t7.shares || 0)),
      avgPostsPerWeek,
      platforms: platformsOut,
      platformNames: Object.keys(platformsOut),
      followersTotal,
      followersGrowth7,
      followersGrowth30,
      followerPlatforms,
      topPosts: (d30.topPosts || []).slice(0, 3).map((p: any) => ({
        platform: p.platform, url: p.postUrl, snippet: p.textSnippet || '',
        engagement: p.totalEngagement || 0, date: p.publishedDateLocal || ''
      })),
    }
  } catch (e) {
    return null
  }
}

// Build the Promote-view shape (per platform time series) from social.gershoncrm.com,
// so the existing Promote dashboard renders social data with no UI change.
// Returns { platforms: {...} } compatible with fetchPromoteData, or null if no match.
async function fetchPromoteFromSocial(company: any): Promise<any | null> {
  const sc = await resolveSocialClient(company)
  if (!sc) return null
  try {
    const [a30, foll] = await Promise.all([
      socialFetch(`/api/analytics/summary?clientId=${sc.id}&days=30`).then(r => r.ok ? r.json() : null).catch(() => null),
      socialFetch(`/api/followers?clientId=${sc.id}`).then(r => r.ok ? r.json() : null).catch(() => null),
    ])
    const d = (a30 && a30.data) || {}
    const byPlatform = d.byPlatform || {}
    const postsByDay = d.postsByDay || []
    const snaps = (foll && foll.data && foll.data.snapshots) || []
    const fsummary = (foll && foll.data && foll.data.summary) || {}

    // followers time series per platform, keyed by date
    const follByPlat: Record<string, { date: string, followers: number }[]> = {}
    for (const s of snaps) {
      if (!follByPlat[s.platform]) follByPlat[s.platform] = []
      follByPlat[s.platform].push({ date: s.snapshotDateLocal, followers: s.followerCount || 0 })
    }

    const platforms: Record<string, any> = {}
    const allPlats = new Set<string>([...Object.keys(byPlatform), ...Object.keys(fsummary)])
    for (const P of allPlats) {
      const key = P.toLowerCase()               // 'linkedin' | 'twitter' — matches UI tab keys
      const tot = byPlatform[P] || { posts: 0, likes: 0, comments: 0, shares: 0 }
      const totalEngagements = (tot.likes || 0) + (tot.comments || 0) + (tot.shares || 0)

      // daily series: posts from postsByDay, followers from snapshots
      const follSeries = (follByPlat[P] || []).sort((a, b) => a.date.localeCompare(b.date))
      const follAt = (date: string) => {
        let v = 0
        for (const f of follSeries) { if (f.date <= date) v = f.followers; else break }
        return v
      }
      const dailyData = postsByDay.map((day: any) => ({
        date: day.date,
        followers: follAt(day.date),
        posts: (day.byPlatform && day.byPlatform[P]) || 0,
        impressions: 0, engagements: 0, reach: 0
      }))

      // weekly breakdown (ISO week, Monday)
      const weeksMap: Record<string, any> = {}
      dailyData.forEach((r: any) => {
        const dt = new Date(r.date); const day = dt.getDay()
        const monday = new Date(dt); monday.setDate(dt.getDate() - (day === 0 ? 6 : day - 1))
        const wk = monday.toISOString().split('T')[0]
        if (!weeksMap[wk]) weeksMap[wk] = { week: wk, posts: 0, impressions: 0, engagements: 0, reach: 0, netGrowth: 0 }
        weeksMap[wk].posts += r.posts
      })
      const weeklyBreakdown = Object.values(weeksMap).sort((a: any, b: any) => a.week.localeCompare(b.week))
      const weeksCount = weeklyBreakdown.length || 1

      const fsum = fsummary[P] || {}
      const followersEnd = fsum.count || (follSeries.length ? follSeries[follSeries.length - 1].followers : 0)
      const followersStart = typeof fsum.previous30 === 'number' ? fsum.previous30 : (follSeries.length ? follSeries[0].followers : 0)
      const followersGrowth = followersEnd - followersStart
      const followersGrowthPct = followersStart > 0 ? +((followersGrowth / followersStart) * 100).toFixed(1) : 0

      platforms[key] = {
        followersStart, followersEnd, followersGrowth, followersGrowthPct,
        latestFollowers: followersEnd,
        totalPosts: tot.posts || 0,
        avgPostsPerWeek: +((tot.posts || 0) / weeksCount).toFixed(1),
        totalImpressions: 0, totalReach: 0,
        totalEngagements, totalLikes: tot.likes || 0, totalComments: tot.comments || 0, totalShares: tot.shares || 0,
        avgEngRate: 0,
        weeklyBreakdown, dailyData,
        dateRange: dailyData.length ? { from: dailyData[0].date, to: dailyData[dailyData.length - 1].date } : { from: '', to: '' },
        source: 'social'
      }
    }
    return { platforms, source: 'social', socialClient: { id: sc.id, name: sc.name } }
  } catch (e) {
    return null
  }
}

// ── Engage funnel normalization ───────────────────────────────────────────────
// Stage names differ per client (WON / NDA Signed / Quote Sent / Declined / …),
// so raw stage comparison across clients is meaningless. Map each stage to a
// normalized funnel step by keyword so the report can show one consistent funnel.
const FUNNEL_RULES: { step: string; match: RegExp }[] = [
  { step: 'won',        match: /\b(won|client|signed|closed won|nda signed)\b/i },
  { step: 'proposal',   match: /\b(proposal|quote|negotiat|contract|offer)\b/i },
  { step: 'meeting',    match: /\b(call scheduled|meeting|demo|engaged|call booked|scheduled)\b/i },
  { step: 'connected',  match: /\b(connected|replied|responded|reconnect|later stage|lead\b|interested)\b/i },
  { step: 'contacted',  match: /\b(contacted|reached out|invited|outreach|messaged|sent)\b/i },
  { step: 'recycled',   match: /\b(recycl|declined|lost|not interested|dead|closed lost|dnc)\b/i },
]
function classifyStage(stageName: string): string {
  const s = stageName || ''
  for (const r of FUNNEL_RULES) if (r.match.test(s)) return r.step
  return 'contacted'
}
const FUNNEL_ORDER = ['contacted', 'connected', 'meeting', 'proposal', 'won', 'recycled']
const FUNNEL_LABELS: Record<string, string> = {
  contacted: 'Contacted', connected: 'Connected', meeting: 'Meeting',
  proposal: 'Proposal', won: 'Won', recycled: 'Recycled'
}


app.get('/api/promote', async (c) => {
  try {
    const companyKey = c.req.query('company') || 'mabsilico'
    const company = await getCompany(c.env.COMPANIES_KV, companyKey)
    if (!company) return c.json({ error: 'Company not found' }, 404)
    // Primary source: social.gershoncrm.com (matched by client name/slug).
    const social = await fetchPromoteFromSocial(company).catch(() => null)
    if (social && Object.keys(social.platforms || {}).length) return c.json(social)
    // Fallback: legacy Google Sheet if one is configured.
    const promoteUrl = company.sources?.promote || ''
    if (promoteUrl) {
      const data = await fetchPromoteData(promoteUrl)
      return c.json(data)
    }
    return c.json({ error: `No social account tracked for "${company.name}" on social.gershoncrm.com, and no Promote sheet configured.` }, 404)
  } catch (err: any) {
    return c.json({ error: err.message }, 500)
  }
})

// Overview API — stats for ALL companies with comparison data
app.get('/api/overview', async (c) => {
  try {
    const period = c.req.query('period') || 'this-month'
    const now = Date.now()
    const nowDate = new Date()

    // Calculate period boundaries
    function getPeriodRange(p: string) {
      let start = 0, end = now
      if (p === 'week') {
        start = now - 7 * 24 * 60 * 60 * 1000
      } else if (p === 'last-month') {
        start = new Date(nowDate.getFullYear(), nowDate.getMonth() - 1, 1).getTime()
        end = new Date(nowDate.getFullYear(), nowDate.getMonth(), 1).getTime()
      } else if (p === 'this-month') {
        start = new Date(nowDate.getFullYear(), nowDate.getMonth(), 1).getTime()
      } else if (p === 'year') {
        start = new Date(nowDate.getFullYear(), 0, 1).getTime()
      }
      return { start, end }
    }

    // Comparison period ranges
    const weekRange = { start: now - 7 * 24 * 60 * 60 * 1000, end: now }
    const lastMonthRange = {
      start: new Date(nowDate.getFullYear(), nowDate.getMonth() - 1, 1).getTime(),
      end: new Date(nowDate.getFullYear(), nowDate.getMonth(), 1).getTime()
    }

    const currentRange = getPeriodRange(period)
    const companiesList = await getAllCompanies(c.env.COMPANIES_KV)

    const results = await Promise.all(
      companiesList.map(async (company: any) => {
        try {
          // Fetch Streak, Promote, and Network data in parallel
          const promoteUrl = company.sources?.promote || ''
          const networkGid = company.networkSheetGid || (company.sources?.network || '')

          const straightInReportId = company.straightInReportId || ''
          const [boxes, promoteSocial, promoteSheet, networkData, straightInData] = await Promise.all([
            callStreakAPI(`/pipelines/${company.pipelineKey}/boxes`).catch(() => []),
            fetchPromoteFromSocial(company).catch(() => null),
            promoteUrl ? fetchPromoteData(promoteUrl).catch(() => ({ platforms: {} })) : Promise.resolve({ platforms: {} }),
            networkGid ? fetchNetworkData(networkGid).catch(() => ({ avgAcceptanceRate: 0, totalInvitations: 0, totalAccepted: 0 })) : Promise.resolve({ avgAcceptanceRate: 0, totalInvitations: 0, totalAccepted: 0 }),
            straightInReportId ? fetchStraightInData(straightInReportId).catch(() => null) : Promise.resolve(null)
          ])
          // Prefer social; fall back to legacy sheet.
          const promoteData = (promoteSocial && Object.keys(promoteSocial.platforms || {}).length) ? promoteSocial : promoteSheet
          const promoteHasData = !!(promoteData && promoteData.platforms && Object.keys(promoteData.platforms).length)

          const allBoxes = Array.isArray(boxes) ? boxes : []
          const totalLeads = allBoxes.length

          // Count leads in each period
          function countInRange(start: number, end: number) {
            return allBoxes.filter((box: any) => {
              const ts = box.creationTimestamp || 0
              return ts >= start && ts < end
            }).length
          }

          const periodLeads = countInRange(currentRange.start, currentRange.end)
          const weekLeads = countInRange(weekRange.start, weekRange.end)
          const lastMonthLeads = countInRange(lastMonthRange.start, lastMonthRange.end)

          // Stage distribution
          const stages: Record<string, number> = {}
          allBoxes.forEach((box: any) => {
            const stage = box.stageKey || 'Unknown'
            stages[stage] = (stages[stage] || 0) + 1
          })

          // Recent activity (last 7 days)
          const recentActivity = allBoxes.filter((box: any) => {
            const ts = box.lastUpdatedTimestamp || 0
            return ts >= weekRange.start
          }).length

          // Scale goal (10 leads/month) to the period
          const monthlyGoal = 10
          let periodGoal = monthlyGoal
          if (period === 'week') periodGoal = Math.round((monthlyGoal / 30) * 7)
          else if (period === 'year') periodGoal = monthlyGoal * 12
          else if (period === 'all') {
            const timestamps = allBoxes.map((b: any) => b.creationTimestamp).filter(Boolean)
            if (timestamps.length > 0) {
              const earliest = new Date(Math.min(...timestamps))
              const months = (nowDate.getFullYear() - earliest.getFullYear()) * 12
                + (nowDate.getMonth() - earliest.getMonth()) + 1
              periodGoal = monthlyGoal * Math.max(months, 1)
            }
          }

          // --- KPI: Promote — posts per day (target: 1/day) ---
          let promotePostsPerDay = 0
          let promoteConfigured = false
          if (promoteHasData) {
            promoteConfigured = true
            // Sum across all platforms
            let totalPosts = 0, totalDays = 0
            for (const plat of Object.values(promoteData.platforms) as any[]) {
              totalPosts += plat.totalPosts || 0
              if (plat.dailyData && plat.dailyData.length > totalDays) totalDays = plat.dailyData.length
            }
            promotePostsPerDay = totalDays > 0 ? Math.round((totalPosts / totalDays) * 10) / 10 : 0
          }

          // --- KPI: Network — Straight-in data takes priority, fallback to Google Sheet ---
          const siData = straightInData as any
          const networkConfigured = !!(siData && siData.configured) || !!networkGid
          const networkAcceptanceRate = siData?.configured ? (siData.acceptanceRate || 0) : ((networkData as any).avgAcceptanceRate || 0)

          // --- KPI: Engage — % of 10 meetings/month ---
          // Count leads created this month as proxy for meetings
          const thisMonthStart = new Date(nowDate.getFullYear(), nowDate.getMonth(), 1).getTime()
          const thisMonthLeads = allBoxes.filter((box: any) => (box.creationTimestamp || 0) >= thisMonthStart).length
          const engageMeetingsPct = Math.round((thisMonthLeads / 10) * 100)

          // Campaign duration
          const creationTimestamps = allBoxes.map((b: any) => b.creationTimestamp).filter(Boolean)
          const firstLeadTs = creationTimestamps.length > 0 ? Math.min(...creationTimestamps) : 0
          const campaignMonths = firstLeadTs > 0 ? Math.max(1, Math.round((now - firstLeadTs) / (30.44 * 24 * 60 * 60 * 1000))) : 0

          // Promote totals
          let promoteTotalPosts = 0, promoteTotalImpressions = 0, promoteFollowers = 0
          if (promoteHasData) {
            for (const plat of Object.values(promoteData.platforms) as any[]) {
              promoteTotalPosts += plat.totalPosts || 0
              promoteTotalImpressions += plat.totalImpressions || 0
              promoteFollowers += plat.latestFollowers || plat.totalFollowers || 0
            }
          }

          // Network totals — prefer Straight-in data
          const networkInvitations = siData?.configured ? (siData.connectionsSent || 0) : ((networkData as any).totalInvitations || 0)
          const networkAccepted = siData?.configured ? (siData.accepted || 0) : ((networkData as any).totalAccepted || 0)
          const networkMessages = siData?.messages || 0
          const networkOpportunities = siData?.opportunityCount || 0
          const networkFollowUps = siData?.followUps || 0
          const networkInmails = siData?.openProfileInmails || 0
          const networkPageInvites = siData?.pageInvites || 0
          const networkProfileVisits = siData?.profileVisits || 0
          const networkStraightInConfigured = !!(siData && siData.configured)

          return {
            key: company.key,
            name: company.name,
            periodLeads,
            totalLeads,
            weekLeads,
            lastMonthLeads,
            recentActivity,
            stageCount: Object.keys(stages).length,
            goalPct: periodGoal > 0 ? Math.round((periodLeads / periodGoal) * 100) : 0,
            promotePostsPerDay,
            promoteConfigured,
            promoteTotalPosts,
            promoteTotalImpressions,
            promoteFollowers,
            networkAcceptanceRate,
            networkConfigured,
            networkInvitations,
            networkAccepted,
            networkMessages,
            networkOpportunities,
            networkFollowUps,
            networkInmails,
            networkPageInvites,
            networkProfileVisits,
            networkStraightInConfigured,
            engageMeetingsPct,
            engageThisMonthLeads: thisMonthLeads,
            campaignMonths,
            firstLeadTs,
            services: company.services || { promote: true, network: true, engage: true },
            error: false
          }
        } catch (_err) {
          return { key: company.key, name: company.name, periodLeads: 0, totalLeads: 0, weekLeads: 0, lastMonthLeads: 0, recentActivity: 0, stageCount: 0, goalPct: 0, promotePostsPerDay: 0, promoteConfigured: false, promoteTotalPosts: 0, promoteTotalImpressions: 0, promoteFollowers: 0, networkAcceptanceRate: 0, networkConfigured: false, networkInvitations: 0, networkAccepted: 0, networkMessages: 0, networkOpportunities: 0, networkFollowUps: 0, networkInmails: 0, networkPageInvites: 0, networkProfileVisits: 0, networkStraightInConfigured: false, engageMeetingsPct: 0, engageThisMonthLeads: 0, campaignMonths: 0, firstLeadTs: 0, services: company.services || { promote: true, network: true, engage: true }, error: true }
        }
      })
    )

    results.sort((a, b) => b.periodLeads - a.periodLeads)

    // Compute averages across all clients for comparison
    const activeCount = results.filter(r => !r.error).length || 1
    const avgWeekLeads = Math.round(results.reduce((s, r) => s + r.weekLeads, 0) / activeCount * 10) / 10
    const avgLastMonthLeads = Math.round(results.reduce((s, r) => s + r.lastMonthLeads, 0) / activeCount * 10) / 10
    const avgPeriodLeads = Math.round(results.reduce((s, r) => s + r.periodLeads, 0) / activeCount * 10) / 10
    const avgTotalLeads = Math.round(results.reduce((s, r) => s + r.totalLeads, 0) / activeCount * 10) / 10
    const avgRecentActivity = Math.round(results.reduce((s, r) => s + r.recentActivity, 0) / activeCount * 10) / 10

    return c.json({
      period,
      totalPeriodLeads: results.reduce((s, r) => s + r.periodLeads, 0),
      totalAllLeads: results.reduce((s, r) => s + r.totalLeads, 0),
      totalWeekLeads: results.reduce((s, r) => s + r.weekLeads, 0),
      totalLastMonthLeads: results.reduce((s, r) => s + r.lastMonthLeads, 0),
      averages: { weekLeads: avgWeekLeads, lastMonthLeads: avgLastMonthLeads, periodLeads: avgPeriodLeads, totalLeads: avgTotalLeads, recentActivity: avgRecentActivity },
      companies: results
    })
  } catch (error: any) {
    return c.json({ error: error.message }, 500)
  }
})

// --- Admin API endpoints ---

// Verify Google token and check authorization
app.post('/api/admin/verify-google', async (c) => {
  try {
    const body = await c.req.json() as { token: string }
    if (!body.token) {
      return c.json({ authorized: false, error: 'No token provided' }, 400)
    }
    const user = await verifyGoogleToken(body.token, c.env.GOOGLE_CLIENT_ID)
    if (!user) {
      return c.json({ authorized: false, error: 'Invalid token' }, 401)
    }
    const authorized = ADMIN_EMAILS.includes(user.email.toLowerCase())
    return c.json({ authorized, email: user.email, name: user.name })
  } catch {
    return c.json({ authorized: false, error: 'Verification failed' }, 500)
  }
})

// Check if Streak API key is configured
app.get('/api/admin/streak-key/status', async (c) => {
  try {
    const encryptedKey = await c.env.COMPANIES_KV.get('__streak_api_key__')
    if (encryptedKey && c.env.ENCRYPTION_KEY) {
      const decrypted = await decryptApiKey(encryptedKey, c.env.ENCRYPTION_KEY)
      const masked = decrypted.length > 8
        ? decrypted.substring(0, 4) + '****' + decrypted.substring(decrypted.length - 4)
        : '****'
      return c.json({ configured: true, maskedKey: masked })
    } else if (c.env.STREAK_API_KEY) {
      const key = c.env.STREAK_API_KEY
      const masked = key.length > 8
        ? key.substring(0, 4) + '****' + key.substring(key.length - 4)
        : '****'
      return c.json({ configured: true, maskedKey: masked, source: 'env' })
    }
    return c.json({ configured: false, maskedKey: null })
  } catch {
    return c.json({ configured: false, maskedKey: null, error: 'Failed to check status' })
  }
})

// Save encrypted Streak API key
app.post('/api/admin/streak-key', async (c) => {
  try {
    const body = await c.req.json() as { token?: string, key: string }
    if (!body.key) {
      return c.json({ success: false, error: 'API key is required' }, 400)
    }
    // Google token verification commented out — direct key entry enabled
    // if (!body.token) {
    //   return c.json({ success: false, error: 'Token and key are required' }, 400)
    // }
    // const user = await verifyGoogleToken(body.token, c.env.GOOGLE_CLIENT_ID)
    // if (!user) {
    //   return c.json({ success: false, error: 'Invalid Google token' }, 401)
    // }
    // if (!ADMIN_EMAILS.includes(user.email.toLowerCase())) {
    //   return c.json({ success: false, error: 'Unauthorized email' }, 403)
    // }
    if (!c.env.ENCRYPTION_KEY) {
      return c.json({ success: false, error: 'Encryption key not configured on server' }, 500)
    }
    const encrypted = await encryptApiKey(body.key, c.env.ENCRYPTION_KEY)
    await c.env.COMPANIES_KV.put('__streak_api_key__', encrypted)
    return c.json({ success: true, message: 'Streak API key saved successfully' })
  } catch (e) {
    return c.json({ success: false, error: 'Failed to save key' }, 500)
  }
})

// Streak API health check — tests actual connectivity
app.get('/api/admin/streak-health', async (c) => {
  try {
    const start = Date.now()
    const user = await callStreakAPI('/users/me')
    const latency = Date.now() - start
    return c.json({
      ok: true,
      email: user.email || user.lowercaseEmail || 'unknown',
      latency,
    })
  } catch (err: any) {
    return c.json({ ok: false, error: err.message || 'Connection failed' }, 200)
  }
})

// List all Streak pipelines (admin utility)
app.get('/api/admin/streak-pipelines', async (c) => {
  try {
    const pipelines = await callStreakAPI('/pipelines')
    const result = Array.isArray(pipelines)
      ? pipelines.map((p: any) => ({
          name: p.name,
          key: p.pipelineKey || p.key,
          boxCount: p.boxCount,
        }))
      : []
    return c.json(result)
  } catch (err) {
    return c.json({ error: 'Failed to fetch pipelines' }, 500)
  }
})

// ── Report Endpoints ──────────────────────────────────────────────

// Preview weekly report (HTML in browser)
// Comprehensive three-channel report (HTML). ?period=week|month, ?company=KEY for
// a single-client full report (omit for the whole portfolio). This is what the
// in-app Report tab loads and what the emails render.
app.get('/api/reports/comprehensive', async (c) => {
  try {
    const period = (c.req.query('period') === 'week' ? 'week' : 'month') as 'week' | 'month'
    const only = c.req.query('company') || null
    const data = await collectReportData(c.env.COMPANIES_KV)
    const now = new Date()
    const label = period === 'week'
      ? `Week of ${new Date(now.getTime() - 7 * 864e5).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} — ${now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
      : now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    const html = generateComprehensiveReportHtml(data, { label, period, only })
    return c.html(html)
  } catch (err: any) {
    return c.json({ error: err.message }, 500)
  }
})

app.get('/api/reports/weekly', async (c) => {
  try {
    const data = await collectReportData(c.env.COMPANIES_KV)
    const now = new Date()
    const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const weekLabel = `Week of ${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} — ${now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
    const html = generateWeeklyReportHtml(data, weekLabel)
    return c.html(html)
  } catch (err: any) {
    return c.json({ error: err.message }, 500)
  }
})

// Preview monthly report (HTML in browser)
app.get('/api/reports/monthly', async (c) => {
  try {
    const data = await collectReportData(c.env.COMPANIES_KV)
    const now = new Date()
    const monthLabel = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    const html = generateMonthlyReportHtml(data, monthLabel)
    return c.html(html)
  } catch (err: any) {
    return c.json({ error: err.message }, 500)
  }
})

// Send weekly report via email
app.post('/api/reports/weekly/send', async (c) => {
  try {
    if (!c.env.RESEND_API_KEY) {
      return c.json({ error: 'RESEND_API_KEY not configured' }, 500)
    }
    const data = await collectReportData(c.env.COMPANIES_KV)
    const now = new Date()
    const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const weekLabel = `Week of ${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} — ${now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`

    const totalNewLeads = data.reduce((sum: number, d: any) => sum + d.newThisWeek, 0)
    const activeCompanies = data.filter((d: any) => !d.error).length
    const overallPct = activeCompanies > 0 ? Math.round((totalNewLeads / (activeCompanies * 2.5)) * 100) : 0
    const statusEmoji = overallPct >= 100 ? '🟢' : overallPct >= 75 ? '🟡' : '🔴'

    const html = generateWeeklyReportHtml(data, weekLabel)

    const result = await sendEmail(c.env.RESEND_API_KEY, {
      from: c.env.REPORT_FROM_EMAIL || 'Gershon.AI Reports <reports@gershoncrm.com>',
      to: (c.env.REPORT_TO_EMAIL || 'report@gershonconsulting.com').split(',').map((e: string) => e.trim()),
      subject: `${statusEmoji} Weekly Report — ${overallPct}% of target · ${totalNewLeads} new leads — ${weekLabel}`,
      html
    })

    return c.json({ success: true, message: 'Weekly report sent', emailId: result.id, stats: { totalNewLeads, overallPct, companies: data.length } })
  } catch (err: any) {
    return c.json({ error: err.message }, 500)
  }
})

// Send monthly report via email
app.post('/api/reports/monthly/send', async (c) => {
  try {
    if (!c.env.RESEND_API_KEY) {
      return c.json({ error: 'RESEND_API_KEY not configured' }, 500)
    }
    const data = await collectReportData(c.env.COMPANIES_KV)
    const now = new Date()
    const monthLabel = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

    const totalNewLeads = data.reduce((sum: number, d: any) => sum + d.newThisMonth, 0)
    const activeCompanies = data.filter((d: any) => !d.error).length
    const overallPct = activeCompanies > 0 ? Math.round((totalNewLeads / (activeCompanies * 10)) * 100) : 0
    const statusEmoji = overallPct >= 100 ? '🟢' : overallPct >= 75 ? '🟡' : '🔴'

    const html = generateMonthlyReportHtml(data, monthLabel)

    const result = await sendEmail(c.env.RESEND_API_KEY, {
      from: c.env.REPORT_FROM_EMAIL || 'Gershon.AI Reports <reports@gershoncrm.com>',
      to: (c.env.REPORT_TO_EMAIL || 'report@gershonconsulting.com').split(',').map((e: string) => e.trim()),
      subject: `${statusEmoji} Monthly Report — ${overallPct}% of target · ${totalNewLeads} leads — ${monthLabel}`,
      html
    })

    return c.json({ success: true, message: 'Monthly report sent', emailId: result.id, stats: { totalNewLeads, overallPct, companies: data.length } })
  } catch (err: any) {
    return c.json({ error: err.message }, 500)
  }
})

// JSON endpoint for report data (for debugging)
app.get('/api/reports/data', async (c) => {
  try {
    const data = await collectReportData(c.env.COMPANIES_KV)
    return c.json({ companies: data, generated: new Date().toISOString() })
  } catch (err: any) {
    return c.json({ error: err.message }, 500)
  }
})

// Admin Panel Route
const STRAIGHTIN_PAGE = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Straight-in Week Drop | client.gershonCRM</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap">
<style>
  :root{--ground:#f2f4f2;--surface:#fff;--surface2:#fafbfa;--ink:#141a18;--ink2:#4a5754;--ink3:#7c8a86;--line:#dde3e0;--line2:#eaefec;--accent:#0f6b5f;--good:#16704a;--good-soft:#e2f1e9;--warn:#8a5410;--warn-soft:#f7edda;--idle:#5a6866;--idle-soft:#edf0ef}
  *{box-sizing:border-box}
  body{margin:0;background:var(--ground);color:var(--ink);font-family:"IBM Plex Sans",system-ui,-apple-system,"Segoe UI",sans-serif;font-size:15px;line-height:1.5;-webkit-font-smoothing:antialiased}
  .wrap{max-width:1060px;margin:0 auto;padding:28px 20px 56px}
  a.back{color:var(--ink3);text-decoration:none;font-size:13px}
  a.back:hover{color:var(--accent)}
  header.top{display:flex;flex-wrap:wrap;gap:16px 24px;align-items:flex-end;justify-content:space-between;margin:10px 0 26px}
  .eyebrow{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--ink3);font-weight:500}
  h1{font-size:26px;font-weight:600;margin:4px 0 0;letter-spacing:-.015em}
  .sub{color:var(--ink2);font-size:14px;max-width:62ch;margin:6px 0 0}
  .chip{background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:10px 14px;min-width:210px}
  .chip .k{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink3)}
  .chip .v{font-family:"IBM Plex Mono",monospace;font-size:18px;font-weight:500}
  .chip .d{font-size:12.5px;color:var(--ink2)}
  .grid{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:20px;align-items:start}
  @media(max-width:860px){.grid{grid-template-columns:minmax(0,1fr)}}
  .panel{background:var(--surface);border:1px solid var(--line);border-radius:12px}
  .panel>.head{padding:14px 18px;border-bottom:1px solid var(--line2);display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
  .panel>.head h2{font-size:14px;font-weight:600;margin:0}
  .panel>.body{padding:18px}
  label.field{display:block;font-size:12px;font-weight:500;letter-spacing:.06em;text-transform:uppercase;color:var(--ink3);margin-bottom:6px}
  textarea,input[type=date]{width:100%;background:var(--surface2);color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:10px 12px;font-family:"IBM Plex Mono",monospace;font-size:12.5px;line-height:1.6}
  textarea{min-height:200px;resize:vertical}
  textarea:focus,input:focus,button:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
  button{font:inherit;font-weight:500;border-radius:8px;padding:9px 16px;cursor:pointer;border:1px solid var(--line);background:var(--surface2);color:var(--ink)}
  button.primary{background:var(--accent);border-color:var(--accent);color:#fff}
  button:disabled{opacity:.5;cursor:not-allowed}
  .actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;align-items:center}
  .status{font-size:12.5px;color:var(--ink2);min-height:1.4em}
  .status.err{color:var(--warn)}
  table{width:100%;border-collapse:collapse;font-size:13px}
  .tablewrap{overflow-x:auto}
  th{text-align:left;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--ink3);font-weight:500;padding:0 10px 8px 0;white-space:nowrap}
  td{padding:8px 10px 8px 0;border-top:1px solid var(--line2);vertical-align:top}
  .mono{font-family:"IBM Plex Mono",monospace;font-size:12px}
  td.id{color:var(--ink2);word-break:break-all}
  .pill{display:inline-block;font-size:11px;font-weight:500;padding:2px 8px;border-radius:999px;white-space:nowrap}
  .pill.up{background:var(--good-soft);color:var(--good)}
  .pill.same{background:var(--idle-soft);color:var(--idle)}
  .pill.none{background:var(--warn-soft);color:var(--warn)}
  ul.weeks{list-style:none;margin:0;padding:0}
  ul.weeks li{border-top:1px solid var(--line2)}
  ul.weeks li:first-child{border-top:none}
  ul.weeks button{width:100%;text-align:left;border:none;background:none;border-radius:0;padding:12px 4px;display:flex;justify-content:space-between;gap:12px;align-items:baseline}
  ul.weeks button:hover{background:var(--surface2)}
  ul.weeks .wk{font-family:"IBM Plex Mono",monospace;font-weight:500}
  ul.weeks .meta{font-size:12px;color:var(--ink3);text-align:right}
  .empty{color:var(--ink3);font-size:13px;padding:18px 0;text-align:center}
  .howto ol{margin:0;padding-left:20px;color:var(--ink2);font-size:13.5px}
  .howto li{margin-bottom:6px}
  h3.mini{font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--ink3);font-weight:500;margin:22px 0 8px}
</style>
</head>
<body>
<div class="wrap">
  <a class="back" href="/admin">&larr; Admin</a>
  <header class="top">
    <div>
      <div class="eyebrow">Straight-in</div>
      <h1>Week Drop</h1>
      <p class="sub">Paste Monday's campaign-report links. Each week is filed under its week number, and the report IDs go straight onto the matching companies so Network and Engage pull fresh numbers.</p>
    </div>
    <div class="chip">
      <div class="k">Current week</div>
      <div class="v" id="chipWeek">&mdash;</div>
      <div class="d" id="chipDates">&mdash;</div>
    </div>
  </header>

  <div class="grid">
    <section class="panel">
      <div class="head"><h2>Paste this week's links</h2><span class="status" id="count"></span></div>
      <div class="body">
        <div style="margin-bottom:14px;max-width:210px">
          <label class="field" for="weekDate">Any date in the week</label>
          <input type="date" id="weekDate">
        </div>
        <label class="field" for="paste">Links &mdash; one per line</label>
        <textarea id="paste" spellcheck="false" placeholder="Enzym - https://prospecthub.straight-in.com/r/campaign-report/crp_..."></textarea>
        <div class="actions">
          <button class="primary" id="save">Save week &amp; update companies</button>
          <button id="clear">Clear</button>
          <span class="status" id="status"></span>
        </div>

        <div id="resultWrap" style="display:none">
          <h3 class="mini">Result</h3>
          <div class="tablewrap">
            <table><thead><tr><th>Campaign</th><th>Company</th><th>Report ID</th><th></th></tr></thead>
            <tbody id="result"></tbody></table>
          </div>
        </div>

        <div class="howto">
          <h3 class="mini">How this works</h3>
          <ol>
            <li>The week is stored under its own week number &mdash; nothing overwrites an earlier week.</li>
            <li>Every campaign that matches a company has its report ID written immediately.</li>
            <li>Campaigns with no company on the platform are kept with the week and attach as soon as the company exists.</li>
          </ol>
        </div>
      </div>
    </section>

    <section class="panel">
      <div class="head"><h2>Weeks on file</h2><span class="status" id="histCount"></span></div>
      <div class="body" style="padding:6px 18px 12px">
        <ul class="weeks" id="history"></ul>
        <div class="empty" id="histEmpty">No weeks saved yet.</div>
      </div>
    </section>
  </div>
</div>

<script>
(function(){
  var MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function isoParts(d){var t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));var day=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-day);var y=t.getUTCFullYear();var j=new Date(Date.UTC(y,0,1));return{year:y,week:Math.ceil(((t-j)/86400000+1)/7)};}
  function weekKey(d){var p=isoParts(d);return p.year+'-W'+(p.week<10?'0'+p.week:String(p.week));}
  function monday(d){var t=new Date(d.getFullYear(),d.getMonth(),d.getDate());var day=t.getDay()||7;t.setDate(t.getDate()-(day-1));return t;}
  function range(d){var m=monday(d);var s=new Date(m.getFullYear(),m.getMonth(),m.getDate()+6);return m.getDate()+' '+MONTHS[m.getMonth()]+' – '+s.getDate()+' '+MONTHS[s.getMonth()]+' '+s.getFullYear();}
  function isoDate(d){var m=d.getMonth()+1,day=d.getDate();return d.getFullYear()+'-'+(m<10?'0'+m:m)+'-'+(day<10?'0'+day:day);}
  function $(id){return document.getElementById(id);}

  var today=new Date();
  $('weekDate').value=isoDate(today);
  $('chipWeek').textContent=weekKey(today);
  $('chipDates').textContent=range(today);

  function countLinks(){
    var n=0,lines=$('paste').value.split(/\\r?\\n/);
    for(var i=0;i<lines.length;i++){if(/crp_[A-Za-z0-9_-]+/.test(lines[i]))n++;}
    $('count').textContent=n?n+' link'+(n===1?'':'s')+' ready':'';
    $('save').disabled=!n;
    return n;
  }
  $('paste').addEventListener('input',countLinks);
  $('clear').addEventListener('click',function(){$('paste').value='';$('status').textContent='';$('status').className='status';$('resultWrap').style.display='none';countLinks();});
  countLinks();

  function pill(status){
    var s=document.createElement('span');
    if(status==='updated'){s.className='pill up';s.textContent='updated';}
    else if(status==='unchanged'){s.className='pill same';s.textContent='already current';}
    else{s.className='pill none';s.textContent='no company yet';}
    return s;
  }

  function showResult(week,summary){
    var tb=$('result');tb.innerHTML='';
    (week.entries||[]).forEach(function(e){
      var tr=document.createElement('tr');
      var a=document.createElement('td');a.textContent=e.label;tr.appendChild(a);
      var b=document.createElement('td');
      if(e.companyKey){var sp=document.createElement('span');sp.className='mono';sp.textContent=e.companyKey;b.appendChild(sp);}
      else{b.textContent='—';}
      tr.appendChild(b);
      var cc=document.createElement('td');cc.className='mono id';cc.textContent=e.reportId;tr.appendChild(cc);
      var d=document.createElement('td');d.appendChild(pill(e.status));tr.appendChild(d);
      tb.appendChild(tr);
    });
    $('resultWrap').style.display='';
    var msg=week.weekKey+' saved — '+summary.updated+' compan'+(summary.updated===1?'y':'ies')+' updated';
    if(summary.unchanged)msg+=', '+summary.unchanged+' already current';
    if(summary.unmatched)msg+=', '+summary.unmatched+' with no company yet';
    $('status').className='status';$('status').textContent=msg+'.';
  }

  $('save').addEventListener('click',function(){
    if(!countLinks())return;
    $('save').disabled=true;
    $('status').className='status';$('status').textContent='Saving…';
    fetch('/api/straightin/weeks',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({raw:$('paste').value,date:$('weekDate').value})})
      .then(function(r){return r.json().then(function(j){return{ok:r.ok,j:j};});})
      .then(function(res){
        if(!res.ok||res.j.error){throw new Error(res.j.error||'Save failed');}
        showResult(res.j.week,res.j.summary);
        loadHistory();
      })
      .catch(function(e){$('status').className='status err';$('status').textContent=e.message;})
      .then(function(){$('save').disabled=false;});
  });

  function loadHistory(){
    fetch('/api/straightin/weeks').then(function(r){return r.json();}).then(function(j){
      var ul=$('history');ul.innerHTML='';
      var weeks=j.weeks||[];
      if(!weeks.length){$('histEmpty').style.display='';$('histCount').textContent='';return;}
      $('histEmpty').style.display='none';
      $('histCount').textContent=weeks.length+' saved';
      weeks.forEach(function(w){
        var li=document.createElement('li');
        var b=document.createElement('button');
        var l=document.createElement('span');l.className='wk';l.textContent=w.weekKey;
        var r=document.createElement('span');r.className='meta';
        var n=(w.entries||[]).length;
        r.textContent=(w.range||'')+' · '+n+' campaign'+(n===1?'':'s');
        b.appendChild(l);b.appendChild(r);
        b.addEventListener('click',function(){
          $('paste').value=w.raw||'';
          if(w.mondayDate)$('weekDate').value=w.mondayDate;
          countLinks();
          showResult(w,{updated:0,unchanged:0,unmatched:0});
          $('status').className='status';
          $('status').textContent='Showing '+w.weekKey+' as it was saved. Press save to re-apply it.';
          window.scrollTo({top:0,behavior:'smooth'});
        });
        li.appendChild(b);ul.appendChild(li);
      });
    }).catch(function(){$('histEmpty').textContent='Saved weeks could not be loaded.';});
  }
  loadHistory();
})();
</script>
</body>
</html>
`

// ---------------------------------------------------------------------------
// Straight-in weekly report IDs
// StraightIn rotates every campaign's report id each week. Monday's list is
// pasted at /straightin: each week is filed under its ISO week number and the
// ids are written straight onto the matching companies, so Network and Engage
// pull fresh numbers without anyone editing companies one by one.
// ---------------------------------------------------------------------------

const STRAIGHTIN_ALIASES: Record<string, string> = {
  'enzym': 'enzymicals-ag',
  'enzymicals': 'enzymicals-ag',
  'phitech': 'phitech-bioinformatics',
  'urban': 'urban-factory',
  'mab': 'mabsilico',
  'valos': 'valos',
  'altavia alexandre': 'altavia-alexandre',
  'altavia alex': 'altavia-alexandre',
  'altavia anne': 'altavia',
  'altavia': 'altavia',
  'apm': 'apm-music',
  'finance steve': 'finance-montreal',
  'finance noza': 'finance-montreal-noza',
}

function siNorm(s: any): string {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '')
}

function siIsoWeek(d: Date): { year: number; week: number } {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()))
  const day = t.getUTCDay() || 7
  t.setUTCDate(t.getUTCDate() + 4 - day)
  const year = t.getUTCFullYear()
  const jan1 = new Date(Date.UTC(year, 0, 1))
  const week = Math.ceil(((t.getTime() - jan1.getTime()) / 86400000 + 1) / 7)
  return { year, week }
}

function siMonday(d: Date): Date {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()))
  const day = t.getUTCDay() || 7
  t.setUTCDate(t.getUTCDate() - (day - 1))
  return t
}

function siIsoDate(d: Date): string {
  return d.toISOString().slice(0, 10)
}

function siWeekKey(d: Date): string {
  const p = siIsoWeek(d)
  return p.year + '-W' + (p.week < 10 ? '0' + p.week : String(p.week))
}

const SI_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function siRange(d: Date): string {
  const mon = siMonday(d)
  const sun = new Date(mon.getTime() + 6 * 86400000)
  return mon.getUTCDate() + ' ' + SI_MONTHS[mon.getUTCMonth()] + ' – ' +
    sun.getUTCDate() + ' ' + SI_MONTHS[sun.getUTCMonth()] + ' ' + sun.getUTCFullYear()
}

function siParse(raw: string): any[] {
  const out: any[] = []
  const lines = String(raw || '').split(/\r?\n/)
  for (const line of lines) {
    const t = line.trim()
    if (!t) continue
    const m = t.match(/https?:\/\/\S+/)
    if (!m || m.index === undefined) continue
    const url = m[0].replace(/[),.]+$/, '')
    const id = url.match(/crp_[A-Za-z0-9_\-]+/)
    if (!id) continue
    let label = t.slice(0, m.index).replace(/[\s\-–—:|]+$/, '').trim()
    if (!label) label = id[0]
    out.push({ label, url, reportId: id[0] })
  }
  return out
}

function siResolveCompany(label: string, companies: any[]): string | null {
  const n = siNorm(label)
  if (!n) return null
  const byKey: Record<string, any> = {}
  for (const co of companies) byKey[co.key] = co

  for (const alias of Object.keys(STRAIGHTIN_ALIASES)) {
    const a = siNorm(alias)
    if (n.indexOf(a) === 0 || a.indexOf(n) === 0) {
      const target = STRAIGHTIN_ALIASES[alias]
      if (byKey[target]) return target
    }
  }

  const hits = companies.filter((co: any) => {
    const k = siNorm(co.key), nm = siNorm(co.name)
    return (k && (k.indexOf(n) === 0 || n.indexOf(k) === 0)) ||
           (nm && (nm.indexOf(n) === 0 || n.indexOf(nm) === 0))
  })
  return hits.length === 1 ? hits[0].key : null
}

// Every stored week, newest first.
app.get('/api/straightin/weeks', async (c) => {
  try {
    const list = await c.env.COMPANIES_KV.list({ prefix: 'straightin:week:' })
    const weeks: any[] = []
    for (const item of list.keys) {
      const raw = await c.env.COMPANIES_KV.get(item.name)
      if (raw) weeks.push(JSON.parse(raw))
    }
    weeks.sort((a, b) => String(b.weekKey).localeCompare(String(a.weekKey)))
    return c.json({ weeks, count: weeks.length })
  } catch (err) {
    return c.json({ error: 'Failed to load saved weeks' }, 500)
  }
})

// One stored week.
app.get('/api/straightin/weeks/:weekKey', async (c) => {
  try {
    const raw = await c.env.COMPANIES_KV.get('straightin:week:' + c.req.param('weekKey'))
    if (!raw) return c.json({ error: 'Week not found' }, 404)
    return c.json({ week: JSON.parse(raw) })
  } catch (err) {
    return c.json({ error: 'Failed to load week' }, 500)
  }
})

// Save a pasted week and apply its report ids to the matching companies.
app.post('/api/straightin/weeks', async (c) => {
  try {
    const body = await c.req.json()
    const raw = String(body.raw || '')
    const parsed = siParse(raw)
    if (!parsed.length) {
      return c.json({ error: 'No campaign report links found in that text. Each line needs a campaign name and its prospecthub link.' }, 400)
    }

    const ref = body.date ? new Date(String(body.date) + 'T12:00:00Z') : new Date()
    if (isNaN(ref.getTime())) return c.json({ error: 'That date could not be read.' }, 400)

    const weekKey = siWeekKey(ref)
    const mon = siMonday(ref)
    const sun = new Date(mon.getTime() + 6 * 86400000)

    const companies = await getAllCompanies(c.env.COMPANIES_KV, true)
    const entries: any[] = []
    let updated = 0, unchanged = 0, unmatched = 0

    for (const e of parsed) {
      const key = siResolveCompany(e.label, companies)
      if (!key) {
        unmatched++
        entries.push({ ...e, companyKey: null, previous: null, status: 'no-company' })
        continue
      }
      const existing = companies.find((co: any) => co.key === key) || { key }
      const previous = existing.straightInReportId || ''
      if (previous === e.reportId) {
        unchanged++
        entries.push({ ...e, companyKey: key, previous, status: 'unchanged' })
        continue
      }
      const next = { ...existing, key, straightInReportId: e.reportId }
      await c.env.COMPANIES_KV.put('company:' + key, JSON.stringify(next))
      existing.straightInReportId = e.reportId
      updated++
      entries.push({ ...e, companyKey: key, previous, status: 'updated' })
    }

    const week = {
      weekKey,
      mondayDate: siIsoDate(mon),
      sundayDate: siIsoDate(sun),
      range: siRange(ref),
      savedAt: new Date().toISOString(),
      raw,
      entries,
    }
    await c.env.COMPANIES_KV.put('straightin:week:' + weekKey, JSON.stringify(week))

    return c.json({ success: true, week, summary: { updated, unchanged, unmatched, total: entries.length } })
  } catch (err: any) {
    return c.json({ error: 'Failed to save week: ' + (err && err.message ? err.message : 'unknown error') }, 500)
  }
})

// The paste page.
app.get('/straightin', (c) => {
  return c.html(STRAIGHTIN_PAGE)
})

app.get('/admin', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Admin Panel - Gershon CRM</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <style>
            body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
        </style>
    </head>
    <body class="bg-gradient-to-br from-gray-50 to-blue-50 min-h-screen">
        <!-- Header -->
        <div class="bg-white shadow-lg border-b-4 border-blue-600">
            <div class="max-w-7xl mx-auto px-6 py-4">
                <div class="flex items-center justify-between">
                    <div class="flex items-center space-x-4">
                        <div class="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg">
                            <i class="fas fa-shield-alt mr-2"></i>
                            <span class="font-bold">ADMIN PANEL</span>
                        </div>
                        <h1 class="text-2xl font-bold text-gray-800">Company Management</h1>
                    </div>
                    <div class="flex items-center space-x-4">
                        <span class="text-sm text-gray-600">Version <strong>${__APP_VERSION__}</strong></span>
                        <a href="/" class="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-all">
                            <i class="fas fa-arrow-left mr-2"></i>
                            Back to Dashboard
                        </a>
                    </div>
                </div>
            </div>
        </div>

        <div class="max-w-7xl mx-auto px-6 py-8">
            <!-- Streak API Health + Key Management -->
            <div class="bg-white rounded-lg shadow-lg p-8 mb-8 border-l-4 border-red-500">
                <div class="flex items-center justify-between mb-4">
                    <h2 class="text-2xl font-bold text-gray-800 flex items-center">
                        <i class="fas fa-key text-red-600 mr-3"></i>
                        Streak API Key Management
                    </h2>
                    <div id="streak-health" class="flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 text-gray-500 text-sm">
                        <i class="fas fa-spinner fa-spin"></i> Checking API...
                    </div>
                </div>
                <p class="text-gray-600 mb-4">Manage the Streak API key. Enter your key from Streak Settings &rarr; Integrations &rarr; API.</p>

                <!-- Google Sign-In (disabled — direct key entry enabled) -->
                <!--
                <div id="google-signin-section">
                    <div id="g_id_onload"
                        data-client_id="${c.env.GOOGLE_CLIENT_ID || '122652289881-c1tl6o48nvebuskflujembp28qfgvv36.apps.googleusercontent.com'}"
                        data-callback="handleGoogleSignIn"
                        data-auto_prompt="false">
                    </div>
                    <div class="g_id_signin"
                        data-type="standard"
                        data-size="large"
                        data-theme="outline"
                        data-text="sign_in_with"
                        data-shape="rectangular"
                        data-logo_alignment="left">
                    </div>
                    <div id="signin-status" class="mt-3 text-sm text-gray-500"></div>
                </div>
                -->

                <!-- Key Management (visible by default — no sign-in required) -->
                <div id="streak-key-section" class="mt-6 pt-6 border-t border-gray-200">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-lg font-semibold text-gray-700">Current Key Status</h3>
                        <div id="streak-key-status">
                            <span class="text-gray-400">Checking...</span>
                        </div>
                    </div>
                    <div class="flex gap-3">
                        <input type="password" id="streak-key-input" placeholder="Enter new Streak API key (e.g., strk_...)"
                            class="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 font-mono text-sm" />
                        <button id="streak-key-save" onclick="saveStreakKey()"
                            class="px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg font-semibold hover:from-red-600 hover:to-red-700 transition-all shadow-lg">
                            <i class="fas fa-save mr-2"></i>Save Key
                        </button>
                    </div>
                    <div id="streak-key-message" class="mt-2 text-sm"></div>
                </div>
            </div>

            <!-- <script src="https://accounts.google.com/gsi/client" async defer></script> -->
            <script>
                // Auto-check Streak API health on page load
                (function checkStreakHealth() {
                    fetch('/api/admin/streak-health')
                    .then(function(r) { return r.json(); })
                    .then(function(data) {
                        var el = document.getElementById('streak-health');
                        if (data.ok) {
                            el.className = 'flex items-center gap-2 px-4 py-2 rounded-full bg-green-100 text-green-700 text-sm font-medium';
                            el.innerHTML = '<i class="fas fa-check-circle text-green-600"></i> API Connected (' + data.latency + 'ms) \u2014 ' + data.email;
                        } else {
                            el.className = 'flex items-center gap-2 px-4 py-2 rounded-full bg-red-100 text-red-700 text-sm font-medium';
                            el.innerHTML = '<i class="fas fa-times-circle text-red-600"></i> API Error: ' + (data.error || 'Connection failed');
                        }
                    })
                    .catch(function() {
                        var el = document.getElementById('streak-health');
                        el.className = 'flex items-center gap-2 px-4 py-2 rounded-full bg-red-100 text-red-700 text-sm font-medium';
                        el.innerHTML = '<i class="fas fa-times-circle text-red-600"></i> Cannot reach server';
                    });
                })();

                // Google Sign-In disabled — direct key entry enabled
                // var googleIdToken = null;

                // function handleGoogleSignIn(response) {
                //     googleIdToken = response.credential;
                //     var statusEl = document.getElementById('signin-status');
                //     statusEl.innerHTML = '<span class="text-yellow-600"><i class="fas fa-spinner fa-spin mr-1"></i>Verifying...</span>';
                //
                //     fetch('/api/admin/verify-google', {
                //         method: 'POST',
                //         headers: { 'Content-Type': 'application/json' },
                //         body: JSON.stringify({ token: googleIdToken })
                //     })
                //     .then(function(r) { return r.json(); })
                //     .then(function(data) {
                //         if (data.authorized) {
                //             statusEl.innerHTML = '<span class="text-green-600"><i class="fas fa-check-circle mr-1"></i>Signed in as ' + data.email + '</span>';
                //             document.getElementById('streak-key-section').style.display = 'block';
                //             loadStreakKeyStatus();
                //         } else {
                //             statusEl.innerHTML = '<span class="text-red-600"><i class="fas fa-times-circle mr-1"></i>Access denied for ' + (data.email || 'this account') + '</span>';
                //             googleIdToken = null;
                //         }
                //     })
                //     .catch(function() {
                //         statusEl.innerHTML = '<span class="text-red-600">Verification failed. Try again.</span>';
                //         googleIdToken = null;
                //     });
                // }

                // Load key status immediately (no sign-in required)
                loadStreakKeyStatus();

                function loadStreakKeyStatus() {
                    fetch('/api/admin/streak-key/status')
                    .then(function(r) { return r.json(); })
                    .then(function(data) {
                        var el = document.getElementById('streak-key-status');
                        if (data.configured) {
                            var sourceNote = data.source === 'env' ? ' <span class="text-yellow-600 text-xs">(env var)</span>' : ' <span class="text-green-600 text-xs">(encrypted in KV)</span>';
                            el.innerHTML = '<span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800"><i class="fas fa-check mr-1"></i>Configured</span>' + sourceNote + '<br/><span class="text-gray-500 font-mono text-sm mt-1 inline-block">' + data.maskedKey + '</span>';
                        } else {
                            el.innerHTML = '<span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800"><i class="fas fa-times mr-1"></i>Not configured</span>';
                        }
                    })
                    .catch(function() {
                        document.getElementById('streak-key-status').innerHTML = '<span class="text-red-600">Failed to check</span>';
                    });
                }

                function saveStreakKey() {
                    var keyInput = document.getElementById('streak-key-input');
                    var key = keyInput.value.trim();
                    if (!key) { alert('Please enter a Streak API key.'); return; }
                    var msgEl = document.getElementById('streak-key-message');
                    var saveBtn = document.getElementById('streak-key-save');
                    saveBtn.disabled = true;
                    saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Saving...';
                    msgEl.innerHTML = '';

                    fetch('/api/admin/streak-key', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ key: key })
                    })
                    .then(function(r) { return r.json(); })
                    .then(function(data) {
                        saveBtn.disabled = false;
                        saveBtn.innerHTML = '<i class="fas fa-save mr-2"></i>Save Key';
                        if (data.success) {
                            msgEl.innerHTML = '<span class="text-green-600"><i class="fas fa-check-circle mr-1"></i>Key saved and encrypted successfully!</span>';
                            keyInput.value = '';
                            loadStreakKeyStatus();
                        } else {
                            msgEl.innerHTML = '<span class="text-red-600"><i class="fas fa-exclamation-circle mr-1"></i>' + (data.error || 'Unknown error') + '</span>';
                        }
                    })
                    .catch(function() {
                        saveBtn.disabled = false;
                        saveBtn.innerHTML = '<i class="fas fa-save mr-2"></i>Save Key';
                        msgEl.innerHTML = '<span class="text-red-600">Network error. Please try again.</span>';
                    });
                }
            </script>

            <!-- Stats Overview -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div class="bg-white rounded-lg shadow-lg p-6 border-l-4 border-blue-500">
                    <div class="flex items-center justify-between">
                        <div>
                            <p class="text-sm text-gray-600 font-medium">Total Companies</p>
                            <p id="total-companies" class="text-3xl font-bold text-gray-800 mt-1">-</p>
                        </div>
                        <div class="bg-blue-100 p-4 rounded-lg">
                            <i class="fas fa-building text-blue-600 text-2xl"></i>
                        </div>
                    </div>
                </div>
                
                <div class="bg-white rounded-lg shadow-lg p-6 border-l-4 border-green-500">
                    <div class="flex items-center justify-between">
                        <div>
                            <p class="text-sm text-gray-600 font-medium">Configured</p>
                            <p id="configured-companies" class="text-3xl font-bold text-gray-800 mt-1">-</p>
                        </div>
                        <div class="bg-green-100 p-4 rounded-lg">
                            <i class="fas fa-check-circle text-green-600 text-2xl"></i>
                        </div>
                    </div>
                </div>
                
                <div class="bg-white rounded-lg shadow-lg p-6 border-l-4 border-yellow-500">
                    <div class="flex items-center justify-between">
                        <div>
                            <p class="text-sm text-gray-600 font-medium">Needs Setup</p>
                            <p id="needs-setup-companies" class="text-3xl font-bold text-gray-800 mt-1">-</p>
                        </div>
                        <div class="bg-yellow-100 p-4 rounded-lg">
                            <i class="fas fa-exclamation-triangle text-yellow-600 text-2xl"></i>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Add New Company Form -->
            <div class="bg-white rounded-lg shadow-lg p-8 mb-8">
                <h2 class="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                    <i class="fas fa-plus-circle text-green-600 mr-3"></i>
                    Add New Company
                </h2>
                
                <form id="add-company-form" class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <!-- Company Name -->
                    <div class="md:col-span-2">
                        <label class="block text-sm font-semibold text-gray-700 mb-2">
                            Company Name <span class="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            id="company-name"
                            placeholder="e.g., Acme Corporation"
                            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            required
                        />
                    </div>



                    <!-- Streak Pipeline Key (ENGAGE) -->
                    <div class="md:col-span-2">
                        <label class="block text-sm font-semibold text-gray-700 mb-2">
                            <i class="fas fa-handshake text-green-600 mr-1"></i>
                            ENGAGE — Streak pipeline link or key <span class="text-gray-400 font-normal">(can be added later)</span>
                        </label>
                        <textarea
                            id="pipeline-key"
                            rows="2"
                            placeholder="https://www.streak.com/a/pipelines/… or agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlh..."
                            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 font-mono text-sm"
                        ></textarea>
                    </div>

                    <!-- NETWORK URL -->
                    <div class="md:col-span-2">
                        <label class="block text-sm font-semibold text-gray-700 mb-2">
                            <i class="fas fa-users text-blue-600 mr-1"></i>
                            NETWORK — Google Sheets Link
                        </label>
                        <input
                            type="url"
                            id="network-url"
                            placeholder="https://docs.google.com/spreadsheets/..."
                            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                        />
                    </div>

                    <!-- PROMOTE URL -->
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-2">
                            <i class="fas fa-bullhorn text-yellow-600 mr-1"></i>
                            PROMOTE URL
                        </label>
                        <input
                            type="url"
                            id="promote-url"
                            placeholder="https://..."
                            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 font-mono text-sm"
                        />
                    </div>

                    <!-- Notion OnBoarding -->
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-2">
                            <i class="fas fa-book text-purple-600 mr-1"></i>
                            OnBoarding — Notion Link
                        </label>
                        <input
                            type="url"
                            id="notion-url"
                            placeholder="https://notion.so/..."
                            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-mono text-sm"
                        />
                    </div>

                    <!-- Buttons -->
                    <div class="md:col-span-2 flex space-x-4">
                        <button 
                            type="submit"
                            class="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-green-600 hover:to-green-700 transition-all shadow-lg"
                        >
                            <i class="fas fa-plus-circle mr-2"></i>
                            Add Company
                        </button>
                        <button 
                            type="reset"
                            class="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-all"
                        >
                            <i class="fas fa-undo mr-2"></i>
                            Reset
                        </button>
                    </div>
                </form>

                <!-- Message Display -->
                <div id="form-message" class="hidden mt-6"></div>
            </div>

            <!-- Companies List -->
            <div class="bg-white rounded-lg shadow-lg p-8">
                <h2 class="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                    <i class="fas fa-list text-blue-600 mr-3"></i>
                    All Companies
                </h2>
                
                <div id="companies-list" class="space-y-4">
                    <!-- Companies will be loaded here -->
                    <p class="text-gray-500 text-center py-8">Loading companies...</p>
                </div>
            </div>
        </div>

        <script>
            // Load companies on page load
            let companies = {};

            async function loadCompanies() {
                try {
                    const response = await fetch('/api/companies?includeArchived=true');
                    const data = await response.json();
                    companies = {};
                    
                    // Convert array to object
                    data.companies.forEach(company => {
                        companies[company.key] = company;
                    });

                    // Update stats
                    document.getElementById('total-companies').textContent = data.count;
                    
                    let configured = 0;
                    let needsSetup = 0;
                    
                    data.companies.forEach(company => {
                        if (company.url || (company.sources && (company.sources.promote || company.sources.network || company.sources.engage))) {
                            configured++;
                        } else {
                            needsSetup++;
                        }
                    });
                    
                    document.getElementById('configured-companies').textContent = configured;
                    document.getElementById('needs-setup-companies').textContent = needsSetup;

                    // Display companies
                    displayCompanies(data.companies);
                } catch (error) {
                    console.error('Error loading companies:', error);
                    showMessage('error', 'Failed to load companies: ' + error.message);
                }
            }

            function companyCard(company, isArchived) {
                const sources = company.sources || {};
                const cardStyle = isArchived ? 'border-gray-200 bg-gray-50 opacity-75' : 'border-gray-200 hover:shadow-lg';
                const nameBadge = isArchived ? '<span class="ml-2 text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full font-normal">Archived</span>' : '';
                const iconColor = isArchived ? 'text-gray-400' : 'text-blue-600';
                return \`
                <div class="border rounded-lg p-6 transition-all \${cardStyle}">
                    <div class="flex items-start justify-between mb-4">
                        <div class="flex-1">
                            <h3 class="text-lg font-bold text-gray-800 mb-3">
                                <i class="fas fa-building \${iconColor} mr-2"></i>
                                \${company.name}\${nameBadge}
                            </h3>
                            <div class="mb-3">
                                <span class="text-gray-600 font-medium text-sm">Key:</span>
                                <code class="ml-2 bg-gray-100 px-2 py-1 rounded text-xs font-mono">\${company.key}</code>
                            </div>
                            <div class="space-y-2 mt-4">
                                <h4 class="text-sm font-semibold text-gray-700 mb-2">Data Sources:</h4>
                                <div class="flex items-start space-x-2 text-sm">
                                    <i class="fas fa-bullhorn text-yellow-600 mt-0.5"></i>
                                    <div class="flex-1"><span class="font-medium text-gray-700">PROMOTE:</span>
                                        \${sources.promote ? \`<a href="\${sources.promote}" target="_blank" class="text-blue-600 hover:underline text-xs ml-2 break-all">\${sources.promote.substring(0,50)}...</a>\` : '<span class="text-gray-400 text-xs ml-2">Not configured</span>'}
                                    </div>
                                </div>
                                <div class="flex items-start space-x-2 text-sm">
                                    <i class="fas fa-users text-blue-600 mt-0.5"></i>
                                    <div class="flex-1"><span class="font-medium text-gray-700">NETWORK:</span>
                                        \${sources.network ? \`<a href="\${sources.network}" target="_blank" class="text-blue-600 hover:underline text-xs ml-2 break-all">\${sources.network.substring(0,50)}...</a>\` : '<span class="text-gray-400 text-xs ml-2">Not configured</span>'}
                                        \${company.networkSheetGid ? \`<span class="text-gray-500 text-xs ml-2">(GID: \${company.networkSheetGid})</span>\` : ''}
                                    </div>
                                </div>
                                <div class="flex items-start space-x-2 text-sm">
                                    <i class="fas fa-handshake text-green-600 mt-0.5"></i>
                                    <div class="flex-1"><span class="font-medium text-gray-700">ENGAGE:</span>
                                        \${sources.engage || company.url ? \`<a href="\${sources.engage || company.url}" target="_blank" class="text-blue-600 hover:underline text-xs ml-2 break-all">\${(sources.engage || company.url).substring(0,50)}...</a>\` : '<span class="text-gray-400 text-xs ml-2">Not configured</span>'}
                                    </div>
                                </div>
                                <div class="flex items-start space-x-2 text-sm">
                                    <i class="fas fa-key text-purple-600 mt-0.5"></i>
                                    <div class="flex-1"><span class="font-medium text-gray-700">Pipeline Key:</span>
                                        <code class="text-xs ml-2 bg-gray-100 px-2 py-1 rounded break-all">\${company.pipelineKey || 'Not set'}</code>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="ml-6 flex flex-col space-y-2">
                            \${!isArchived ? \`
                            <a href="/?company=\${company.key}" class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all text-sm text-center whitespace-nowrap">
                                <i class="fas fa-external-link-alt mr-1"></i>View
                            </a>
                            <button onclick="openEditModal('\${company.key}')" class="px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-all text-sm whitespace-nowrap">
                                <i class="fas fa-pencil-alt mr-1"></i>Edit
                            </button>
                            <button onclick="archiveCompany('\${company.key}', '\${company.name}')" class="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-all text-sm whitespace-nowrap">
                                <i class="fas fa-archive mr-1"></i>Archive
                            </button>
                            \` : \`
                            <button onclick="openEditModal('\${company.key}')" class="px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-all text-sm whitespace-nowrap">
                                <i class="fas fa-pencil-alt mr-1"></i>Edit
                            </button>
                            <button onclick="restoreCompany('\${company.key}', '\${company.name}')" class="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all text-sm whitespace-nowrap">
                                <i class="fas fa-undo mr-1"></i>Restore
                            </button>
                            \`}
                        </div>
                    </div>
                </div>\`;
            }

            function displayCompanies(companiesList) {
                const container = document.getElementById('companies-list');
                const active = companiesList.filter(c => !c.archived);
                const archived = companiesList.filter(c => c.archived);

                let html = '';

                if (active.length === 0 && archived.length === 0) {
                    container.innerHTML = '<p class="text-gray-500 text-center py-8">No companies found</p>';
                    return;
                }

                // Active section
                html += \`<div class="mb-2">
                    <h3 class="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
                        <i class="fas fa-circle text-green-500 mr-2 text-xs"></i>Active Clients (\${active.length})
                    </h3>
                    <div class="space-y-4">\${active.map(c => companyCard(c, false)).join('')}</div>
                </div>\`;

                // Archived section (collapsible)
                if (archived.length > 0) {
                    html += \`<div class="mt-8">
                        <button onclick="toggleArchived()" class="flex items-center text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 hover:text-gray-700">
                            <i class="fas fa-circle text-gray-400 mr-2 text-xs"></i>
                            Archived Clients (\${archived.length})
                            <i id="archived-chevron" class="fas fa-chevron-down ml-2 text-xs transition-transform"></i>
                        </button>
                        <div id="archived-section" class="hidden space-y-4">
                            \${archived.map(c => companyCard(c, true)).join('')}
                        </div>
                    </div>\`;
                }

                container.innerHTML = html;
            }

            function toggleArchived() {
                const section = document.getElementById('archived-section');
                const chevron = document.getElementById('archived-chevron');
                const hidden = section.classList.toggle('hidden');
                chevron.style.transform = hidden ? '' : 'rotate(180deg)';
            }

            // Archive Company Function
            async function archiveCompany(companyKey, companyName) {
                if (!confirm(\`Archive "\${companyName}"?\\n\\nThe client will be hidden from the dashboard and overview but all data is preserved. You can restore them at any time.\`)) return;
                try {
                    const response = await fetch(\`/api/companies/\${companyKey}\`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ archived: true })
                    });
                    const data = await response.json();
                    if (data.success) {
                        // Update local state immediately — do NOT re-fetch from KV
                        // (KV has eventual consistency and would return stale data)
                        if (companies[companyKey]) companies[companyKey].archived = true;
                        displayCompanies(Object.values(companies));
                        // Auto-expand the archived section so user sees the move
                        const section = document.getElementById('archived-section');
                        const chevron = document.getElementById('archived-chevron');
                        if (section && section.classList.contains('hidden')) {
                            section.classList.remove('hidden');
                            if (chevron) chevron.style.transform = 'rotate(180deg)';
                        }
                        showMessage('success', \`"\${companyName}" archived. Visible in the Archived section below — data fully preserved.\`);
                    } else {
                        showMessage('error', data.error || 'Failed to archive company');
                    }
                } catch (err) {
                    showMessage('error', 'Network error: ' + err.message);
                }
            }

            // Restore Company Function
            async function restoreCompany(companyKey, companyName) {
                try {
                    const response = await fetch(\`/api/companies/\${companyKey}\`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ archived: false })
                    });
                    const data = await response.json();
                    if (data.success) {
                        // Update local state immediately — do NOT re-fetch from KV
                        if (companies[companyKey]) companies[companyKey].archived = false;
                        displayCompanies(Object.values(companies));
                        showMessage('success', \`"\${companyName}" restored and now visible in the dashboard and overview.\`);
                    } else {
                        showMessage('error', data.error || 'Failed to restore company');
                    }
                } catch (err) {
                    showMessage('error', 'Network error: ' + err.message);
                }
            }

            // Handle form submission
            document.getElementById('add-company-form').addEventListener('submit', async (e) => {
                e.preventDefault();

                const name = document.getElementById('company-name').value.trim();
                const pipelineKey = document.getElementById('pipeline-key').value.trim();
                const networkUrl = document.getElementById('network-url').value.trim();
                const promoteUrl = document.getElementById('promote-url').value.trim();
                const notionUrl = document.getElementById('notion-url').value.trim();

                try {
                    const response = await fetch('/api/companies', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ name, pipelineKey, networkUrl, promoteUrl, notionUrl })
                    });
                    const data = await response.json();
                    if (data.success) {
                        showMessage('success', \`Company "\${name}" added successfully!\`);
                        loadCompanies();
                        e.target.reset();
                        document.getElementById('form-message').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                    } else {
                        showMessage('error', data.error || 'Failed to add company');
                    }
                } catch (err) {
                    showMessage('error', 'Network error: ' + err.message);
                }
            });

            function showMessage(type, message) {
                const messageEl = document.getElementById('form-message');
                messageEl.classList.remove('hidden');
                
                if (type === 'success') {
                    messageEl.className = 'bg-green-50 border-l-4 border-green-500 p-4 mt-6';
                    messageEl.innerHTML = \`
                        <div class="flex items-center">
                            <i class="fas fa-check-circle text-green-600 text-xl mr-3"></i>
                            <div>
                                <p class="text-sm font-semibold text-green-800">Success!</p>
                                <p class="text-sm text-green-700 mt-1">\${message}</p>
                            </div>
                        </div>
                    \`;
                    setTimeout(() => messageEl.classList.add('hidden'), 5000);
                } else {
                    messageEl.className = 'bg-red-50 border-l-4 border-red-500 p-4 mt-6';
                    messageEl.innerHTML = \`
                        <div class="flex items-center">
                            <i class="fas fa-exclamation-circle text-red-600 text-xl mr-3"></i>
                            <div>
                                <p class="text-sm font-semibold text-red-800">Error</p>
                                <p class="text-sm text-red-700 mt-1">\${message}</p>
                            </div>
                        </div>
                    \`;
                }
            }

            // ── Edit Company Modal ──────────────────────────────────────────
            function openEditModal(companyKey) {
                const company = companies[companyKey];
                if (!company) return;
                const sources = company.sources || {};

                document.getElementById('edit-modal-title').textContent = company.name;
                document.getElementById('modal-edit-name').value = company.name || '';
                document.getElementById('modal-edit-pipeline').value = company.pipelineKey || '';
                document.getElementById('modal-edit-promote').value = sources.promote || '';
                document.getElementById('modal-edit-network').value = sources.network || '';
                document.getElementById('modal-edit-engage').value = sources.engage || company.url || '';
                document.getElementById('modal-edit-key').value = companyKey;
                document.getElementById('modal-msg').classList.add('hidden');
                document.getElementById('edit-modal').classList.remove('hidden');
            }

            function closeEditModal() {
                document.getElementById('edit-modal').classList.add('hidden');
            }

            async function saveEditModal(e) {
                e.preventDefault();
                const key = document.getElementById('modal-edit-key').value;
                const name = document.getElementById('modal-edit-name').value.trim();
                const pipelineKey = document.getElementById('modal-edit-pipeline').value.trim();
                const promoteUrl = document.getElementById('modal-edit-promote').value.trim();
                const networkUrl = document.getElementById('modal-edit-network').value.trim();
                const engageUrl = document.getElementById('modal-edit-engage').value.trim();
                const btn = document.getElementById('modal-save-btn');
                btn.disabled = true;
                btn.textContent = 'Saving...';
                try {
                    const res = await fetch(\`/api/companies/\${key}\`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ name, pipelineKey, promoteUrl, networkUrl, engageUrl })
                    });
                    const data = await res.json();
                    if (data.success) {
                        companies[key] = { ...companies[key], name, pipelineKey, sources: { promote: promoteUrl, network: networkUrl, engage: engageUrl } };
                        displayCompanies(Object.values(companies));
                        closeEditModal();
                        showMessage('success', \`"\${name}" updated successfully.\`);
                    } else {
                        const msgEl = document.getElementById('modal-msg');
                        msgEl.textContent = data.error || 'Failed to save';
                        msgEl.classList.remove('hidden');
                    }
                } catch (err) {
                    const msgEl = document.getElementById('modal-msg');
                    msgEl.textContent = 'Network error: ' + err.message;
                    msgEl.classList.remove('hidden');
                } finally {
                    btn.disabled = false;
                    btn.textContent = 'Save Changes';
                }
            }

            // Load on page load
            loadCompanies();
        </script>

        <!-- Edit Company Modal — placed after script so onclick handlers can reference functions defined above -->
        <div id="edit-modal" onclick="if(event.target===this)closeEditModal()" class="hidden fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div class="bg-white rounded-xl shadow-2xl w-full max-w-lg">
                <div class="flex items-center justify-between px-6 py-4 border-b">
                    <h3 class="text-lg font-bold text-gray-800 flex items-center">
                        <i class="fas fa-pencil-alt text-indigo-600 mr-2"></i>
                        Edit: <span id="edit-modal-title" class="ml-2"></span>
                    </h3>
                    <button onclick="closeEditModal()" class="text-gray-400 hover:text-gray-600 text-xl font-bold">&times;</button>
                </div>
                <form onsubmit="saveEditModal(event)" class="px-6 py-5 space-y-4">
                    <input type="hidden" id="modal-edit-key" />
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1">Company Name</label>
                        <input id="modal-edit-name" type="text" required class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-400" />
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1">
                            <i class="fas fa-key text-purple-500 mr-1"></i>Streak Pipeline Key
                        </label>
                        <input id="modal-edit-pipeline" type="text" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono focus:ring-2 focus:ring-purple-400" placeholder="agxzfm1haWxmb29n..." />
                        <p class="text-xs text-gray-500 mt-1">Found in your Streak pipeline URL. Required for CRM data to load.</p>
                    </div>
                    <div class="border-t pt-3">
                        <p class="text-xs font-semibold text-gray-500 uppercase mb-3">Data Source URLs</p>
                        <div class="space-y-3">
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1"><i class="fas fa-bullhorn text-yellow-500 mr-1"></i>PROMOTE URL</label>
                                <input id="modal-edit-promote" type="url" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono focus:ring-2 focus:ring-yellow-400" placeholder="https://docs.google.com/spreadsheets/..." />
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1"><i class="fas fa-users text-blue-500 mr-1"></i>NETWORK URL</label>
                                <input id="modal-edit-network" type="url" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono focus:ring-2 focus:ring-blue-400" placeholder="https://docs.google.com/spreadsheets/..." />
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1"><i class="fas fa-handshake text-green-500 mr-1"></i>ENGAGE URL</label>
                                <input id="modal-edit-engage" type="url" class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono focus:ring-2 focus:ring-green-400" placeholder="https://..." />
                            </div>
                        </div>
                    </div>
                    <p id="modal-msg" class="hidden text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2"></p>
                    <div class="flex justify-end space-x-3 pt-2">
                        <button type="button" onclick="closeEditModal()" class="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">Cancel</button>
                        <button type="submit" id="modal-save-btn" class="px-5 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-semibold">Save Changes</button>
                    </div>
                </form>
            </div>
        </div>
    </div><!-- end ml-56 -->
    </body>
    </html>
  `)
})

// Overview Page — all clients at a glance
app.get('/overview', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <meta name="robots" content="noindex, nofollow">
        <title>Campaign Effectiveness — client.gershonCRM</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
        <style>
            body { font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; background: #f9f9f7; }
            /* Status palette — fixed, never themed. Paired with icon + label everywhere. */
            :root {
                --good: #0ca30c; --warn: #fab219; --crit: #d03b3b; --none: #c3c2b7;
                --good-ink: #006300; --warn-ink: #7a5300; --crit-ink: #a32a2a; --none-ink: #6b6a65;
                --good-wash: #e8f6e8; --warn-wash: #fdf3dc; --crit-wash: #fbeaea; --none-wash: #f1f1ee;
                --ink: #0b0b0b; --ink2: #52514e; --muted: #898781;
                --grid: #e1e0d9; --axis: #c3c2b7;
            }
            .skeleton { animation: pulse 1.5s cubic-bezier(0.4,0,0.6,1) infinite; background:#e5e7eb; border-radius:.375rem; }
            @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }
            .period-btn { transition: all .15s ease; cursor: pointer; }
            .period-btn.active { background:#fff; color:#1e40af; box-shadow:0 1px 4px rgba(0,0,0,.15); font-weight:700; }
            .nav-item { transition: background .15s ease; }
            .nav-item.active { background: rgba(255,255,255,.15); color:#fff; font-weight:600; }
            /* 2px surface gap between adjacent fills, never a border */
            .seg + .seg { margin-left: 2px; }
            .rowbar { transition: opacity .12s ease; }
            .cli-row:hover .rowbar { opacity: .85; }
            .tip { position: fixed; z-index: 60; pointer-events: none; background:#0b0b0b; color:#fff;
                   font-size:12px; line-height:1.35; padding:8px 10px; border-radius:8px; max-width:280px;
                   box-shadow:0 6px 20px rgba(0,0,0,.25); opacity:0; transition:opacity .1s ease; }
            .tip.on { opacity:1; }
            th.sortable { cursor:pointer; user-select:none; }
            th.sortable:hover { color:#0b0b0b; }
            .refetching { opacity:.45; transition:opacity .15s ease; }
            @media print { .no-print { display:none !important; } }
        </style>
    </head>
    <body class="min-h-screen">
    <div class="flex min-h-screen">

      <!-- ============ LEFT SIDEBAR ============ -->
      <div class="no-print w-60 shrink-0 bg-gradient-to-b from-blue-800 to-indigo-900">
      <aside class="w-60 text-white flex flex-col sticky top-0 h-screen">
        <div class="px-5 py-5 border-b border-white/10">
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center"><i class="fas fa-chart-line text-sm"></i></div>
            <div>
              <p class="font-bold text-sm leading-tight">client.gershonCRM</p>
              <p class="text-[10px] text-blue-200">v${__APP_VERSION__}</p>
            </div>
          </div>
        </div>

        <nav class="flex-1 overflow-y-auto py-4 px-2.5">
          <p class="px-3 mb-1.5 text-[10px] uppercase tracking-wider font-semibold text-blue-300/70">Analytics</p>
          <button onclick="switchView('effectiveness')" id="nav-effectiveness"
                  class="nav-item active w-full flex items-center px-3 py-2.5 rounded-lg text-sm text-blue-100 hover:bg-white/10 mb-1">
            <i class="fas fa-gauge-high w-5 mr-2.5 text-center"></i>Effectiveness
          </button>
          <button onclick="switchView('summary')" id="nav-summary"
                  class="nav-item w-full flex items-center px-3 py-2.5 rounded-lg text-sm text-blue-100 hover:bg-white/10 mb-1">
            <i class="fas fa-th-large w-5 mr-2.5 text-center"></i>Summary
          </button>

          <p class="px-3 mt-5 mb-1.5 text-[10px] uppercase tracking-wider font-semibold text-blue-300/70">Clients</p>
          <div class="px-3 mb-2">
            <select id="client-jump" onchange="if(this.value) window.location.href='/?company='+this.value"
                    class="w-full bg-blue-700/50 border border-blue-500/40 text-white text-xs rounded-lg px-2 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300">
              <option value="">Open a client…</option>
            </select>
          </div>

          <p class="px-3 mt-5 mb-1.5 text-[10px] uppercase tracking-wider font-semibold text-blue-300/70">Manage</p>
          <a href="/admin" class="nav-item w-full flex items-center px-3 py-2.5 rounded-lg text-sm text-blue-100 hover:bg-white/10 mb-1">
            <i class="fas fa-shield-halved w-5 mr-2.5 text-center"></i>Admin Panel
          </a>
        </nav>

        <div class="px-3 py-3 border-t border-white/10 space-y-1">
          <button onclick="loadOverview(currentPeriod)" class="w-full flex items-center px-3 py-1.5 rounded-lg text-[11px] text-blue-200 hover:bg-white/10">
            <i class="fas fa-sync-alt w-4 mr-2 text-center"></i>Refresh
          </button>
          <button onclick="window.print()" class="w-full flex items-center px-3 py-1.5 rounded-lg text-[11px] text-blue-200 hover:bg-white/10">
            <i class="fas fa-file-export w-4 mr-2 text-center"></i>Print / PDF
          </button>
          <a href="/api/auth/logout" class="flex items-center px-3 py-1.5 rounded-lg text-[11px] text-blue-200 hover:bg-white/10">
            <i class="fas fa-right-from-bracket w-4 mr-2 text-center"></i>Sign out
          </a>
        </div>
      </aside>
      </div>

      <!-- ============ MAIN ============ -->
      <main class="flex-1 min-w-0">
        <div class="max-w-[1400px] mx-auto px-8 py-8">

          <header class="mb-6">
            <h1 id="view-title" class="text-2xl font-extrabold tracking-tight" style="color:var(--ink)">Campaign Effectiveness</h1>
            <p id="view-sub" class="text-sm mt-1" style="color:var(--ink2)">How every client campaign is performing against its targets.</p>
          </header>

          <!-- ONE filter row, above everything it scopes -->
          <div class="no-print bg-white rounded-xl border border-gray-200 p-3 mb-6 flex flex-wrap items-center gap-3">
            <span class="text-xs font-semibold uppercase tracking-wide ml-1" style="color:var(--muted)">Period</span>
            <div class="flex bg-gray-100 rounded-lg p-1 gap-1">
              <button class="period-btn px-3 py-1.5 rounded-md text-sm text-gray-600" data-period="week">Last Week</button>
              <button class="period-btn px-3 py-1.5 rounded-md text-sm text-gray-600" data-period="last-month">Last Month</button>
              <button class="period-btn active px-3 py-1.5 rounded-md text-sm" data-period="this-month">This Month</button>
              <button class="period-btn px-3 py-1.5 rounded-md text-sm text-gray-600" data-period="year">This Year</button>
              <button class="period-btn px-3 py-1.5 rounded-md text-sm text-gray-600" data-period="all">All Time</button>
            </div>
            <span id="updated-at" class="ml-auto text-xs" style="color:var(--muted)"></span>
          </div>

          <div id="error-state" class="hidden bg-red-50 border border-red-200 rounded-xl p-5 mb-6">
            <div class="flex items-center">
              <i class="fas fa-circle-exclamation text-xl mr-3" style="color:var(--crit)"></i>
              <div><h3 class="font-semibold" style="color:var(--crit-ink)">Couldn't load the data</h3>
                   <p id="error-message" class="text-sm mt-0.5" style="color:var(--ink2)"></p></div>
            </div>
          </div>

          <!-- ============ VIEW: EFFECTIVENESS ============ -->
          <section id="view-effectiveness">

            <div id="hero-tiles" class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div class="bg-white rounded-xl border border-gray-200 p-5"><div class="skeleton h-3 w-24 mb-3"></div><div class="skeleton h-9 w-20"></div></div>
              <div class="bg-white rounded-xl border border-gray-200 p-5"><div class="skeleton h-3 w-24 mb-3"></div><div class="skeleton h-9 w-20"></div></div>
              <div class="bg-white rounded-xl border border-gray-200 p-5"><div class="skeleton h-3 w-24 mb-3"></div><div class="skeleton h-9 w-20"></div></div>
              <div class="bg-white rounded-xl border border-gray-200 p-5"><div class="skeleton h-3 w-24 mb-3"></div><div class="skeleton h-9 w-20"></div></div>
            </div>

            <!-- Channel health -->
            <div class="bg-white rounded-xl border border-gray-200 p-6 mb-6">
              <div class="flex items-start justify-between mb-1">
                <h2 class="font-bold" style="color:var(--ink)">Channel health across the portfolio</h2>
                <div id="rag-legend" class="flex items-center gap-4 text-xs"></div>
              </div>
              <p class="text-xs mb-5" style="color:var(--muted)">How many clients are hitting target in each channel. Hover a band for the client names.</p>
              <div id="channel-health"></div>
            </div>

            <!-- Client effectiveness matrix -->
            <div class="bg-white rounded-xl border border-gray-200 p-6 mb-6">
              <div class="flex flex-wrap items-start justify-between gap-3 mb-1">
                <div>
                  <h2 class="font-bold" style="color:var(--ink)">Effectiveness by client</h2>
                  <p class="text-xs mt-1" style="color:var(--muted)">
                    Score is actual ÷ target. Promote and Network are campaign-to-date; Engage follows the period above.
                  </p>
                </div>
                <div class="no-print flex items-center gap-2">
                  <div class="flex bg-gray-100 rounded-lg p-1 gap-1 text-xs">
                    <button id="mode-chart" onclick="setMatrixMode('chart')" class="px-3 py-1.5 rounded-md font-semibold bg-white shadow-sm">Chart</button>
                    <button id="mode-table" onclick="setMatrixMode('table')" class="px-3 py-1.5 rounded-md text-gray-600">Table</button>
                  </div>
                </div>
              </div>
              <div id="matrix-chart" class="mt-5"></div>
              <div id="matrix-table" class="mt-5 hidden overflow-x-auto"></div>
            </div>

            <!-- Momentum -->
            <div class="bg-white rounded-xl border border-gray-200 p-6">
              <h2 class="font-bold" style="color:var(--ink)">Momentum — this month vs last month</h2>
              <p class="text-xs mt-1 mb-5" style="color:var(--muted)">Pace-adjusted: last month is scaled to the same number of days elapsed, so a mid-month reading is a fair comparison. Arrow and value carry the meaning; colour reinforces it.</p>
              <div id="momentum"></div>
            </div>

          </section>

          <!-- ============ VIEW: SUMMARY ============ -->
          <section id="view-summary" class="hidden">
            <div id="summary-row" class="bg-white rounded-xl border border-gray-200 p-5 mb-6"></div>
            <div id="cards-grid" class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6"></div>
          </section>

        </div>
      </main>
    </div>

    <div id="tip" class="tip"></div>

    <script>
      // ---------- state ----------
      var currentPeriod = 'this-month';
      var currentView = 'effectiveness';
      var matrixMode = 'chart';
      var matrixSort = 'overall';
      var matrixDir = -1;
      var lastData = null;
      var overviewAverages = {};

      var PERIOD_GOAL = { week: 2.5, 'last-month': 10, 'this-month': 10, year: 120, all: 10 };
      var TARGET_POSTS_PER_DAY = 1;
      var TARGET_ACCEPTANCE = 20;
      var TARGET_INVITES_PER_WEEK = 100;

      // ---------- helpers ----------
      function periodLabel(p) {
        return { week:'Last Week', 'last-month':'Last Month', 'this-month':'This Month', year:'This Year', all:'All Time' }[p] || p;
      }
      function fmtNum(n) { n = n || 0; return n >= 1000 ? (n/1000).toFixed(1).replace(/\\.0$/,'') + 'k' : String(Math.round(n)); }
      function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function(m){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]; }); }

      // RAG banding — the one place the thresholds live
      function band(score) {
        if (score === null || score === undefined) return 'none';
        if (score >= 80) return 'good';
        if (score >= 40) return 'warn';
        return 'crit';
      }
      var BAND_META = {
        good: { label: 'Good',      icon: 'fa-circle-check',        color: 'var(--good)', ink: 'var(--good-ink)', wash: 'var(--good-wash)' },
        warn: { label: 'OK',        icon: 'fa-triangle-exclamation',color: 'var(--warn)', ink: 'var(--warn-ink)', wash: 'var(--warn-wash)' },
        crit: { label: 'Off track', icon: 'fa-circle-xmark',        color: 'var(--crit)', ink: 'var(--crit-ink)', wash: 'var(--crit-wash)' },
        none: { label: 'Not set up',icon: 'fa-circle-minus',        color: 'var(--none)', ink: 'var(--none-ink)', wash: 'var(--none-wash)' }
      };
      var BAND_ORDER = ['good','warn','crit','none'];

      function svcOf(co) {
        var s = co.services || {};
        return {
          promote: s.promote !== false,
          network: s.network !== false,
          engage: s.engage !== false
        };
      }
      function scoreCompany(co) {
        var goal = PERIOD_GOAL[currentPeriod] || 10;
        var sel = svcOf(co);
        // A service scores only when the client subscribed to it (selected).
        // Unselected services are excluded entirely from the efficiency average.
        var promote = sel.promote ? (co.promoteConfigured ? (co.promotePostsPerDay / TARGET_POSTS_PER_DAY) * 100 : null) : null;
        var network = sel.network ? (co.networkConfigured ? (co.networkAcceptanceRate / TARGET_ACCEPTANCE) * 100 : null) : null;
        var engage  = sel.engage ? (co.periodLeads / goal) * 100 : null;
        var parts = [promote, network, engage].filter(function(v){ return v !== null; });
        var overall = parts.length ? parts.reduce(function(a,b){ return a+b; }, 0) / parts.length : null;
        return { promote: promote, network: network, engage: engage, overall: overall, goal: goal, sel: sel };
      }

      // status chip — icon + label + value, never colour alone
      function chip(scoreBand, text) {
        var m = BAND_META[scoreBand];
        return '<span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap"'
             + ' style="background:' + m.wash + ';color:' + m.ink + '">'
             + '<i class="fas ' + m.icon + '" style="color:' + m.color + '"></i>' + esc(text) + '</span>';
      }

      // ---------- tooltip layer ----------
      var tipEl = document.getElementById('tip');
      function showTip(html, ev) {
        tipEl.innerHTML = html; tipEl.classList.add('on');
        var x = ev.clientX + 14, y = ev.clientY + 14;
        var r = tipEl.getBoundingClientRect();
        if (x + r.width > window.innerWidth - 8) x = ev.clientX - r.width - 14;
        if (y + r.height > window.innerHeight - 8) y = ev.clientY - r.height - 14;
        tipEl.style.left = x + 'px'; tipEl.style.top = y + 'px';
      }
      function hideTip() { tipEl.classList.remove('on'); }
      document.addEventListener('mouseover', function(e) {
        var t = e.target.closest('[data-tip]');
        if (t) showTip(t.getAttribute('data-tip'), e);
      });
      document.addEventListener('mousemove', function(e) {
        var t = e.target.closest('[data-tip]');
        if (t) showTip(t.getAttribute('data-tip'), e); else hideTip();
      });
      document.addEventListener('focusin', function(e) {
        var t = e.target.closest('[data-tip]');
        if (t) { var r = t.getBoundingClientRect(); showTip(t.getAttribute('data-tip'), { clientX: r.left, clientY: r.bottom }); }
      });
      document.addEventListener('focusout', hideTip);

      // ---------- view switching ----------
      function switchView(v) {
        currentView = v;
        ['effectiveness','summary'].forEach(function(name) {
          document.getElementById('view-' + name).classList.toggle('hidden', name !== v);
          var nav = document.getElementById('nav-' + name);
          if (nav) { nav.classList.toggle('active', name === v); nav.classList.toggle('text-blue-100', name !== v); }
        });
        var t = document.getElementById('view-title'), s = document.getElementById('view-sub');
        if (v === 'effectiveness') {
          t.textContent = 'Campaign Effectiveness';
          s.textContent = 'How every client campaign is performing against its targets.';
        } else {
          t.textContent = 'Summary';
          s.textContent = 'One card per client, with the raw numbers behind each channel.';
        }
        if (lastData) render(lastData);
      }

      document.querySelectorAll('.period-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
          document.querySelectorAll('.period-btn').forEach(function(b) { b.classList.remove('active'); b.classList.add('text-gray-600'); });
          btn.classList.add('active'); btn.classList.remove('text-gray-600');
          currentPeriod = btn.dataset.period;
          loadOverview(currentPeriod);
        });
      });

      function setMatrixMode(m) {
        matrixMode = m;
        document.getElementById('matrix-chart').classList.toggle('hidden', m !== 'chart');
        document.getElementById('matrix-table').classList.toggle('hidden', m !== 'table');
        document.getElementById('mode-chart').className = m === 'chart'
          ? 'px-3 py-1.5 rounded-md font-semibold bg-white shadow-sm' : 'px-3 py-1.5 rounded-md text-gray-600';
        document.getElementById('mode-table').className = m === 'table'
          ? 'px-3 py-1.5 rounded-md font-semibold bg-white shadow-sm' : 'px-3 py-1.5 rounded-md text-gray-600';
      }
      function setSort(key) {
        if (matrixSort === key) matrixDir = -matrixDir; else { matrixSort = key; matrixDir = -1; }
        if (lastData) render(lastData);
      }

      // ---------- renderers ----------
      function renderLegend() {
        document.getElementById('rag-legend').innerHTML = BAND_ORDER.map(function(b) {
          var m = BAND_META[b];
          return '<span class="inline-flex items-center gap-1.5" style="color:var(--ink2)">'
               + '<i class="fas ' + m.icon + '" style="color:' + m.color + '"></i>' + m.label + '</span>';
        }).join('');
      }

      function renderHero(rows, data) {
        var scored = rows.filter(function(r){ return r.s.overall !== null; });
        var avg = scored.length ? Math.round(scored.reduce(function(a,r){ return a + r.s.overall; }, 0) / scored.length) : 0;
        var counts = { good:0, warn:0, crit:0, none:0 };
        rows.forEach(function(r){ counts[band(r.s.overall)]++; });
        var goal = PERIOD_GOAL[currentPeriod] || 10;
        var portfolioGoal = Math.round(goal * rows.length);
        var leads = data.totalPeriodLeads || 0;
        var leadsBand = band(portfolioGoal ? (leads / portfolioGoal) * 100 : null);

        function tile(label, value, sub, b, tip) {
          var m = BAND_META[b];
          return '<div class="bg-white rounded-xl border border-gray-200 p-5" ' + (tip ? 'data-tip="' + esc(tip) + '" tabindex="0"' : '') + '>'
            + '<p class="text-[11px] uppercase tracking-wider font-semibold mb-2" style="color:var(--muted)">' + esc(label) + '</p>'
            + '<p class="text-4xl font-extrabold leading-none" style="color:var(--ink)">' + value + '</p>'
            + '<div class="mt-3 flex items-center gap-1.5 text-xs font-semibold" style="color:' + m.ink + '">'
            + '<i class="fas ' + m.icon + '" style="color:' + m.color + '"></i>' + esc(sub) + '</div>'
            + '</div>';
        }

        document.getElementById('hero-tiles').innerHTML =
            tile('Portfolio effectiveness', avg + '<span class="text-xl font-bold" style="color:var(--muted)">%</span>',
                 BAND_META[band(avg)].label + ' overall', band(avg),
                 'Average of all client scores. 100% means every channel is hitting its target.')
          + tile('Clients on track', counts.good + '<span class="text-xl font-bold" style="color:var(--muted)">/' + rows.length + '</span>',
                 counts.good === rows.length ? 'All clients good' : (rows.length - counts.good) + ' below target',
                 counts.good === 0 ? 'crit' : (counts.good >= rows.length / 2 ? 'good' : 'warn'),
                 'Clients whose overall score is 80% or better.')
          + tile('Need attention', String(counts.crit),
                 counts.crit === 0 ? 'Nothing off track' : 'Below 40% of target', counts.crit === 0 ? 'good' : 'crit',
                 'Clients scoring under 40% of target — the ones to talk about first.')
          + tile('Leads — ' + periodLabel(currentPeriod), fmtNum(leads),
                 'Target ' + portfolioGoal + ' across ' + rows.length + ' clients', leadsBand,
                 'Total leads in the selected period against the combined target.');
      }

      function renderChannelHealth(rows) {
        var channels = [
          { key:'promote', name:'Promote', icon:'fa-bullhorn', target:'1 post / day' },
          { key:'network', name:'Network', icon:'fa-users',    target:'20% acceptance · 100 invites/wk' },
          { key:'engage',  name:'Engage',  icon:'fa-handshake',target:(PERIOD_GOAL[currentPeriod]||10) + ' meetings' }
        ];
        var html = '';
        channels.forEach(function(ch) {
          var buckets = { good:[], warn:[], crit:[], none:[] };
          rows.forEach(function(r) { buckets[band(r.s[ch.key])].push(r.co.name); });
          var total = rows.length || 1;

          html += '<div class="mb-5 last:mb-0">'
               + '<div class="flex items-baseline justify-between mb-2">'
               + '<span class="text-sm font-semibold" style="color:var(--ink)"><i class="fas ' + ch.icon + ' mr-2" style="color:var(--muted)"></i>' + ch.name + '</span>'
               + '<span class="text-xs" style="color:var(--muted)">target ' + esc(ch.target) + '</span>'
               + '</div>'
               + '<div class="flex items-stretch h-7">';

          BAND_ORDER.forEach(function(b) {
            var n = buckets[b].length;
            if (!n) return;
            var m = BAND_META[b];
            var pct = (n / total) * 100;
            var names = buckets[b].slice(0, 8).map(esc).join('<br>') + (buckets[b].length > 8 ? '<br>+' + (buckets[b].length - 8) + ' more' : '');
            var showLabel = pct >= 12;
            html += '<div class="seg rounded-[4px] flex items-center justify-center overflow-hidden" tabindex="0"'
                 + ' style="width:' + pct + '%;background:' + m.color + '"'
                 + ' data-tip="<b>' + m.label + ' — ' + n + ' client' + (n>1?'s':'') + '</b><br>' + names + '">'
                 + (showLabel ? '<span class="text-[11px] font-bold" style="color:' + (b==='warn'?'#3d2900':'#fff') + '">' + n + '</span>' : '')
                 + '</div>';
          });

          html += '</div></div>';
        });
        document.getElementById('channel-health').innerHTML = html;
      }

      function renderMatrix(rows) {
        var sorted = rows.slice().sort(function(a, b) {
          if (matrixSort === 'name') return a.co.name.localeCompare(b.co.name) * -matrixDir;
          var av, bv;
          if (matrixSort === 'leads') { av = a.co.periodLeads; bv = b.co.periodLeads; }
          else { av = a.s[matrixSort]; bv = b.s[matrixSort]; }
          av = (av === null || av === undefined) ? -1 : av;
          bv = (bv === null || bv === undefined) ? -1 : bv;
          return (av - bv) * matrixDir;
        });

        // --- chart view: one row per client, bar length = overall score, chips = per channel ---
        var chartHtml = '<div class="space-y-1">';
        sorted.forEach(function(r) {
          var b = band(r.s.overall);
          var m = BAND_META[b];
          var pct = r.s.overall === null ? 0 : Math.max(2, Math.min(100, r.s.overall));
          var scoreTxt = r.s.overall === null ? 'n/a' : Math.round(r.s.overall) + '%';
          var sel = svcOf(r.co);

          function cell(k, label, valueTxt, tip) {
            var cb = band(r.s[k]);
            var cm = BAND_META[cb];
            return '<div class="flex items-center gap-1.5 justify-center" tabindex="0" data-tip="' + esc(tip) + '">'
                 + '<i class="fas ' + cm.icon + ' text-[13px]" style="color:' + cm.color + '"></i>'
                 + '<span class="text-xs font-semibold tabular-nums" style="color:var(--ink2)">' + esc(valueTxt) + '</span></div>';
          }

          chartHtml += '<a href="/?company=' + encodeURIComponent(r.co.key) + '" class="cli-row grid items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-gray-50"'
            + ' style="grid-template-columns: minmax(140px,1.6fr) 1fr 1fr 1fr minmax(150px,1.4fr)">'
            + '<div class="min-w-0"><p class="text-sm font-semibold truncate" style="color:var(--ink)">' + esc(r.co.name) + '</p>'
            + '<p class="text-[11px]" style="color:var(--muted)">' + r.co.periodLeads + ' leads · ' + (r.co.campaignMonths||0) + ' mo</p></div>'
            + cell('promote','Promote', !sel.promote ? 'not in plan' : (r.co.promoteConfigured ? (r.co.promotePostsPerDay||0).toFixed(1) + '/d' : 'n/a'),
                   r.co.name + ' — Promote: ' + (!sel.promote ? 'not part of this client plan' : (r.co.promoteConfigured ? (r.co.promotePostsPerDay||0).toFixed(1) + ' posts/day against a target of 1/day (' + Math.round(r.s.promote) + '%)' : 'not set up')))
            + cell('network','Network', !sel.network ? 'not in plan' : (r.co.networkConfigured ? Math.round(r.co.networkAcceptanceRate) + '%' : 'n/a'),
                   r.co.name + ' — Network: ' + (!sel.network ? 'not part of this client plan' : (r.co.networkConfigured ? Math.round(r.co.networkAcceptanceRate) + '% acceptance against a ' + TARGET_ACCEPTANCE + '% target (' + Math.round(r.s.network) + '%). ' + r.co.networkInvitations + ' sent, ' + r.co.networkAccepted + ' accepted' : 'not set up')))
            + cell('engage','Engage', !sel.engage ? 'not in plan' : String(r.co.periodLeads),
                   r.co.name + ' — Engage: ' + (!sel.engage ? 'not part of this client plan' : r.co.periodLeads + ' leads against a target of ' + r.s.goal + ' for ' + periodLabel(currentPeriod) + ' (' + Math.round(r.s.engage) + '%)'))
            + '<div class="flex items-center gap-2" tabindex="0" data-tip="' + esc(r.co.name + ' — overall ' + scoreTxt + ' (' + m.label + '), the average of its configured channels') + '">'
            + '<div class="flex-1 h-2.5 rounded-full" style="background:#f0efec">'
            + '<div class="rowbar h-2.5 rounded-full" style="width:' + pct + '%;background:' + m.color + '"></div></div>'
            + '<span class="text-sm font-bold tabular-nums w-12 text-right" style="color:' + m.ink + '">' + scoreTxt + '</span>'
            + '</div>'
            + '</a>';
        });
        chartHtml += '</div>';

        // header row
        var head = '<div class="grid gap-3 px-2 pb-2 mb-1 border-b" style="border-color:var(--grid);grid-template-columns: minmax(140px,1.6fr) 1fr 1fr 1fr minmax(150px,1.4fr)">'
          + '<button onclick="setSort(\\'name\\')" class="text-left text-[11px] uppercase tracking-wider font-semibold hover:underline" style="color:var(--muted)">Client</button>'
          + '<button onclick="setSort(\\'promote\\')" class="text-[11px] uppercase tracking-wider font-semibold hover:underline" style="color:var(--muted)">Promote</button>'
          + '<button onclick="setSort(\\'network\\')" class="text-[11px] uppercase tracking-wider font-semibold hover:underline" style="color:var(--muted)">Network</button>'
          + '<button onclick="setSort(\\'engage\\')" class="text-[11px] uppercase tracking-wider font-semibold hover:underline" style="color:var(--muted)">Engage</button>'
          + '<button onclick="setSort(\\'overall\\')" class="text-right text-[11px] uppercase tracking-wider font-semibold hover:underline" style="color:var(--muted)">Overall score</button>'
          + '</div>';

        document.getElementById('matrix-chart').innerHTML = head + chartHtml;

        // --- table view (the WCAG-clean twin) ---
        var t = '<table class="w-full text-sm"><thead><tr class="border-b" style="border-color:var(--grid)">'
          + ['Client','Promote (posts/day)','Network (acceptance)','Engage (leads)','Overall','Status']
              .map(function(h,i){ return '<th class="' + (i? 'text-right':'text-left') + ' py-2 px-3 text-[11px] uppercase tracking-wider font-semibold" style="color:var(--muted)">' + h + '</th>'; }).join('')
          + '</tr></thead><tbody>';
        sorted.forEach(function(r) {
          var b = band(r.s.overall), m = BAND_META[b];
          var sel = svcOf(r.co);
          t += '<tr class="border-b" style="border-color:var(--grid)">'
            + '<td class="py-2 px-3 font-medium" style="color:var(--ink)">' + esc(r.co.name) + '</td>'
            + '<td class="py-2 px-3 text-right tabular-nums" style="color:var(--ink2)">' + (!sel.promote ? 'n/a' : (r.co.promoteConfigured ? (r.co.promotePostsPerDay||0).toFixed(1) : '—')) + '</td>'
            + '<td class="py-2 px-3 text-right tabular-nums" style="color:var(--ink2)">' + (!sel.network ? 'n/a' : (r.co.networkConfigured ? Math.round(r.co.networkAcceptanceRate) + '%' : '—')) + '</td>'
            + '<td class="py-2 px-3 text-right tabular-nums" style="color:var(--ink2)">' + (!sel.engage ? 'n/a' : (r.co.periodLeads + ' / ' + r.s.goal)) + '</td>'
            + '<td class="py-2 px-3 text-right tabular-nums font-semibold" style="color:var(--ink)">' + (r.s.overall === null ? '—' : Math.round(r.s.overall) + '%') + '</td>'
            + '<td class="py-2 px-3 text-right">' + chip(b, m.label) + '</td>'
            + '</tr>';
        });
        t += '</tbody></table>';
        document.getElementById('matrix-table').innerHTML = t;
      }

      // Always this-month vs last-month — both are period-independent on the API,
      // so this panel stays honest whatever the period filter says.
      // Month-to-date against a FULL previous month would make every client look
      // like it is collapsing on the 5th, so last month is scaled to the same
      // number of elapsed days before comparing.
      function pacedPrev(co) {
        var now = new Date();
        var elapsed = now.getDate();
        var daysLastMonth = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
        var factor = Math.min(1, elapsed / daysLastMonth);
        return (co.lastMonthLeads || 0) * factor;
      }
      function momentumDelta(co) { return (co.engageThisMonthLeads || 0) - pacedPrev(co); }

      function renderMomentum(rows) {
        var items = rows.slice().sort(function(a,b) { return momentumDelta(b.co) - momentumDelta(a.co); });
        var max = Math.max.apply(null, items.map(function(r){ return Math.abs(momentumDelta(r.co)); }).concat([1]));
        var html = '<div class="grid sm:grid-cols-2 gap-x-8 gap-y-1">';
        items.forEach(function(r) {
          var now = r.co.engageThisMonthLeads || 0;
          var prev = Math.round(pacedPrev(r.co) * 10) / 10;
          var d = Math.round((now - prev) * 10) / 10;
          var dir = d > 0 ? 'up' : (d < 0 ? 'down' : 'flat');
          var color = d > 0 ? 'var(--good)' : (d < 0 ? 'var(--crit)' : 'var(--none)');
          var ink   = d > 0 ? 'var(--good-ink)' : (d < 0 ? 'var(--crit-ink)' : 'var(--none-ink)');
          var icon  = d > 0 ? 'fa-arrow-trend-up' : (d < 0 ? 'fa-arrow-trend-down' : 'fa-minus');
          var w = (Math.abs(d) / max) * 50;
          html += '<div class="flex items-center gap-3 py-1.5" tabindex="0" data-tip="' + esc(r.co.name + ': ' + now + ' leads so far this month vs ' + prev + ' expected at last month\\u2019s pace (' + (r.co.lastMonthLeads||0) + ' over the full month)') + '">'
            + '<span class="text-sm truncate flex-1 min-w-0" style="color:var(--ink)">' + esc(r.co.name) + '</span>'
            + '<div class="flex items-center w-32 shrink-0">'
            + '<div class="w-1/2 flex justify-end"><div class="h-2 rounded-l-[4px]" style="width:' + (d<0?w*2:0) + '%;background:' + color + '"></div></div>'
            + '<div class="w-px h-3" style="background:var(--axis)"></div>'
            + '<div class="w-1/2"><div class="h-2 rounded-r-[4px]" style="width:' + (d>0?w*2:0) + '%;background:' + color + '"></div></div>'
            + '</div>'
            + '<span class="text-xs font-bold tabular-nums w-14 text-right shrink-0" style="color:' + ink + '">'
            + '<i class="fas ' + icon + ' mr-1"></i>' + (d>0?'+':'') + d + '</span>'
            + '</div>';
        });
        html += '</div>';
        document.getElementById('momentum').innerHTML = html;
      }

      function renderClientPicker(rows) {
        var sel = document.getElementById('client-jump');
        if (sel.options.length > 1) return;
        rows.slice().sort(function(a,b){ return a.co.name.localeCompare(b.co.name); }).forEach(function(r) {
          var o = document.createElement('option');
          o.value = r.co.key; o.textContent = r.co.name;
          sel.appendChild(o);
        });
      }

      function render(data) {
        var rows = data.companies.map(function(co) { return { co: co, s: scoreCompany(co) }; });
        renderClientPicker(rows);
        if (currentView === 'effectiveness') {
          renderLegend();
          renderHero(rows, data);
          renderChannelHealth(rows);
          renderMatrix(rows);
          renderMomentum(rows);
        } else {
          renderSummary(data);
          renderCards(data.companies);
        }
        document.getElementById('updated-at').innerHTML = '<i class="fas fa-clock mr-1"></i>Updated ' + new Date().toLocaleTimeString();
      }
            function renderSummary(data) {
                var avg = data.averages || {};
                document.getElementById('summary-row').innerHTML = '<div class="flex flex-wrap gap-8">'
                    + '<div>'
                    + '<p class="text-xs text-gray-500 uppercase font-semibold tracking-wide mb-1">Leads — ' + periodLabel(data.period) + '</p>'
                    + '<p class="text-4xl font-extrabold text-gray-900">' + data.totalPeriodLeads + '</p>'
                    + '</div>'
                    + '<div class="border-l border-gray-200 pl-8">'
                    + '<p class="text-xs text-gray-500 uppercase font-semibold tracking-wide mb-1">Last 7 Days</p>'
                    + '<p class="text-4xl font-extrabold text-gray-900">' + (data.totalWeekLeads || 0) + '</p>'
                    + '<p class="text-xs text-gray-400">avg ' + (avg.weekLeads || 0) + '/client</p>'
                    + '</div>'
                    + '<div class="border-l border-gray-200 pl-8">'
                    + '<p class="text-xs text-gray-500 uppercase font-semibold tracking-wide mb-1">Last Month</p>'
                    + '<p class="text-4xl font-extrabold text-gray-900">' + (data.totalLastMonthLeads || 0) + '</p>'
                    + '<p class="text-xs text-gray-400">avg ' + (avg.lastMonthLeads || 0) + '/client</p>'
                    + '</div>'
                    + '<div class="border-l border-gray-200 pl-8">'
                    + '<p class="text-xs text-gray-500 uppercase font-semibold tracking-wide mb-1">All-Time</p>'
                    + '<p class="text-4xl font-extrabold text-gray-900">' + data.totalAllLeads + '</p>'
                    + '</div>'
                    + '<div class="border-l border-gray-200 pl-8">'
                    + '<p class="text-xs text-gray-500 uppercase font-semibold tracking-wide mb-1">Active Clients</p>'
                    + '<p class="text-4xl font-extrabold text-gray-900">' + data.companies.length + '</p>'
                    + '</div>'
                    + '</div>'
                    + '<p class="text-xs text-gray-400 mt-2 sm:mt-0">'
                    + '<i class="fas fa-clock mr-1"></i>Updated ' + new Date().toLocaleTimeString()
                    + '</p>';
            }

            function renderCards(companies) {
                var grid = document.getElementById('cards-grid');
                if (!companies.length) {
                    grid.innerHTML = '<p class="col-span-3 text-center text-gray-400 py-16 text-lg">No company data available.</p>';
                    return;
                }
                var avg = overviewAverages;

                grid.innerHTML = companies.map(function(co) {
                    return renderSingleCard(co, avg);
                }).join('');
            }

            function renderSingleCard(co, avg) {
                    var errBadge = co.error ? '<span class="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full ml-2">API Error</span>' : '';

                    function kpiColor(val, target) {
                        var pct = target > 0 ? (val / target) * 100 : 0;
                        if (pct >= 100) return { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700', bar: 'bg-green-500', icon: 'text-green-500' };
                        if (pct >= 50)  return { bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-700', bar: 'bg-yellow-400', icon: 'text-yellow-500' };
                        return { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-600', bar: 'bg-red-400', icon: 'text-red-500' };
                    }

                    function fmtNum(n) { return n >= 1000 ? (n/1000).toFixed(1).replace(/\.0$/,'') + 'k' : String(n); }

                    var durationBadge = co.campaignMonths > 0
                        ? '<span class="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full"><i class="fas fa-clock mr-1"></i>' + co.campaignMonths + ' mo</span>'
                        : '';

                    var periodGoalVal = { week: 2.5, 'last-month': 10, 'this-month': 10, year: 120, all: 10 }[currentPeriod] || 10;
                    var engageVal = co.periodLeads || 0;
                    var engageC = kpiColor(engageVal, periodGoalVal);
                    var engagePct = Math.min(Math.round((engageVal / periodGoalVal) * 100), 100);

                    var html = '<div class="bg-white rounded-xl shadow-md border border-gray-100 hover:shadow-lg transition-shadow flex flex-col overflow-hidden">';

                    // Header
                    html += '<div class="px-5 pt-5 pb-3 flex items-center justify-between">'
                        + '<h3 class="text-base font-bold text-gray-800 leading-tight truncate">' + co.name + errBadge + '</h3>'
                        + durationBadge
                        + '</div>';

                    // Main KPI: Leads for selected period
                    html += '<div class="px-5 pb-3">'
                        + '<div class="flex items-end justify-between mb-1">'
                        + '<span class="text-xs text-gray-400 uppercase font-semibold">' + periodLabel(currentPeriod) + '</span>'
                        + '<span class="text-lg font-extrabold ' + engageC.text + '">' + engageVal + '<span class="text-xs font-normal text-gray-400">/' + periodGoalVal + '</span></span>'
                        + '</div>'
                        + '<div class="w-full bg-gray-100 rounded-full h-2"><div class="' + engageC.bar + ' h-2 rounded-full transition-all" style="width:' + engagePct + '%"></div></div>'
                        + '</div>';

                    // 3-column channel stats
                    html += '<div class="grid grid-cols-3 divide-x divide-gray-100 border-t border-gray-100">';

                    // PROMOTE
                    html += '<div class="px-3 py-3">'
                        + '<p class="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-2 text-center"><i class="fas fa-bullhorn text-orange-400 mr-1"></i>Promote</p>';
                    if (co.promoteConfigured) {
                        html += '<div class="space-y-0.5 text-center">'
                            + '<p class="text-lg font-bold text-gray-800">' + (co.promotePostsPerDay || 0) + '<span class="text-[10px] text-gray-400">/day</span></p>'
                            + '<p class="text-[10px] text-gray-400">' + fmtNum(co.promoteTotalPosts || 0) + ' posts</p>'
                            + '<p class="text-[10px] text-gray-400">' + fmtNum(co.promoteTotalImpressions || 0) + ' impr.</p>'
                            + '<p class="text-[10px] text-gray-400">' + fmtNum(co.promoteFollowers || 0) + ' followers</p>'
                            + '</div>';
                    } else {
                        html += '<p class="text-sm text-gray-300 text-center mt-2">N/A</p>';
                    }
                    html += '</div>';

                    // NETWORK
                    html += '<div class="px-3 py-3">'
                        + '<p class="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-2 text-center"><i class="fas fa-user-plus text-blue-400 mr-1"></i>Network</p>';
                    if (co.networkStraightInConfigured) {
                        html += '<div class="space-y-0.5 text-center">'
                            + '<p class="text-lg font-bold text-gray-800">' + (co.networkAcceptanceRate || 0) + '<span class="text-[10px] text-gray-400">%</span></p>'
                            + '<p class="text-[10px] text-gray-400">' + fmtNum(co.networkInvitations || 0) + ' conn. sent</p>'
                            + '<p class="text-[10px] text-gray-400">' + fmtNum(co.networkAccepted || 0) + ' accepted</p>'
                            + '<p class="text-[10px] text-gray-400">' + fmtNum(co.networkMessages || 0) + ' messages</p>'
                            + '<p class="text-[10px] text-gray-400">' + fmtNum(co.networkOpportunities || 0) + ' opportunities</p>'
                            + '<p class="text-[10px] text-gray-400">' + fmtNum(co.networkFollowUps || 0) + ' follow-ups</p>'
                            + '<p class="text-[10px] text-gray-400">' + fmtNum(co.networkInmails || 0) + ' InMails</p>'
                            + '<p class="text-[10px] text-gray-400">' + fmtNum(co.networkPageInvites || 0) + ' page inv.</p>'
                            + '<p class="text-[10px] text-gray-400">' + fmtNum(co.networkProfileVisits || 0) + ' profile visits</p>'
                            + '</div>';
                    } else if (co.networkConfigured) {
                        html += '<div class="space-y-0.5 text-center">'
                            + '<p class="text-lg font-bold text-gray-800">' + (co.networkAcceptanceRate || 0) + '<span class="text-[10px] text-gray-400">%</span></p>'
                            + '<p class="text-[10px] text-gray-400">' + fmtNum(co.networkInvitations || 0) + ' sent</p>'
                            + '<p class="text-[10px] text-gray-400">' + fmtNum(co.networkAccepted || 0) + ' accepted</p>'
                            + '</div>';
                    } else {
                        html += '<p class="text-sm text-gray-300 text-center mt-2">N/A</p>';
                    }
                    html += '</div>';

                    // ENGAGE (Streak pipeline)
                    html += '<div class="px-3 py-3">'
                        + '<p class="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-2 text-center"><i class="fas fa-handshake text-green-400 mr-1"></i>Engage</p>';
                    if (co.totalLeads > 0 || co.engageThisMonthLeads > 0) {
                        html += '<div class="space-y-0.5 text-center">'
                            + '<p class="text-lg font-bold text-gray-800">' + (co.engageMeetingsPct || 0) + '<span class="text-[10px] text-gray-400">%</span></p>'
                            + '<p class="text-[10px] text-gray-400">' + fmtNum(co.engageThisMonthLeads || 0) + ' this month</p>'
                            + '<p class="text-[10px] text-gray-400">' + fmtNum(co.weekLeads || 0) + ' this week</p>'
                            + '<p class="text-[10px] text-gray-400">' + fmtNum(co.totalLeads || 0) + ' total leads</p>'
                            + '</div>';
                    } else {
                        html += '<p class="text-sm text-gray-300 text-center mt-2">N/A</p>';
                    }
                    html += '</div>';
                    html += '</div>';

                    // Footer
                    html += '<div class="px-5 py-3 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between mt-auto">'
                        + '<div class="flex items-center gap-3">'
                        + '<span class="text-xs text-gray-500"><i class="fas fa-database text-gray-300 mr-1"></i>' + fmtNum(co.totalLeads) + ' leads</span>'
                        + '<span class="text-xs text-gray-500"><i class="fas fa-bolt text-yellow-400 mr-1"></i>' + co.recentActivity + ' this week</span>'
                        + '</div>'
                        + '<a href="/?company=' + co.key + '" class="inline-flex items-center bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg px-4 py-2 text-xs font-semibold transition-all shadow">'
                        + '<i class="fas fa-chart-line mr-1.5"></i>Dashboard'
                        + '</a>'
                        + '</div>';

                    html += '</div>';
                    return html;
            }

      // ---------- data ----------
      async function loadOverview(period) {
        document.getElementById('error-state').classList.add('hidden');
        var main = document.querySelector('main');
        if (lastData) { main.classList.add('refetching'); }   // hold previous render, no skeleton flash
        try {
          var res = await fetch('/api/overview?period=' + period);
          if (res.status === 401) { window.location.href = '/login?next=' + encodeURIComponent('/overview'); return; }
          if (!res.ok) throw new Error('HTTP ' + res.status);
          var data = await res.json();
          overviewAverages = data.averages || {};
          data.companies.sort(function(a, b) {
            if (a.error && !b.error) return 1;
            if (!a.error && b.error) return -1;
            return (b.firstLeadTs || 0) - (a.firstLeadTs || 0);
          });
          lastData = data;
          render(data);
        } catch (err) {
          document.getElementById('error-message').textContent = err.message;
          document.getElementById('error-state').classList.remove('hidden');
        } finally {
          main.classList.remove('refetching');
        }
      }

      loadOverview(currentPeriod);
    </script>
    <script src="/static/overview-v2.js"></script>
    </body>
    </html>
  `)
})

// Default route — public landing page when signed out, dashboard when signed in
app.get('/', async (c) => {
  const token = readCookie(c.req.header('Cookie'), SESSION_COOKIE)
  const signedIn = token ? await verifySessionToken(c.env, token) : null
  if (!signedIn) {
    return c.html(renderHomePage())
  }

  const companyKey = c.req.query('company')
  if (!companyKey) {
    return c.redirect('/dashboard')
  }
  // Show dashboard for selected company
  return c.html(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Gershon CRM - Client Dashboard</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
        <script src="https://cdn.jsdelivr.net/npm/chartjs-plugin-datalabels@2.2.0/dist/chartjs-plugin-datalabels.min.js"></script>
        <style>
            @media print {
                .no-print { display: none !important; }
                .page-break { page-break-before: always; }
                body { margin: 0; padding: 20px; }
                table { page-break-inside: avoid; }
                .print-header { margin-bottom: 30px; }
                @page { margin: 1cm; }
            }
            .print-table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            .print-table th { background-color: #f3f4f6; padding: 12px 8px; text-align: left; font-weight: 600; border-bottom: 2px solid #e5e7eb; }
            .print-table td { padding: 10px 8px; border-bottom: 1px solid #e5e7eb; }
            .print-table tr:hover { background-color: #f9fafb; }
        </style>
    </head>
    <body class="bg-gray-50 min-h-screen">
        <!-- Fixed Left Sidebar -->
        <aside id="sidebar" class="fixed top-0 left-0 h-full w-56 bg-gradient-to-b from-blue-700 to-indigo-800 text-white flex flex-col z-50 shadow-xl">
            <!-- Brand -->
            <div class="px-5 pt-6 pb-4 border-b border-blue-600/40">
                <div class="flex items-center mb-1">
                    <i class="fas fa-chart-line text-xl mr-2"></i>
                    <span class="font-bold text-lg">Gershon CRM</span>
                </div>
                <h1 id="dashboard-title" class="text-xs text-blue-200 font-medium">Client Dashboard</h1>
                <span class="inline-block bg-white/15 text-blue-100 font-semibold text-[10px] px-2 py-0.5 rounded-full mt-1 tracking-wide">
                    v${__APP_VERSION__}
                </span>
            </div>

            <!-- Company Selector -->
            <div class="px-4 py-3 border-b border-blue-600/40">
                <label class="text-blue-200 text-[10px] uppercase tracking-wider font-semibold block mb-1">Company</label>
                <select id="company-selector" onchange="switchCompany(this.value)" class="w-full bg-blue-600/50 text-white rounded px-2 py-1.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-300 border border-blue-500/40">
                    <!-- Populated dynamically -->
                </select>
            </div>

            <!-- Navigation -->
            <nav class="flex-1 overflow-y-auto py-3 px-2">
                <button onclick="switchView('executive')" id="tab-executive" class="sidebar-nav active w-full flex items-center px-3 py-2.5 rounded-lg text-sm font-medium text-white bg-white/15 mb-0.5 transition-colors">
                    <i class="fas fa-tachometer-alt w-5 mr-2.5 text-center"></i>Dashboard
                </button>

                <div class="mt-3 mb-1 px-3">
                    <span class="text-blue-300/60 text-[10px] uppercase tracking-wider font-semibold">Channels</span>
                </div>
                <button onclick="switchView('promote')" id="tab-promote" class="sidebar-nav w-full flex items-center px-3 py-2.5 rounded-lg text-sm font-medium text-blue-100 hover:bg-white/10 mb-0.5 transition-colors">
                    <i class="fas fa-bullhorn w-5 mr-2.5 text-center"></i>Promote
                </button>
                <button onclick="switchView('network')" id="tab-network" class="sidebar-nav w-full flex items-center px-3 py-2 rounded-lg text-sm font-medium text-blue-100 hover:bg-white/10 mb-0.5 transition-colors">
                    <i class="fas fa-users w-5 mr-2.5 text-center"></i>Network
                </button>
                <div class="pl-9 space-y-0.5 mb-1">
                    <button onclick="switchView('network')" class="sidebar-sub w-full flex items-center px-2 py-1.5 rounded text-xs text-blue-200 hover:bg-white/10 transition-colors">
                        <i class="fas fa-paper-plane w-4 mr-2 text-center text-[10px]"></i>Messaging
                    </button>
                </div>
                <button onclick="switchView('engage')" id="tab-engage" class="sidebar-nav w-full flex items-center px-3 py-2.5 rounded-lg text-sm font-medium text-blue-100 hover:bg-white/10 mb-0.5 transition-colors">
                    <i class="fas fa-handshake w-5 mr-2.5 text-center"></i>Engage
                </button>

                <div class="mt-3 mb-1 px-3">
                    <span class="text-blue-300/60 text-[10px] uppercase tracking-wider font-semibold">Tools</span>
                </div>
                <button onclick="switchView('onboarding')" id="tab-onboarding" class="sidebar-nav w-full flex items-center px-3 py-2.5 rounded-lg text-sm font-medium text-blue-100 hover:bg-white/10 mb-0.5 transition-colors">
                    <i class="fas fa-rocket w-5 mr-2.5 text-center"></i>Onboarding
                </button>
                <button onclick="switchView('print')" id="tab-print" class="sidebar-nav w-full flex items-center px-3 py-2.5 rounded-lg text-sm font-medium text-blue-100 hover:bg-white/10 mb-0.5 transition-colors">
                    <i class="fas fa-file-export w-5 mr-2.5 text-center"></i>Export
                </button>
                <button onclick="switchView('report')" id="tab-report" class="sidebar-nav w-full flex items-center px-3 py-2.5 rounded-lg text-sm font-medium text-blue-100 hover:bg-white/10 mb-0.5 transition-colors">
                    <i class="fas fa-chart-bar w-5 mr-2.5 text-center"></i>Report
                </button>
                <button onclick="switchView('settings')" id="tab-settings" class="sidebar-nav w-full flex items-center px-3 py-2.5 rounded-lg text-sm font-medium text-blue-100 hover:bg-white/10 mb-0.5 transition-colors">
                    <i class="fas fa-cog w-5 mr-2.5 text-center"></i>Settings
                </button>
            </nav>

            <!-- Sidebar Bottom Actions -->
            <div class="px-3 py-2 border-t border-blue-600/40 space-y-1">
                <button onclick="refreshDashboard()" class="w-full flex items-center px-3 py-1.5 rounded-lg text-[11px] font-medium text-blue-200 hover:bg-white/10 transition-colors">
                    <i class="fas fa-sync-alt w-4 mr-2 text-center"></i>Refresh
                </button>
                <a href="/overview" class="flex items-center px-3 py-1.5 rounded-lg text-[11px] font-medium text-blue-200 hover:bg-white/10 transition-colors">
                    <i class="fas fa-th-large w-4 mr-2 text-center"></i>Overview
                </a>
                <a href="/admin" class="flex items-center px-3 py-1.5 rounded-lg text-[11px] font-medium text-blue-200 hover:bg-white/10 transition-colors">
                    <i class="fas fa-shield-alt w-4 mr-2 text-center"></i>Admin
                </a>
                <a id="open-chat-btn" href="#" target="_blank" class="hidden items-center px-3 py-1.5 rounded-lg text-[11px] font-medium text-blue-200 hover:bg-white/10 transition-colors">
                    <i class="fas fa-comments w-4 mr-2 text-center"></i>Chat
                </a>
                <a href="/api/auth/logout" class="flex items-center px-3 py-1.5 rounded-lg text-[11px] font-medium text-blue-200 hover:bg-white/10 transition-colors">
                    <i class="fas fa-right-from-bracket w-4 mr-2 text-center"></i>Sign out
                </a>
            </div>

            <!-- Demo + Logout -->
            <div class="px-3 py-3 border-t border-blue-600/40">
                <button onclick="toggleDemoMode()" id="demo-mode-btn" class="w-full flex items-center justify-center px-3 py-2 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-white mb-2 transition-colors shadow">
                    <i class="fas fa-play-circle mr-2"></i>Demo Mode
                </button>
                <div class="flex items-center justify-between">
                    <p class="text-blue-300/50 text-[9px]">
                        <span id="last-updated" class="font-semibold">Loading...</span>
                    </p>
                    <button onclick="window.location.href='/overview'" class="text-blue-200 hover:text-white text-[11px] font-medium transition-colors">
                        <i class="fas fa-sign-out-alt mr-1"></i>Logout
                    </button>
                </div>
            </div>
        </aside>

        <!-- Main Content Area -->
        <div class="ml-56 min-h-screen">
        <div class="container mx-auto px-6 py-6">

            <!-- Loading State -->
            <div id="loading" class="text-center py-12">
                <i class="fas fa-spinner fa-spin text-5xl text-blue-600 mb-4"></i>
                <p class="text-gray-600 text-lg">Loading pipeline data...</p>
            </div>

            <!-- Error State -->
            <div id="error" class="hidden bg-red-50 border border-red-200 rounded-lg p-6">
                <div class="flex items-center">
                    <i class="fas fa-exclamation-circle text-red-500 text-2xl mr-3"></i>
                    <div>
                        <h3 class="text-red-800 font-semibold">Error Loading Data</h3>
                        <p id="error-message" class="text-red-600"></p>
                    </div>
                </div>
            </div>

            <!-- Dashboard Content -->
            <div id="dashboard" class="hidden">

                <!-- EXECUTIVE DASHBOARD View -->
                <div id="view-executive" class="view-content">
                    <div class="mb-6">
                        <h2 class="text-2xl font-bold text-gray-800 mb-2 flex items-center">
                            <i class="fas fa-tachometer-alt text-blue-600 mr-3"></i>
                            <span id="exec-company-name">Company</span> — Campaign Dashboard
                        </h2>
                        <p class="text-gray-500 text-sm">Executive summary of campaign performance vs targets</p>
                    </div>

                    <!-- KPI Cards Row -->
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <!-- Acceptance Rate -->
                        <div class="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500">
                            <div class="flex items-center justify-between mb-2">
                                <span class="text-sm font-medium text-gray-500 uppercase tracking-wide">Acceptance Rate</span>
                                <i class="fas fa-user-plus text-blue-400 text-lg"></i>
                            </div>
                            <div class="text-3xl font-bold text-gray-900 mb-1" id="exec-acceptance-rate">—</div>
                            <div class="flex items-center justify-between">
                                <span class="text-sm text-gray-400">Target: 20%</span>
                                <span id="exec-acceptance-badge" class="text-xs font-semibold px-2 py-1 rounded-full bg-gray-100 text-gray-500">—</span>
                            </div>
                            <div class="w-full bg-gray-200 rounded-full h-2 mt-3">
                                <div id="exec-acceptance-bar" class="h-2 rounded-full bg-blue-500 transition-all" style="width:0%"></div>
                            </div>
                        </div>

                        <!-- Leads per Month -->
                        <div class="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500">
                            <div class="flex items-center justify-between mb-2">
                                <span class="text-sm font-medium text-gray-500 uppercase tracking-wide">Leads / Month</span>
                                <i class="fas fa-chart-line text-green-400 text-lg"></i>
                            </div>
                            <div class="text-3xl font-bold text-gray-900 mb-1" id="exec-leads-month">—</div>
                            <div class="flex items-center justify-between">
                                <span class="text-sm text-gray-400">Target: 10/mo</span>
                                <span id="exec-leads-badge" class="text-xs font-semibold px-2 py-1 rounded-full bg-gray-100 text-gray-500">—</span>
                            </div>
                            <div class="w-full bg-gray-200 rounded-full h-2 mt-3">
                                <div id="exec-leads-bar" class="h-2 rounded-full bg-green-500 transition-all" style="width:0%"></div>
                            </div>
                        </div>

                        <!-- Followers per Month -->
                        <div class="bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-500">
                            <div class="flex items-center justify-between mb-2">
                                <span class="text-sm font-medium text-gray-500 uppercase tracking-wide">Followers / Month</span>
                                <i class="fas fa-users text-purple-400 text-lg"></i>
                            </div>
                            <div class="text-3xl font-bold text-gray-900 mb-1" id="exec-followers-month">—</div>
                            <div class="flex items-center justify-between">
                                <span class="text-sm text-gray-400">Target: 100/mo</span>
                                <span id="exec-followers-badge" class="text-xs font-semibold px-2 py-1 rounded-full bg-gray-100 text-gray-500">—</span>
                            </div>
                            <div class="w-full bg-gray-200 rounded-full h-2 mt-3">
                                <div id="exec-followers-bar" class="h-2 rounded-full bg-purple-500 transition-all" style="width:0%"></div>
                            </div>
                        </div>

                        <!-- Posts per Day -->
                        <div class="bg-white rounded-xl shadow-lg p-6 border-l-4 border-orange-500">
                            <div class="flex items-center justify-between mb-2">
                                <span class="text-sm font-medium text-gray-500 uppercase tracking-wide">Posts / Day</span>
                                <i class="fas fa-pen-fancy text-orange-400 text-lg"></i>
                            </div>
                            <div class="text-3xl font-bold text-gray-900 mb-1" id="exec-posts-day">Coming Soon</div>
                            <div class="flex items-center justify-between">
                                <span class="text-sm text-gray-400">Target: 1/day</span>
                                <span id="exec-posts-badge" class="text-xs font-semibold px-2 py-1 rounded-full bg-yellow-100 text-yellow-700">Pending</span>
                            </div>
                            <div class="w-full bg-gray-200 rounded-full h-2 mt-3">
                                <div id="exec-posts-bar" class="h-2 rounded-full bg-orange-500 transition-all" style="width:0%"></div>
                            </div>
                        </div>
                    </div>

                    <!-- Channel Summary Row -->
                    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                        <!-- NETWORK Summary -->
                        <div class="bg-white rounded-xl shadow p-6">
                            <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                                <i class="fas fa-project-diagram text-blue-500 mr-2"></i>Network (LinkedIn)
                            </h3>
                            <div id="exec-network-summary" class="space-y-3">
                                <div class="flex justify-between"><span class="text-gray-500">Total Invitations</span><span class="font-semibold" id="exec-net-invitations">—</span></div>
                                <div class="flex justify-between"><span class="text-gray-500">Accepted</span><span class="font-semibold" id="exec-net-accepted">—</span></div>
                                <div class="flex justify-between"><span class="text-gray-500">Avg Rate</span><span class="font-semibold" id="exec-net-rate">—</span></div>
                            </div>
                        </div>

                        <!-- ENGAGE Summary -->
                        <div class="bg-white rounded-xl shadow p-6">
                            <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                                <i class="fas fa-handshake text-green-500 mr-2"></i>Engage (Pipeline)
                            </h3>
                            <div id="exec-engage-summary" class="space-y-3">
                                <div class="flex justify-between"><span class="text-gray-500">Total Leads</span><span class="font-semibold" id="exec-eng-leads">—</span></div>
                                <div class="flex justify-between"><span class="text-gray-500">Campaign Duration</span><span class="font-semibold" id="exec-eng-duration">—</span></div>
                                <div class="flex justify-between"><span class="text-gray-500">Avg Leads/Month</span><span class="font-semibold" id="exec-eng-avg">—</span></div>
                            </div>
                        </div>
                    </div>
                </div>


                                <!-- PROMOTE View -->
                <div id="view-promote" class="view-content hidden">
                    <!-- Platform tabs -->
                    <div class="flex space-x-2 mb-6">
                        <button onclick="switchPlatform('linkedin')" id="ptab-linkedin"
                            class="platform-tab flex items-center px-5 py-2.5 rounded-lg text-sm font-semibold border-2 border-blue-600 bg-blue-600 text-white transition-all">
                            <i class="fab fa-linkedin mr-2"></i>LinkedIn
                        </button>
                        <button onclick="switchPlatform('twitter')" id="ptab-twitter"
                            class="platform-tab flex items-center px-5 py-2.5 rounded-lg text-sm font-semibold border-2 border-gray-300 text-gray-400 bg-white cursor-not-allowed transition-all" disabled>
                            <i class="fab fa-x-twitter mr-2"></i>Twitter / X
                            <span class="ml-2 text-xs bg-gray-100 text-gray-400 px-2 py-0.5 rounded-full">Soon</span>
                        </button>
                        <button onclick="switchPlatform('gmb')" id="ptab-gmb"
                            class="platform-tab flex items-center px-5 py-2.5 rounded-lg text-sm font-semibold border-2 border-gray-300 text-gray-400 bg-white cursor-not-allowed transition-all" disabled>
                            <i class="fab fa-google mr-2"></i>Google My Business
                            <span class="ml-2 text-xs bg-gray-100 text-gray-400 px-2 py-0.5 rounded-full">Soon</span>
                        </button>
                    </div>

                    <!-- Loading / Error states -->
                    <div id="promote-loading" class="hidden text-center py-16">
                        <i class="fas fa-spinner fa-spin text-4xl text-blue-500 mb-4"></i>
                        <p class="text-gray-500">Loading promote data...</p>
                    </div>
                    <div id="promote-error" class="hidden bg-red-50 border-l-4 border-red-500 p-6 rounded-lg">
                        <p class="font-semibold text-red-800"><i class="fas fa-exclamation-circle mr-2"></i>Could not load promote data</p>
                        <p id="promote-error-msg" class="text-red-600 text-sm mt-1"></p>
                        <p class="text-xs text-red-500 mt-2">Make sure the PROMOTE URL is set in Settings for this company.</p>
                    </div>

                    <!-- LinkedIn content -->
                    <div id="promote-linkedin" class="hidden">
                        <!-- KPI highlight cards -->
                        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                            <!-- Followers -->
                            <div class="bg-white rounded-xl shadow p-5 border-t-4 border-blue-500">
                                <p class="text-xs font-semibold text-gray-500 uppercase mb-1">Followers Now</p>
                                <p id="p-followers-now" class="text-3xl font-bold text-gray-800">—</p>
                                <p id="p-followers-growth" class="text-sm text-green-600 font-medium mt-1">—</p>
                                <p id="p-followers-start" class="text-xs text-gray-400 mt-0.5">—</p>
                            </div>
                            <!-- Posts / week -->
                            <div class="bg-white rounded-xl shadow p-5 border-t-4 border-yellow-500">
                                <p class="text-xs font-semibold text-gray-500 uppercase mb-1">Avg Posts / Week</p>
                                <p id="p-posts-per-week" class="text-3xl font-bold text-gray-800">—</p>
                                <div id="p-posts-goal-bar" class="mt-2"></div>
                                <p id="p-posts-total" class="text-xs text-gray-400 mt-1">—</p>
                            </div>
                            <!-- Engagement rate -->
                            <div class="bg-white rounded-xl shadow p-5 border-t-4 border-purple-500">
                                <p class="text-xs font-semibold text-gray-500 uppercase mb-1">Avg Engagement</p>
                                <p id="p-eng-rate" class="text-3xl font-bold text-gray-800">—</p>
                                <p id="p-eng-total" class="text-sm text-gray-500 mt-1">—</p>
                                <p id="p-eng-breakdown" class="text-xs text-gray-400 mt-0.5">—</p>
                            </div>
                            <!-- Impressions -->
                            <div class="bg-white rounded-xl shadow p-5 border-t-4 border-green-500">
                                <p class="text-xs font-semibold text-gray-500 uppercase mb-1">Total Impressions</p>
                                <p id="p-impressions" class="text-3xl font-bold text-gray-800">—</p>
                                <p id="p-reach" class="text-sm text-gray-500 mt-1">—</p>
                                <p id="p-date-range" class="text-xs text-gray-400 mt-0.5">—</p>
                            </div>
                        </div>

                        <!-- Charts row 1 -->
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                            <!-- Followers growth -->
                            <div class="bg-white rounded-xl shadow p-5">
                                <h3 class="text-sm font-bold text-gray-700 mb-4 flex items-center">
                                    <i class="fas fa-user-plus text-blue-500 mr-2"></i>Follower Growth
                                </h3>
                                <div class="relative h-48">
                                    <canvas id="p-chart-followers"></canvas>
                                </div>
                            </div>
                            <!-- Weekly posts vs goal -->
                            <div class="bg-white rounded-xl shadow p-5">
                                <h3 class="text-sm font-bold text-gray-700 mb-1 flex items-center">
                                    <i class="fas fa-calendar-check text-yellow-500 mr-2"></i>Weekly Posts vs Goal
                                    <span class="ml-auto text-xs font-normal text-gray-400">Goal: 5/week</span>
                                </h3>
                                <div class="relative h-48 mt-3">
                                    <canvas id="p-chart-posts"></canvas>
                                </div>
                            </div>
                        </div>

                        <!-- Charts row 2 -->
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                            <!-- Weekly engagements -->
                            <div class="bg-white rounded-xl shadow p-5">
                                <h3 class="text-sm font-bold text-gray-700 mb-4 flex items-center">
                                    <i class="fas fa-heart text-purple-500 mr-2"></i>Weekly Engagements
                                </h3>
                                <div class="relative h-48">
                                    <canvas id="p-chart-engagements"></canvas>
                                </div>
                            </div>
                            <!-- Weekly impressions -->
                            <div class="bg-white rounded-xl shadow p-5">
                                <h3 class="text-sm font-bold text-gray-700 mb-4 flex items-center">
                                    <i class="fas fa-eye text-green-500 mr-2"></i>Weekly Impressions &amp; Reach
                                </h3>
                                <div class="relative h-48">
                                    <canvas id="p-chart-impressions"></canvas>
                                </div>
                            </div>
                        </div>

                        <!-- Weekly posting consistency table -->
                        <div class="bg-white rounded-xl shadow p-5">
                            <h3 class="text-sm font-bold text-gray-700 mb-4 flex items-center">
                                <i class="fas fa-table text-indigo-500 mr-2"></i>Weekly Publishing Consistency
                                <span class="ml-auto text-xs font-normal text-gray-400">
                                    <span class="inline-block w-3 h-3 rounded-full bg-green-400 mr-1"></span>≥5
                                    <span class="inline-block w-3 h-3 rounded-full bg-yellow-400 mr-1 ml-2"></span>3–4
                                    <span class="inline-block w-3 h-3 rounded-full bg-red-400 mr-1 ml-2"></span>&lt;3
                                </span>
                            </h3>
                            <div id="p-weekly-table" class="overflow-x-auto"></div>
                        </div>
                    </div>
                </div>

                <!-- NETWORK View -->
                <div id="view-network" class="view-content hidden">
                    <div id="network-content">
                        <!-- Network content will be populated by JavaScript -->
                    </div>
                </div>

                <!-- ENGAGE View (formerly Overview) --><div id="view-engage" class="view-content hidden">
                <!-- Campaign Performance Summary Cards -->
                <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <!-- Total Leads Card -->
                    <div class="bg-white rounded-lg shadow p-6">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-gray-500 text-sm font-medium">Total Leads</p>
                                <p id="total-boxes" class="text-3xl font-bold text-gray-800 mt-1">0</p>
                            </div>
                            <div class="bg-blue-100 rounded-full p-3">
                                <i class="fas fa-users text-blue-600 text-2xl"></i>
                            </div>
                        </div>
                    </div>

                    <!-- Campaign Duration Card -->
                    <div class="bg-white rounded-lg shadow p-6">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-gray-500 text-sm font-medium">Campaign Duration</p>
                                <p id="campaign-months" class="text-3xl font-bold text-indigo-600 mt-1">0</p>
                                <p class="text-xs text-gray-500 mt-1">months running</p>
                            </div>
                            <div class="bg-indigo-100 rounded-full p-3">
                                <i class="fas fa-calendar-alt text-indigo-600 text-2xl"></i>
                            </div>
                        </div>
                    </div>

                    <!-- Average Leads per Month Card -->
                    <div class="bg-white rounded-lg shadow p-6">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-gray-500 text-sm font-medium">Avg Leads/Month</p>
                                <p id="avg-leads" class="text-3xl font-bold text-green-600 mt-1">0.0</p>
                                <p class="text-xs text-gray-500 mt-1">new leads/month</p>
                            </div>
                            <div class="bg-green-100 rounded-full p-3">
                                <i class="fas fa-chart-line text-green-600 text-2xl"></i>
                            </div>
                        </div>
                    </div>

                    <!-- Objective Achievement Card -->
                    <div class="bg-white rounded-lg shadow p-6">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-gray-500 text-sm font-medium">Objective Achievement</p>
                                <p id="objective-percentage" class="text-3xl font-bold text-purple-600 mt-1">0%</p>
                                <p class="text-xs text-gray-500 mt-1">of 10 leads/month</p>
                            </div>
                            <div id="objective-icon" class="bg-purple-100 rounded-full p-3">
                                <i class="fas fa-bullseye text-purple-600 text-2xl"></i>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Charts -->
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                    <div class="bg-white rounded-lg shadow p-6">
                        <h3 class="text-xl font-semibold text-gray-800 mb-4">
                            <i class="fas fa-chart-bar mr-2 text-blue-600"></i>
                            By Stage
                        </h3>
                        <canvas id="stageChart"></canvas>
                    </div>

                    <div class="bg-white rounded-lg shadow p-6">
                        <h3 class="text-xl font-semibold text-gray-800 mb-4">
                            <i class="fas fa-chart-bar mr-2 text-red-600"></i>
                            By FIT
                        </h3>
                        <canvas id="fitChart"></canvas>
                    </div>
                </div>

                <!-- Top Origins -->
                <div class="bg-white rounded-lg shadow p-6 mb-8">
                    <h3 class="text-xl font-semibold text-gray-800 mb-4">
                        <i class="fas fa-star mr-2 text-yellow-600"></i>
                        Top Origins
                    </h3>
                    <div id="origins-list" class="space-y-3"></div>
                </div>

                <!-- Recent Boxes -->
                <div class="bg-white rounded-lg shadow p-6">
                    <h3 class="text-xl font-semibold text-gray-800 mb-4">
                        <i class="fas fa-exclamation-circle mr-2 text-red-600"></i>
                        High FIT/INTEREST Opportunities
                    </h3>
                    <div class="overflow-x-auto">
                        <table class="min-w-full divide-y divide-gray-200">
                            <thead class="bg-gray-50">
                                <tr>
                                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stage</th>
                                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">FIT</th>
                                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">INTEREST</th>
                                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Last Updated</th>
                                </tr>
                            </thead>
                            <tbody id="recent-boxes" class="bg-white divide-y divide-gray-200"></tbody>
                        </table>
                    </div>
                </div>

                    <!-- Lead Velocity & Conversion Analysis -->
                    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
                        <!-- Monthly Lead Velocity -->
                        <div class="bg-white rounded-lg shadow p-6">
                            <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                                <i class="fas fa-tachometer-alt text-blue-500 mr-2"></i>Monthly Lead Velocity
                            </h3>
                            <div id="lead-velocity-chart" class="space-y-2">
                                <p class="text-gray-400 text-sm">Loading...</p>
                            </div>
                        </div>

                        <!-- Stage Conversion Rates -->
                        <div class="bg-white rounded-lg shadow p-6">
                            <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                                <i class="fas fa-filter text-green-500 mr-2"></i>Stage-to-Stage Conversion
                            </h3>
                            <div id="stage-conversion-chart" class="space-y-2">
                                <p class="text-gray-400 text-sm">Loading...</p>
                            </div>
                        </div>
                    </div>

                    <!-- Time in Stage Analysis -->
                    <div class="bg-white rounded-lg shadow p-6 mt-6">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <i class="fas fa-clock text-purple-500 mr-2"></i>Average Time in Stage
                        </h3>
                        <div id="time-in-stage-chart" class="space-y-2">
                            <p class="text-gray-400 text-sm">Loading...</p>
                        </div>
                    </div>
                </div>
                <!-- End ENGAGE View -->

                <!-- Print Report View -->
                <div id="view-print" class="view-content hidden">
                    <div class="bg-white rounded-lg shadow p-8">
                        <div class="flex justify-between items-center mb-6 no-print">
                            <h2 class="text-2xl font-bold text-gray-800">
                                <i class="fas fa-file-alt mr-2 text-blue-600"></i>
                                Complete Pipeline Report
                            </h2>
                            <button onclick="window.print()" class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg shadow flex items-center">
                                <i class="fas fa-print mr-2"></i>
                                Print Report
                            </button>
                        </div>

                        <!-- Print Header -->
                        <div class="print-header mb-8 pb-4 border-b-2 border-gray-200">
                            <h1 id="print-company-name" class="text-3xl font-bold text-gray-900 mb-2">Company Pipeline Report</h1>
                            <p class="text-gray-600">Generated on <span id="print-date"></span></p>
                        </div>

                        <!-- Campaign Summary Section -->
                        <div class="mb-8">
                            <h3 class="text-xl font-bold text-gray-800 mb-4 flex items-center">
                                <i class="fas fa-chart-bar mr-2 text-blue-600"></i>
                                Campaign Performance Summary
                            </h3>
                            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                                <div class="border border-gray-200 rounded-lg p-4">
                                    <p class="text-gray-600 text-sm font-medium">Total Leads</p>
                                    <p id="print-total-leads" class="text-2xl font-bold text-gray-900 mt-1">0</p>
                                </div>
                                <div class="border border-gray-200 rounded-lg p-4">
                                    <p class="text-gray-600 text-sm font-medium">Campaign Duration</p>
                                    <p id="print-duration" class="text-2xl font-bold text-indigo-600 mt-1">0 months</p>
                                </div>
                                <div class="border border-gray-200 rounded-lg p-4">
                                    <p class="text-gray-600 text-sm font-medium">Avg Leads/Month</p>
                                    <p id="print-avg-leads" class="text-2xl font-bold text-green-600 mt-1">0.0</p>
                                </div>
                                <div class="border border-gray-200 rounded-lg p-4">
                                    <p class="text-gray-600 text-sm font-medium">Objective Achievement</p>
                                    <p id="print-achievement" class="text-2xl font-bold text-purple-600 mt-1">0%</p>
                                </div>
                            </div>
                        </div>

                        <!-- Stage Distribution Section -->
                        <div class="mb-8">
                            <h3 class="text-xl font-bold text-gray-800 mb-4 flex items-center">
                                <i class="fas fa-layer-group mr-2 text-blue-600"></i>
                                Lead Distribution by Stage
                            </h3>
                            <div id="print-stage-table"></div>
                        </div>

                        <!-- FIT Distribution Section -->
                        <div class="mb-8">
                            <h3 class="text-xl font-bold text-gray-800 mb-4 flex items-center">
                                <i class="fas fa-check-circle mr-2 text-green-600"></i>
                                FIT Distribution
                            </h3>
                            <div id="print-fit-table"></div>
                        </div>

                        <!-- INTEREST Distribution Section -->
                        <div class="mb-8">
                            <h3 class="text-xl font-bold text-gray-800 mb-4 flex items-center">
                                <i class="fas fa-star mr-2 text-purple-600"></i>
                                INTEREST Distribution
                            </h3>
                            <div id="print-interest-table"></div>
                        </div>

                        <!-- Country Distribution Section -->
                        <div class="mb-8">
                            <h3 class="text-xl font-bold text-gray-800 mb-4 flex items-center">
                                <i class="fas fa-globe mr-2 text-blue-600"></i>
                                Geographic Distribution (Top 10)
                            </h3>
                            <div id="print-country-table"></div>
                        </div>

                        <!-- Monthly Performance Section -->
                        <div class="mb-8 page-break">
                            <h3 class="text-xl font-bold text-gray-800 mb-4 flex items-center">
                                <i class="fas fa-calendar-alt mr-2 text-indigo-600"></i>
                                Monthly Performance (Last 12 Months)
                            </h3>
                            <div id="print-monthly-table"></div>
                        </div>

                        <!-- High Value Opportunities Section -->
                        <div class="mb-8">
                            <h3 class="text-xl font-bold text-gray-800 mb-4 flex items-center">
                                <i class="fas fa-trophy mr-2 text-yellow-600"></i>
                                High Value Opportunities (Top 20)
                            </h3>
                            <div id="print-opportunities-table"></div>
                        </div>
                    </div>
                </div>

            </div>

                <!-- Comprehensive Report View -->
                <div id="view-report" class="view-content hidden">
                    <div class="bg-white rounded-lg shadow p-4 mb-4">
                        <div class="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 class="text-xl font-bold text-gray-800"><i class="fas fa-chart-bar mr-2 text-indigo-600"></i>Comprehensive Report</h2>
                                <p class="text-sm text-gray-500 mt-0.5">Promote · Network · Engage — every number pulled in, per client.</p>
                            </div>
                            <div class="flex flex-wrap items-center gap-2">
                                <div class="inline-flex rounded-lg border border-gray-300 overflow-hidden text-sm">
                                    <button id="rpt-scope-client" onclick="setReportScope('client')" class="px-3 py-1.5 font-medium bg-indigo-600 text-white">This client</button>
                                    <button id="rpt-scope-all" onclick="setReportScope('all')" class="px-3 py-1.5 font-medium bg-white text-gray-600">All clients</button>
                                </div>
                                <div class="inline-flex rounded-lg border border-gray-300 overflow-hidden text-sm">
                                    <button id="rpt-period-month" onclick="setReportPeriod('month')" class="px-3 py-1.5 font-medium bg-indigo-600 text-white">Monthly</button>
                                    <button id="rpt-period-week" onclick="setReportPeriod('week')" class="px-3 py-1.5 font-medium bg-white text-gray-600">Weekly</button>
                                </div>
                                <button onclick="openReportNewTab()" class="px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium"><i class="fas fa-external-link-alt mr-1"></i>Open</button>
                                <button onclick="printReportFrame()" class="px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium"><i class="fas fa-print mr-1"></i>Print</button>
                            </div>
                        </div>
                    </div>
                    <div id="report-loading" class="text-center py-16 text-gray-400"><i class="fas fa-spinner fa-spin text-2xl"></i><p class="mt-2 text-sm">Pulling Promote, Network and Engage data…</p></div>
                    <iframe id="report-frame" class="w-full rounded-lg border border-gray-200 bg-white hidden" style="height:calc(100vh - 180px);min-height:600px;" title="Comprehensive report"></iframe>
                </div>

            <!-- Settings View -->
            <div id="view-settings" class="view-content hidden">
                <!-- Streak API Key (shared across all companies) -->
                <div class="bg-white rounded-lg shadow p-6 mb-6 border-l-4 border-red-500">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-lg font-bold text-gray-800 flex items-center">
                            <i class="fas fa-key text-red-600 mr-3"></i>
                            Streak API Key
                        </h3>
                        <div id="streak-key-badge" class="text-sm text-gray-400">Checking...</div>
                    </div>
                    <p class="text-gray-600 text-sm mb-4">The Streak API key is shared across all companies. Enter your key from Streak Settings &rarr; Integrations &rarr; API.</p>
                    <div class="flex items-center justify-between mb-3">
                        <span class="text-sm font-medium text-gray-700">Current Key Status</span>
                        <span id="streak-key-masked" class="text-sm font-mono text-gray-500"></span>
                    </div>
                    <div class="flex gap-3">
                        <input type="password" id="streak-key-input-settings"
                            placeholder="Enter new Streak API key (e.g., strk_...)"
                            class="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 font-mono text-sm" />
                        <button onclick="saveStreakKeyFromSettings()"
                            class="px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg font-semibold hover:from-red-600 hover:to-red-700 transition-all shadow-lg flex items-center">
                            <i class="fas fa-save mr-2"></i>Save Key
                        </button>
                    </div>
                    <div id="streak-key-msg" class="mt-2 text-sm"></div>
                </div>

                <div class="bg-white rounded-lg shadow p-8">
                    <h2 class="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                        <i class="fas fa-cog text-blue-600 mr-3"></i>
                        <span id="settings-company-name">Company</span> Settings
                    </h2>
                    
                    <div class="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
                        <p class="text-sm text-blue-800">
                            <i class="fas fa-info-circle mr-2"></i>
                            <strong>Data Sources:</strong> Edit the source URLs for PROMOTE, NETWORK, and ENGAGE sections.
                        </p>
                    </div>

                    <form id="edit-sources-form" class="space-y-6" onsubmit="return false;">
                        <!-- PROMOTE Source -->
                        <div class="p-6 bg-yellow-50 border border-yellow-200 rounded-lg">
                            <h3 class="text-lg font-semibold text-gray-800 mb-3 flex items-center justify-between">
                                <span><i class="fas fa-bullhorn text-yellow-600 mr-2"></i>PROMOTE Data Source</span>
                                <span id="status-promote" class="hidden text-xs font-semibold px-2 py-1 rounded-full bg-green-100 text-green-700"><i class="fas fa-check-circle mr-1"></i>URL saved</span>
                            </h3>
                            <div class="space-y-2">
                                <label class="text-sm font-medium text-gray-700">Source URL:</label>
                                <input
                                    type="url"
                                    id="edit-promote-url"
                                    placeholder="https://..."
                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 font-mono text-sm"
                                />
                                <p class="text-xs text-gray-500 mt-2">
                                    <i class="fas fa-calendar-alt mr-1"></i>
                                    Marketing campaigns and promotional activities data source
                                </p>
                            </div>
                        </div>

                        <!-- NETWORK Source -->
                        <div class="p-6 bg-blue-50 border border-blue-200 rounded-lg">
                            <h3 class="text-lg font-semibold text-gray-800 mb-3 flex items-center justify-between">
                                <span><i class="fas fa-users text-blue-600 mr-2"></i>NETWORK Data Source</span>
                                <span id="status-network" class="hidden text-xs font-semibold px-2 py-1 rounded-full bg-green-100 text-green-700"><i class="fas fa-check-circle mr-1"></i>URL saved</span>
                            </h3>
                            <div class="space-y-3">
                                <div>
                                    <label class="text-sm font-medium text-gray-700">Google Sheets URL:</label>
                                    <input
                                        type="url"
                                        id="edit-network-url"
                                        placeholder="https://docs.google.com/spreadsheets/d/..."
                                        class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                                    />
                                </div>
                                <div>
                                    <label class="text-sm font-medium text-gray-700">Sheet GID (optional — extracted from URL automatically):</label>
                                    <input
                                        type="text"
                                        id="edit-network-gid"
                                        placeholder="e.g., 608600451"
                                        pattern="[0-9]*"
                                        class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                                    />
                                </div>
                                <p class="text-xs text-gray-500">
                                    <i class="fas fa-table mr-1"></i>
                                    LinkedIn networking data from Google Sheets — paste the full URL, GID is auto-extracted
                                </p>
                            </div>
                        </div>

                        <!-- STRAIGHT-IN (LinkedIn Outreach) -->
                        <div class="p-6 bg-cyan-50 border border-cyan-200 rounded-lg">
                            <h3 class="text-lg font-semibold text-gray-800 mb-3 flex items-center justify-between">
                                <span><i class="fab fa-linkedin text-cyan-600 mr-2"></i>Straight-in LinkedIn Outreach</span>
                                <span id="status-straightin" class="hidden text-xs font-semibold px-2 py-1 rounded-full bg-cyan-100 text-cyan-700"><i class="fas fa-check-circle mr-1"></i>Configured</span>
                            </h3>
                            <div class="space-y-2">
                                <label class="text-sm font-medium text-gray-700">Report ID:</label>
                                <input
                                    type="text"
                                    id="edit-straightin-report-id"
                                    placeholder="e.g., crp_q0CBl-1utF3wWfppyIX8SgVJo1mWOBB1"
                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 font-mono text-sm"
                                />
                                <p class="text-xs text-gray-500">
                                    <i class="fas fa-link mr-1"></i>
                                    From the Straight-in weekly report URL: prospecthub.straight-in.com/r/campaign-report/<strong>REPORT_ID</strong>
                                </p>
                            </div>
                        </div>

                        <!-- SERVICES AGREED -->
                        <div class="p-6 bg-slate-50 border border-slate-200 rounded-lg">
                            <h3 class="text-lg font-semibold text-gray-800 mb-1 flex items-center">
                                <i class="fas fa-list-check text-slate-600 mr-2"></i>Services agreed
                            </h3>
                            <p class="text-xs text-gray-500 mb-3">Only selected services count toward this client's efficiency score, and only their tabs show on the client dashboard.</p>
                            <div class="flex flex-wrap gap-4">
                                <label class="inline-flex items-center gap-2 text-sm font-medium text-gray-700"><input type="checkbox" id="edit-svc-promote" class="w-4 h-4">Promote</label>
                                <label class="inline-flex items-center gap-2 text-sm font-medium text-gray-700"><input type="checkbox" id="edit-svc-network" class="w-4 h-4">Network</label>
                                <label class="inline-flex items-center gap-2 text-sm font-medium text-gray-700"><input type="checkbox" id="edit-svc-engage" class="w-4 h-4">Engage</label>
                            </div>
                        </div>

                        <!-- ENGAGE Source -->
                        <div class="p-6 bg-green-50 border border-green-200 rounded-lg">
                            <h3 class="text-lg font-semibold text-gray-800 mb-3 flex items-center justify-between">
                                <span><i class="fas fa-handshake text-green-600 mr-2"></i>ENGAGE Data Source</span>
                                <span id="status-engage" class="hidden text-xs font-semibold px-2 py-1 rounded-full bg-green-100 text-green-700"><i class="fas fa-check-circle mr-1"></i>URL saved</span>
                            </h3>
                            <div class="space-y-2">
                                <label class="text-sm font-medium text-gray-700">Streak Pipeline URL:</label>
                                <input
                                    type="url"
                                    id="edit-engage-url"
                                    placeholder="https://www.streak.com/a/pipelines/..."
                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 font-mono text-sm"
                                />
                                <p class="text-xs text-gray-500 mt-2">
                                    <i class="fas fa-database mr-1"></i>
                                    Streak CRM pipeline data
                                </p>
                            </div>
                        </div>

                        <!-- GOOGLE CHAT Integration -->
                        <div class="p-6 bg-indigo-50 border border-indigo-200 rounded-lg">
                            <h3 class="text-lg font-semibold text-gray-800 mb-3 flex items-center justify-between">
                                <span><i class="fas fa-comments text-indigo-600 mr-2"></i>Google Chat Integration</span>
                                <span id="status-googlechat" class="hidden text-xs font-semibold px-2 py-1 rounded-full bg-indigo-100 text-indigo-700"><i class="fas fa-check-circle mr-1"></i>Configured</span>
                            </h3>
                            <div class="space-y-4">
                                <div>
                                    <label class="text-sm font-medium text-gray-700">Chat Space URL:</label>
                                    <input
                                        type="url"
                                        id="edit-googlechat-url"
                                        placeholder="https://chat.google.com/app/chat/AAAA-..."
                                        class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-mono text-sm"
                                    />
                                    <p class="text-xs text-gray-500 mt-1">
                                        <i class="fas fa-external-link-alt mr-1"></i>
                                        Link to the Google Chat space — used for the "Open Chat" button
                                    </p>
                                </div>
                                <div>
                                    <label class="text-sm font-medium text-gray-700">Webhook URL:</label>
                                    <input
                                        type="url"
                                        id="edit-googlechat-webhook"
                                        placeholder="https://chat.googleapis.com/v1/spaces/..."
                                        class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-mono text-sm"
                                    />
                                    <p class="text-xs text-gray-500 mt-1">
                                        <i class="fas fa-robot mr-1"></i>
                                        Webhook endpoint for automated messages (weekly reminders)
                                    </p>
                                </div>
                            </div>
                        </div>


                        <!-- SCHEDULED MESSAGES -->
                        <div class="p-6 bg-orange-50 border border-orange-200 rounded-lg">
                            <h3 class="text-lg font-semibold text-gray-800 mb-3 flex items-center justify-between">
                                <span><i class="fas fa-paper-plane text-orange-600 mr-2"></i>Scheduled Messages</span>
                                <button type="button" onclick="addMessageRow()" class="text-sm bg-orange-500 hover:bg-orange-600 text-white px-3 py-1 rounded-lg transition-colors">
                                    <i class="fas fa-plus mr-1"></i>Add Message
                                </button>
                            </h3>
                            <p class="text-xs text-gray-600 mb-4">
                                <i class="fas fa-info-circle mr-1"></i>
                                Configure automated messages sent to this company's Google Chat. Use dynamic variables: <code class="bg-orange-100 px-1 rounded">[leads:Lead]</code>, <code class="bg-orange-100 px-1 rounded">[leads:Contacted]</code>, <code class="bg-orange-100 px-1 rounded">[leads:Qualified]</code> etc. to insert live Streak counts.
                            </p>
                            <div id="messages-list" class="space-y-4">
                                <!-- Messages populated dynamically -->
                            </div>
                            <div id="no-messages" class="text-center py-6 text-gray-400">
                                <i class="fas fa-envelope-open text-3xl mb-2"></i>
                                <p class="text-sm">No scheduled messages yet. Click "Add Message" to create one.</p>
                            </div>
                        </div>

                        <!-- Save Button -->
                        <div class="flex items-center space-x-4 pt-4">
                            <button
                                type="button"
                                onclick="saveSourceURLs()"
                                class="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-blue-700 transition-all shadow-lg flex items-center justify-center"
                            >
                                <i class="fas fa-save mr-2"></i>
                                Save Changes
                            </button>
                            <button 
                                type="button"
                                onclick="updateSettingsView()"
                                class="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-all flex items-center"
                            >
                                <i class="fas fa-undo mr-2"></i>
                                Reset
                            </button>
                        </div>

                        <!-- Success/Error Messages -->
                        <div id="edit-sources-message" class="hidden mt-4"></div>
                    </form>

                    <!-- Add New Company Section -->
                    <div class="mt-10 pt-8 border-t-2 border-gray-200">
                        <h2 class="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                            <i class="fas fa-plus-circle text-green-600 mr-3"></i>
                            Add New Company
                        </h2>
                        
                        <div class="bg-gradient-to-r from-green-50 to-blue-50 border-l-4 border-green-500 p-4 mb-6">
                            <p class="text-sm text-gray-800">
                                <i class="fas fa-info-circle mr-2"></i>
                                <strong>Quick Setup:</strong> Add a new company by providing its details below. The company will be immediately available in the dashboard.
                            </p>
                        </div>

                        <form id="add-company-form" class="space-y-6" onsubmit="return false;">
                            <!-- Company Name -->
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-2">
                                    <i class="fas fa-building text-blue-600 mr-2"></i>
                                    Company Name *
                                </label>
                                <input 
                                    type="text" 
                                    id="new-company-name" 
                                    placeholder="e.g., Acme Corporation"
                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    required
                                />
                                <p class="text-xs text-gray-500 mt-1">Display name for the company</p>
                            </div>

                            <!-- Company Key -->
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-2">
                                    <i class="fas fa-key text-purple-600 mr-2"></i>
                                    Company Key *
                                </label>
                                <input 
                                    type="text" 
                                    id="new-company-key" 
                                    placeholder="e.g., acme-corp"
                                    pattern="[a-z0-9-]+"
                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono"
                                    required
                                />
                                <p class="text-xs text-gray-500 mt-1">Lowercase letters, numbers, and hyphens only (e.g., acme-corp)</p>
                            </div>

                            <!-- Group -->
                            <!-- Streak Pipeline Key -->
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-2">
                                    <i class="fas fa-database text-green-600 mr-2"></i>
                                    Streak Pipeline Key *
                                </label>
                                <textarea
                                    id="new-pipeline-key"
                                    rows="3"
                                    placeholder="e.g., agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F..."
                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                                    required
                                ></textarea>
                                <p class="text-xs text-gray-500 mt-1">The unique pipeline identifier from Streak CRM</p>
                            </div>

                            <!-- ENGAGE URL (Streak Pipeline URL) -->
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-2">
                                    <i class="fas fa-handshake text-green-600 mr-2"></i>
                                    ENGAGE URL (Streak Pipeline URL) *
                                </label>
                                <input 
                                    type="url" 
                                    id="new-engage-url" 
                                    placeholder="https://www.streak.com/a/pipelines/..."
                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                                    required
                                />
                                <p class="text-xs text-gray-500 mt-1">Full Streak pipeline URL for CRM data</p>
                            </div>

                            <!-- NETWORK URL (Optional) -->
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-2">
                                    <i class="fas fa-users text-blue-600 mr-2"></i>
                                    NETWORK URL (Google Sheets URL)
                                    <span class="text-gray-400 text-xs ml-2">(Optional)</span>
                                </label>
                                <input 
                                    type="url" 
                                    id="new-network-url" 
                                    placeholder="https://docs.google.com/spreadsheets/d/..."
                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                                />
                                <p class="text-xs text-gray-500 mt-1">Google Sheets URL for LinkedIn networking data</p>
                            </div>

                            <!-- Network Sheet GID (Optional) -->
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-2">
                                    <i class="fas fa-table text-blue-600 mr-2"></i>
                                    Network Sheet GID
                                    <span class="text-gray-400 text-xs ml-2">(Optional)</span>
                                </label>
                                <input 
                                    type="text" 
                                    id="new-network-gid" 
                                    placeholder="e.g., 608600451"
                                    pattern="[0-9]*"
                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono"
                                />
                                <p class="text-xs text-gray-500 mt-1">The gid parameter from your Google Sheets URL (numbers only)</p>
                            </div>

                            <!-- Straight-in Report ID (Optional) -->
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-2">
                                    <i class="fab fa-linkedin text-cyan-600 mr-2"></i>
                                    Straight-in Report ID
                                    <span class="text-gray-400 text-xs ml-2">(Optional)</span>
                                </label>
                                <input
                                    type="text"
                                    id="new-straightin-report-id"
                                    placeholder="e.g., crp_q0CBl-1utF3wWfppyIX8SgVJo1mWOBB1"
                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 font-mono text-sm"
                                />
                                <p class="text-xs text-gray-500 mt-1">From the Straight-in weekly report URL</p>
                            </div>

                            <!-- Services agreed -->
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-2">
                                    <i class="fas fa-list-check text-slate-600 mr-2"></i>Services agreed
                                </label>
                                <div class="flex flex-wrap gap-4">
                                    <label class="inline-flex items-center gap-2 text-sm font-medium text-gray-700"><input type="checkbox" id="new-svc-promote" class="w-4 h-4" checked>Promote</label>
                                    <label class="inline-flex items-center gap-2 text-sm font-medium text-gray-700"><input type="checkbox" id="new-svc-network" class="w-4 h-4" checked>Network</label>
                                    <label class="inline-flex items-center gap-2 text-sm font-medium text-gray-700"><input type="checkbox" id="new-svc-engage" class="w-4 h-4" checked>Engage</label>
                                </div>
                                <p class="text-xs text-gray-500 mt-1">Unchecked services are excluded from the efficiency score and hidden on the client dashboard.</p>
                            </div>

                            <!-- PROMOTE URL (Optional) -->
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-2">
                                    <i class="fas fa-bullhorn text-yellow-600 mr-2"></i>
                                    PROMOTE URL
                                    <span class="text-gray-400 text-xs ml-2">(Optional)</span>
                                </label>
                                <input 
                                    type="url" 
                                    id="new-promote-url" 
                                    placeholder="https://..."
                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                                />
                                <p class="text-xs text-gray-500 mt-1">URL for marketing campaigns and promotional activities</p>
                            </div>

                            <!-- Google Chat Webhook URL (Optional) -->
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-2">
                                    <i class="fas fa-comments text-indigo-600 mr-2"></i>
                                    Google Chat Space URL
                                    <span class="text-gray-400 text-xs ml-2">(Optional)</span>
                                </label>
                                <input
                                    type="url"
                                    id="new-googlechat-url"
                                    placeholder="https://chat.google.com/app/chat/AAAA-..."
                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-mono text-sm"
                                />
                                <p class="text-xs text-gray-500 mt-1">Link to the Google Chat space for this company</p>
                            </div>

                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-2">
                                    <i class="fas fa-robot text-indigo-600 mr-2"></i>
                                    Google Chat Webhook URL
                                    <span class="text-gray-400 text-xs ml-2">(Optional)</span>
                                </label>
                                <input
                                    type="url"
                                    id="new-googlechat-webhook"
                                    placeholder="https://chat.googleapis.com/v1/spaces/..."
                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-mono text-sm"
                                />
                                <p class="text-xs text-gray-500 mt-1">Webhook endpoint for sending automated messages</p>
                            </div>

                            <!-- Action Buttons -->
                            <div class="flex items-center space-x-4 pt-4">
                                <button
                                    type="button"
                                    onclick="addNewCompany()"
                                    class="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-green-600 hover:to-green-700 transition-all shadow-lg flex items-center justify-center"
                                >
                                    <i class="fas fa-plus-circle mr-2"></i>
                                    Add Company
                                </button>
                                <button 
                                    type="button"
                                    onclick="resetAddCompanyForm()"
                                    class="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-all flex items-center"
                                >
                                    <i class="fas fa-undo mr-2"></i>
                                    Reset
                                </button>
                            </div>

                            <!-- Success/Error Messages -->
                            <div id="add-company-message" class="hidden mt-4"></div>
                        </form>
                    </div>

                    <div class="bg-gray-50 border border-gray-200 rounded-lg p-4 mt-6">
                        <p class="text-sm text-gray-700">
                            <i class="fas fa-shield-alt text-green-600 mr-2"></i>
                            <strong>Note:</strong> New companies are added to the current session only. For persistent storage, please configure in the application settings.
                        </p>
                    </div>
                </div>
            </div>

            <!-- Onboarding View -->

                        <div id="view-onboarding" class="view-content hidden">
                <div class="bg-white rounded-lg shadow p-8">
                    <h2 class="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                        <i class="fas fa-rocket text-green-600 mr-3"></i>
                        <span><span id="onboarding-company-name">Company</span> Onboarding Status</span>
                    </h2>
                    
                    <div class="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
                        <p class="text-sm text-blue-800">
                            <i class="fas fa-info-circle mr-2"></i>
                            <strong>Onboarding Tracker:</strong> Monitor the onboarding progress and status from Notion.so
                        </p>
                    </div>

                    <!-- Notion Integration Status -->
                    <div class="mb-6 p-6 bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg">
                        <h3 class="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                            <i class="fas fa-plug text-purple-600 mr-2"></i>
                            Notion Integration
                        </h3>
                        <div id="notion-status" class="space-y-3">
                            <div class="bg-yellow-50 border-l-4 border-yellow-500 p-4">
                                <p class="text-sm text-yellow-800">
                                    <i class="fas fa-exclamation-triangle mr-2"></i>
                                    <strong>Configuration Needed:</strong> Notion.so URL not configured yet. Please provide the Notion.so link to fetch onboarding data.
                                </p>
                            </div>
                        </div>
                    </div>

                    <!-- Onboarding Data Display -->
                    <div id="onboarding-data" class="hidden">
                        <!-- Onboarding Progress -->
                        <div class="mb-6">
                            <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                                <i class="fas fa-tasks text-blue-600 mr-2"></i>
                                Onboarding Progress
                            </h3>
                            <div class="bg-gray-100 rounded-lg p-4">
                                <div class="flex items-center justify-between mb-2">
                                    <span class="text-sm font-medium text-gray-700">Overall Progress</span>
                                    <span id="progress-percentage" class="text-sm font-bold text-blue-600">0%</span>
                                </div>
                                <div class="w-full bg-gray-300 rounded-full h-4">
                                    <div id="progress-bar" class="bg-gradient-to-r from-blue-500 to-green-500 h-4 rounded-full transition-all duration-500" style="width: 0%"></div>
                                </div>
                            </div>
                        </div>

                        <!-- Onboarding Steps -->
                        <div class="mb-6">
                            <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                                <i class="fas fa-list-check text-green-600 mr-2"></i>
                                Onboarding Steps
                            </h3>
                            <div id="onboarding-steps" class="space-y-3">
                                <!-- Steps will be dynamically loaded here -->
                            </div>
                        </div>

                        <!-- Next Actions -->
                        <div>
                            <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                                <i class="fas fa-arrow-right text-orange-600 mr-2"></i>
                                Next Actions
                            </h3>
                            <div id="next-actions" class="space-y-3">
                                <!-- Next actions will be dynamically loaded here -->
                            </div>
                        </div>
                    </div>

                    <!-- Configuration Form -->
                    <div id="onboarding-config" class="mt-8 p-6 bg-gray-50 border border-gray-200 rounded-lg">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <i class="fas fa-cog text-gray-600 mr-2"></i>
                            Configure Notion Integration
                        </h3>
                        <form id="notion-config-form" class="space-y-4" onsubmit="return false;">
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-2">
                                    Notion.so Page URL
                                </label>
                                <input 
                                    type="url" 
                                    id="notion-url" 
                                    placeholder="https://www.notion.so/..."
                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-mono text-sm"
                                />
                                <p class="text-xs text-gray-500 mt-1">Paste the Notion page URL that contains the onboarding data</p>
                            </div>
                            <button 
                                type="button"
                                onclick="saveNotionConfig()"
                                class="bg-gradient-to-r from-purple-500 to-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-purple-600 hover:to-purple-700 transition-all shadow-lg"
                            >
                                <i class="fas fa-save mr-2"></i>
                                Save & Fetch Data
                            </button>
                        </form>
                    </div>

                    <div class="bg-gray-50 border border-gray-200 rounded-lg p-4 mt-6">
                        <p class="text-sm text-gray-700">
                            <i class="fas fa-lightbulb text-yellow-500 mr-2"></i>
                            <strong>Note:</strong> This feature will fetch onboarding status data from your Notion.so page once configured. Make sure the page is publicly accessible or provide API credentials.
                        </p>
                    </div>
                </div>
            </div>

            <!-- Google Sheets Integration Section -->
            <div class="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg shadow-lg p-8 mt-8 border border-green-200">
                <div class="flex items-center mb-6">
                    <div class="bg-green-500 rounded-full p-3 mr-4">
                        <i class="fas fa-table text-white text-2xl"></i>
                    </div>
                    <div>
                        <h2 class="text-2xl font-bold text-gray-800">Google Sheets Integration</h2>
                        <p class="text-gray-600">Pull live data directly into your spreadsheets</p>
                    </div>
                </div>

                <div class="bg-white rounded-lg p-6 shadow mb-6">
                    <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                        <i class="fas fa-info-circle text-blue-500 mr-2"></i>
                        How to Use
                    </h3>
                    <p class="text-gray-700 mb-4">
                        Use the <code class="bg-gray-100 px-2 py-1 rounded text-sm font-mono">IMPORTDATA()</code> function in Google Sheets to import live data from your pipeline.
                        The data updates automatically when you refresh your sheet.
                    </p>
                    <div class="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
                        <p class="text-sm text-blue-800">
                            <strong>Tip:</strong> Copy the formulas below and paste them directly into your Google Sheets cells.
                        </p>
                    </div>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <!-- General Metrics -->
                    <div class="bg-white rounded-lg p-6 shadow">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <i class="fas fa-chart-bar text-purple-500 mr-2"></i>
                            General Metrics
                        </h3>
                        <div class="space-y-3">
                            <div class="border-b pb-3">
                                <p class="text-sm font-medium text-gray-700 mb-1">Total Boxes</p>
                                <code class="bg-gray-100 px-3 py-2 rounded text-xs block font-mono text-gray-800 overflow-x-auto">
                                    =IMPORTDATA("https://client.gershoncrm.com/api/sheets/total")
                                </code>
                            </div>

                        </div>
                    </div>

                    <!-- By Stage -->
                    <div class="bg-white rounded-lg p-6 shadow">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <i class="fas fa-layer-group text-blue-500 mr-2"></i>
                            By Stage (Active Stages)
                        </h3>
                        <div class="space-y-3">
                            <div class="border-b pb-3">
                                <p class="text-sm font-medium text-gray-700 mb-1">Closing</p>
                                <code class="bg-gray-100 px-3 py-2 rounded text-xs block font-mono text-gray-800 overflow-x-auto">
                                    =IMPORTDATA("https://client.gershoncrm.com/api/sheets/stage/Closing/count")
                                </code>
                            </div>
                            <div class="border-b pb-3">
                                <p class="text-sm font-medium text-gray-700 mb-1">Negotiating</p>
                                <code class="bg-gray-100 px-3 py-2 rounded text-xs block font-mono text-gray-800 overflow-x-auto">
                                    =IMPORTDATA("https://client.gershoncrm.com/api/sheets/stage/Negotiating/count")
                                </code>
                            </div>
                            <div class="border-b pb-3">
                                <p class="text-sm font-medium text-gray-700 mb-1">Nurtering</p>
                                <code class="bg-gray-100 px-3 py-2 rounded text-xs block font-mono text-gray-800 overflow-x-auto">
                                    =IMPORTDATA("https://client.gershoncrm.com/api/sheets/stage/Nurtering/count")
                                </code>
                            </div>
                            <div class="pb-3">
                                <p class="text-sm font-medium text-gray-700 mb-1">Proposal Sent</p>
                                <code class="bg-gray-100 px-3 py-2 rounded text-xs block font-mono text-gray-800 overflow-x-auto">
                                    =IMPORTDATA("https://client.gershoncrm.com/api/sheets/stage/Proposal Sent/count")
                                </code>
                            </div>
                        </div>
                    </div>

                    <!-- By FIT -->
                    <div class="bg-white rounded-lg p-6 shadow">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <i class="fas fa-check-circle text-green-500 mr-2"></i>
                            By FIT
                        </h3>
                        <div class="space-y-3">
                            <div class="border-b pb-3">
                                <p class="text-sm font-medium text-gray-700 mb-1">High FIT</p>
                                <code class="bg-gray-100 px-3 py-2 rounded text-xs block font-mono text-gray-800 overflow-x-auto">
                                    =IMPORTDATA("https://client.gershoncrm.com/api/sheets/fit/high/count")
                                </code>
                            </div>
                            <div class="border-b pb-3">
                                <p class="text-sm font-medium text-gray-700 mb-1">Medium FIT</p>
                                <code class="bg-gray-100 px-3 py-2 rounded text-xs block font-mono text-gray-800 overflow-x-auto">
                                    =IMPORTDATA("https://client.gershoncrm.com/api/sheets/fit/medium/count")
                                </code>
                            </div>
                            <div class="pb-3">
                                <p class="text-sm font-medium text-gray-700 mb-1">Low FIT</p>
                                <code class="bg-gray-100 px-3 py-2 rounded text-xs block font-mono text-gray-800 overflow-x-auto">
                                    =IMPORTDATA("https://client.gershoncrm.com/api/sheets/fit/low/count")
                                </code>
                            </div>
                        </div>
                    </div>
                    
                    <!-- By INTEREST -->
                    <div class="bg-white rounded-lg p-6 shadow">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <i class="fas fa-star text-purple-500 mr-2"></i>
                            By INTEREST
                        </h3>
                        <div class="space-y-3">
                            <div class="border-b pb-3">
                                <p class="text-sm font-medium text-gray-700 mb-1">High INTEREST</p>
                                <code class="bg-gray-100 px-3 py-2 rounded text-xs block font-mono text-gray-800 overflow-x-auto">
                                    =IMPORTDATA("https://client.gershoncrm.com/api/sheets/interest/high/count")
                                </code>
                            </div>
                            <div class="border-b pb-3">
                                <p class="text-sm font-medium text-gray-700 mb-1">Medium INTEREST</p>
                                <code class="bg-gray-100 px-3 py-2 rounded text-xs block font-mono text-gray-800 overflow-x-auto">
                                    =IMPORTDATA("https://client.gershoncrm.com/api/sheets/interest/medium/count")
                                </code>
                            </div>
                            <div class="pb-3">
                                <p class="text-sm font-medium text-gray-700 mb-1">Low INTEREST</p>
                                <code class="bg-gray-100 px-3 py-2 rounded text-xs block font-mono text-gray-800 overflow-x-auto">
                                    =IMPORTDATA("https://client.gershoncrm.com/api/sheets/interest/low/count")
                                </code>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Company-Specific Tracking (Dynamic) -->
                    <div class="bg-white rounded-lg p-6 shadow col-span-1 lg:col-span-2">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <i class="fas fa-building text-indigo-500 mr-2"></i>
                            <span id="sheets-company-title">Company Lead Tracking (10 Leads/Month Objective)</span>
                        </h3>
                        
                        <div class="bg-indigo-50 border-l-4 border-indigo-500 p-4 mb-4 rounded">
                            <p class="text-sm text-indigo-800">
                                <strong>Current Company:</strong> <span id="sheets-company-name" class="font-semibold"></span>
                            </p>
                            <p class="text-sm text-indigo-700 mt-1">
                                These formulas are specific to the currently selected company. Switch companies to see different formulas.
                            </p>
                        </div>
                        
                        <h4 class="text-md font-semibold text-gray-800 mb-3">Total Leads Formula:</h4>
                        <div class="border-b pb-4 mb-4">
                            <p class="text-sm font-medium text-gray-700 mb-2">Get total number of leads for <span id="sheets-total-company"></span></p>
                            <code id="sheets-total-formula" class="bg-gray-100 px-3 py-2 rounded text-xs block font-mono text-gray-800 overflow-x-auto">
                                =IMPORTDATA("https://client.gershoncrm.com/api/sheets/mabsilico/total")
                            </code>
                        </div>
                        
                        <h4 class="text-md font-semibold text-gray-800 mb-3">Time-Based Tracking Formulas:</h4>
                        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                            <div class="border-b pb-3">
                                <p class="text-sm font-medium text-gray-700 mb-2">📅 Campaign Duration</p>
                                <code id="sheets-duration-formula" class="bg-gray-100 px-3 py-2 rounded text-xs block font-mono text-gray-800 overflow-x-auto">
                                    =IMPORTDATA("https://client.gershoncrm.com/api/sheets/mabsilico/duration/total")
                                </code>
                                <p class="text-xs text-gray-500 mt-1">Returns months</p>
                            </div>
                            <div class="border-b pb-3">
                                <p class="text-sm font-medium text-gray-700 mb-2">🔥 Past Week</p>
                                <code id="sheets-week-formula" class="bg-gray-100 px-3 py-2 rounded text-xs block font-mono text-gray-800 overflow-x-auto">
                                    =IMPORTDATA("https://client.gershoncrm.com/api/sheets/mabsilico/week/count")
                                </code>
                            </div>
                            <div class="border-b pb-3">
                                <p class="text-sm font-medium text-gray-700 mb-2">January 2026</p>
                                <code id="sheets-jan-formula" class="bg-gray-100 px-3 py-2 rounded text-xs block font-mono text-gray-800 overflow-x-auto">
                                    =IMPORTDATA("https://client.gershoncrm.com/api/sheets/mabsilico/month/2026-01/count")
                                </code>
                            </div>
                            <div class="pb-3">
                                <p class="text-sm font-medium text-gray-700 mb-2">December 2025</p>
                                <code id="sheets-dec-formula" class="bg-gray-100 px-3 py-2 rounded text-xs block font-mono text-gray-800 overflow-x-auto">
                                    =IMPORTDATA("https://client.gershoncrm.com/api/sheets/mabsilico/month/2025-12/count")
                                </code>
                            </div>
                        </div>
                        
                        <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                            <h4 class="text-sm font-semibold text-blue-900 mb-2">📋 Formula Patterns:</h4>
                            <div class="space-y-2 text-xs text-blue-800">
                                <p>• <strong>Total Leads:</strong> <code class="bg-white px-2 py-1 rounded">/api/sheets/<span id="pattern-company-1">COMPANY</span>/total</code></p>
                                <p>• <strong>Campaign Duration:</strong> <code class="bg-white px-2 py-1 rounded">/api/sheets/<span id="pattern-company-4">COMPANY</span>/duration/total</code> (months)</p>
                                <p>• <strong>Weekly Leads:</strong> <code class="bg-white px-2 py-1 rounded">/api/sheets/<span id="pattern-company-2">COMPANY</span>/week/count</code></p>
                                <p>• <strong>Monthly Leads:</strong> <code class="bg-white px-2 py-1 rounded">/api/sheets/<span id="pattern-company-3">COMPANY</span>/month/YYYY-MM/count</code></p>
                                <p>• <strong>Achievement %:</strong> <code class="bg-white px-2 py-1 rounded">=IMPORTDATA(url)/10*100</code></p>
                            </div>
                        </div>
                        
                        <div class="mt-4 bg-green-50 border border-green-200 rounded-lg p-3">
                            <p class="text-xs text-green-800">
                                <strong>💡 Tip:</strong> Replace YYYY-MM with any month (e.g., 2026-02, 2025-11) to track different periods.
                            </p>
                        </div>
                    </div>
                </div>

                <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-6">
                    <div class="flex items-start">
                        <i class="fas fa-lightbulb text-yellow-600 text-lg mt-1 mr-3"></i>
                        <div>
                            <h4 class="font-semibold text-yellow-900 mb-2">Advanced Tips</h4>
                            <ul class="text-sm text-yellow-800 space-y-1">
                                <li>• <strong>Company Tracking:</strong> Use /api/sheets/COMPANY_NAME/total for any company</li>
                                <li>• <strong>Monthly Tracking:</strong> Use /api/sheets/COMPANY_NAME/month/YYYY-MM/count</li>
                                <li>• <strong>Objective:</strong> Track progress toward 10 leads/month goal per company</li>
                                <li>• You can also query other stages (e.g., "Contacted", "Pitched", "Scheduled", "Lead") by replacing the stage name in the URL</li>
                                <li>• Use these formulas in your weekly reports for automatic data updates</li>
                                <li>• Combine with Google Sheets charts for custom visualizations</li>
                                <li>• Data refreshes automatically when you reopen or refresh your Google Sheet</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <script>
            // Register Chart.js datalabels plugin
            Chart.register(ChartDataLabels);
            
            let stageChart, fitChart;
            let currentData = null;
            let currentCompany = 'mabsilico'; // Default company
            let isDemoMode = false;
            let realData = null;

            function generateDemoData() {
                const now = new Date();
                const monthlyLeads = [];
                const counts = [8, 12, 15, 11, 18, 22, 14, 19, 25, 21, 28, 32];
                for (let i = 11; i >= 0; i--) {
                    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
                    const y = d.getFullYear();
                    const m = d.getMonth() + 1;
                    const count = counts[11 - i];
                    monthlyLeads.push({
                        month: y + '-' + String(m).padStart(2, '0'),
                        monthName: d.toLocaleString('en-US', { month: 'short', year: 'numeric' }),
                        count: count,
                        objective: 10,
                        percentage: parseFloat(((count / 10) * 100).toFixed(1)),
                        status: count >= 10 ? 'achieved' : 'pending'
                    });
                }
                return {
                    company: 'Acme Corporation',
                    companyKey: 'demo',
                    totalBoxes: 247,
                    campaignDurationMonths: 12,
                    firstLeadDate: new Date(now.getFullYear() - 1, now.getMonth(), 1).toISOString(),
                    networkData: {
                        totalInvitations: 8420,
                        totalAccepted: 3650,
                        avgAcceptanceRate: 43.3,
                        weeklyData: Array.from({length: 52}, (_, i) => ({
                            week: 'W' + (i+1),
                            sent: Math.floor(120 + Math.random() * 80),
                            accepted: Math.floor(45 + Math.random() * 40),
                            rate: parseFloat((35 + Math.random() * 20).toFixed(1))
                        })),
                        monthlyData: Array.from({length: 12}, (_, i) => {
                            const d = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
                            const sent = Math.floor(450 + i * 30 + Math.random() * 100);
                            const accepted = Math.floor(sent * (0.38 + i * 0.008));
                            return {
                                month: d.toLocaleString('en-US', { month: 'short', year: 'numeric' }),
                                sent: sent,
                                accepted: accepted,
                                rate: parseFloat(((accepted/sent)*100).toFixed(1))
                            };
                        })
                    },
                    stageDistribution: { 'Lead': 52, 'Contacted': 68, 'Engaged': 45, 'Call Scheduled': 38, 'Proposal Sent': 22, 'Negotiation': 14, 'Won': 8 },
                    originDistribution: { 'LinkedIn': 112, 'Referral': 48, 'Email Campaign': 42, 'Website': 28, 'Event': 17 },
                    fitDistribution: { 'High': 98, 'Medium': 87, 'Low': 35, 'Not Set': 27 },
                    fitPercentages: { 'High': '39.7', 'Medium': '35.2', 'Low': '14.2', 'Not Set': '10.9' },
                    interestDistribution: { 'High': 82, 'Medium': 95, 'Low': 42, 'Not Set': 28 },
                    interestPercentages: { 'High': '33.2', 'Medium': '38.5', 'Low': '17.0', 'Not Set': '11.3' },
                    countryDistribution: { 'United States': 98, 'United Kingdom': 42, 'France': 35, 'Germany': 28, 'Canada': 24, 'Other': 20 },
                    languageDistribution: { 'English': 172, 'French': 40, 'German': 20, 'Spanish': 15 },
                    freshnessDistribution: { 'High (>0.5)': 85, 'Medium (0.2-0.5)': 102, 'Low (<0.2)': 60 },
                    monthlyLeads: monthlyLeads,
                    leadObjective: 10,
                    averageLeadsPerMonth: 18.8,
                    averagePercentage: 188.0,
                    recentBoxes: [
                        { name: 'Microsoft Corp', stage: 'Negotiation', fit: 'High', interest: 'High', country: 'United States', lastUpdated: new Date(Date.now() - 86400000).toISOString() },
                        { name: 'Salesforce Inc', stage: 'Proposal Sent', fit: 'High', interest: 'High', country: 'United States', lastUpdated: new Date(Date.now() - 172800000).toISOString() },
                        { name: 'SAP SE', stage: 'Call Scheduled', fit: 'High', interest: 'Medium', country: 'Germany', lastUpdated: new Date(Date.now() - 259200000).toISOString() },
                        { name: 'Oracle Corp', stage: 'Engaged', fit: 'High', interest: 'High', country: 'United States', lastUpdated: new Date(Date.now() - 345600000).toISOString() },
                        { name: 'ServiceNow', stage: 'Proposal Sent', fit: 'High', interest: 'High', country: 'United States', lastUpdated: new Date(Date.now() - 432000000).toISOString() },
                        { name: 'Workday Inc', stage: 'Negotiation', fit: 'Medium', interest: 'High', country: 'United States', lastUpdated: new Date(Date.now() - 518400000).toISOString() },
                        { name: 'HubSpot', stage: 'Call Scheduled', fit: 'High', interest: 'Medium', country: 'United States', lastUpdated: new Date(Date.now() - 604800000).toISOString() },
                        { name: 'Datadog', stage: 'Engaged', fit: 'High', interest: 'High', country: 'France', lastUpdated: new Date(Date.now() - 691200000).toISOString() }
                    ]
                };
            }

            function toggleDemoMode() {
                isDemoMode = !isDemoMode;
                var btn = document.getElementById('demo-mode-btn');
                if (isDemoMode) {
                    realData = currentData;
                    currentData = generateDemoData();
                    btn.innerHTML = '<i class="fas fa-stop-circle mr-2"></i>Exit Demo';
                    btn.classList.remove('bg-amber-500', 'hover:bg-amber-400');
                    btn.classList.add('bg-red-500', 'hover:bg-red-400');
                    document.getElementById('dashboard-title').textContent = 'Acme Corporation - Pipeline Report';
                    document.getElementById('loading').classList.add('hidden');
                    document.getElementById('dashboard').classList.remove('hidden');
                    updateDashboard(currentData);
                    updateExecutiveDashboard();
                    updateEngageAnalytics();
                    switchView('executive');
                } else {
                    currentData = realData;
                    btn.innerHTML = '<i class="fas fa-play-circle mr-2"></i>Demo Mode';
                    btn.classList.remove('bg-red-500', 'hover:bg-red-400');
                    btn.classList.add('bg-amber-500', 'hover:bg-amber-400');
                    if (currentData) {
                        var cn = currentData.company || 'Company';
                        document.getElementById('dashboard-title').textContent = cn + ' - Pipeline Report';
                        updateDashboard(currentData);
                        updateExecutiveDashboard();
                        updateEngageAnalytics();
                    }
                    switchView('executive');
                }
            }

            // Company configuration
            const COMPANIES = {
                'mabsilico': {
                    name: 'MabSilico',
                    pipelineKey: 'agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgOqI26zZCAw',
                    sources: {
                        promote: '',
                        network: 'https://docs.google.com/spreadsheets/d/1NzUlKfHTW6v7i-S59GjtBFlzQwTX2AaeK4gQ4fVSAsw/edit?gid=910674612#gid=910674612',
                        engage: 'https://www.streak.com/a/pipelines/agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgOqI26zZCAw'
                    }
                },
                'finance-montreal': {
                    name: 'Finance Montreal (Steve)',
                    pipelineKey: 'agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgI7YkpykCQw'
                },
                'finance-montreal-noza': {
                    name: 'Finance Montreal (Noza)',
                    pipelineKey: 'agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgKWVvvDkCgw'
                },
                'apm-music': {
                    name: 'APM Music',
                    pipelineKey: 'agxzfm1haWxmb29nYWVyRAsSDE9yZ2FuaXphdGlvbiIdYWluYS5hbmRyaWFtYW5nYXNvbkBnbWFpbC5jb20MCxIIV29ya2Zsb3cYgIClnNb8gwsM'
                },
                'ducrocq': {
                    name: 'Ducrocq',
                    pipelineKey: 'agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgNaSl4OGCww'
                },
                'milvue': {
                    name: 'Milvue',
                    pipelineKey: 'agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEhhXb3JrZmxvdxiAgMX-7baZCgw'
                },
                'seekyo': {
                    name: 'Seekyo Therapeutics',
                    pipelineKey: 'agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgLnYo_uUCww'
                },
                'altavia': {
                    name: 'Altavia (Anne)',
                    pipelineKey: 'agxzfm1haWxmb29nYWVyRAsSDE9yZ2FuaXphdGlvbiIdYWluYS5hbmRyaWFtYW5nYXNvbkBnbWFpbC5jb20MCxIIV29ya2Zsb3cYgICFz_elmwgM'
                },
                'valos': {
                    name: 'Valos',
                    pipelineKey: 'agxzfm1haWxmb29nYWVyRAsSDE9yZ2FuaXphdGlvbiIdYWluYS5hbmRyaWFtYW5nYXNvbkBnbWFpbC5jb20MCxIIV29ya2Zsb3cYgICF5ei7lgkM'
                },
                'dab-embedded': {
                    name: 'DAB-Embedded',
                    pipelineKey: 'agxzfm1haWxmb29nYWVyNwsSDE9yZ2FuaXphdGlvbiIQb2F0dGlhQGdtYWlsLmNvbQwLEghXb3JrZmxvdxiAgKWyqIboCww'
                }
            };

            // Switch to a different company
            function switchCompany(companyKey) {
                currentCompany = companyKey;
                // Reset promote cache so new company loads fresh data
                promoteDataCache = null;
                Object.values(promoteCharts).forEach((c) => c.destroy());
                promoteCharts = {};

                // Immediately update header title from dropdown text (before data loads)
                const selector = document.getElementById('company-selector');
                selector.value = companyKey;
                const selectedOption = selector.options[selector.selectedIndex];
                const displayName = selectedOption ? selectedOption.textContent.trim() : companyKey;
                document.getElementById('dashboard-title').innerHTML = \`
                    <i class="fas fa-chart-line mr-3"></i>
                    \${displayName} - Pipeline Report
                \`;

                // Show loading state
                document.getElementById('dashboard').classList.add('hidden');
                document.getElementById('loading').classList.remove('hidden');
                document.getElementById('error').classList.add('hidden');

                // Update Google Sheets formulas for this company
                updateSheetsFormulas();

                // Update Open Chat button visibility
                updateOpenChatButton();

                // Update Settings view
                updateSettingsView();


                // Update Executive Dashboard and Onboarding view
                updateExecutiveDashboard();
                updateOnboardingView();
                // Fetch new company data
                fetchCompanyData(companyKey);
            }

            // Refresh current dashboard
            function refreshDashboard() {
                switchCompany(currentCompany);
            }

            // Fetch data for a specific company
            async function fetchCompanyData(companyKey) {
                try {
                    const response = await fetch(\`/api/analytics?company=\${companyKey}\`);

                    if (!response.ok) {
                        // Surface the actual server error (Streak API issue, missing pipeline key, etc.)
                        let detail = 'Failed to fetch company data';
                        try {
                            const errData = await response.json();
                            detail = errData.error || detail;
                        } catch (_) {}
                        throw new Error(detail);
                    }

                    const data = await response.json();
                    currentData = data;

                    // Use company name from API response (works for both hardcoded and KV companies)
                    const companyName = data.company || (COMPANIES[companyKey] && COMPANIES[companyKey].name) || companyKey;

                    // Update page title with company name
                    document.getElementById('dashboard-title').innerHTML = \`
                        <i class="fas fa-chart-line mr-3"></i>
                        \${companyName} - Pipeline Report
                    \`;
                    
                    // Hide loading, show dashboard
                    document.getElementById('loading').classList.add('hidden');
                    document.getElementById('dashboard').classList.remove('hidden');
                    updateTimestamp();
                    
                    // Update summary cards and charts
                    updateDashboard(data);

                    // Update executive dashboard and engage analytics
                    updateExecutiveDashboard();
                    updateEngageAnalytics();
                    
                } catch (error) {
                    console.error('Error fetching company data:', error);
                    document.getElementById('loading').classList.add('hidden');
                    document.getElementById('error').classList.remove('hidden');
                    document.getElementById('error-message').textContent = error.message;
                }
            }

            // View switching function
            function switchView(viewName) {
                // Hide all views
                document.querySelectorAll('.view-content').forEach(view => {
                    view.classList.add('hidden');
                });
                
                // Remove active class from all tabs
                document.querySelectorAll('.sidebar-nav').forEach(tab => {
                    tab.classList.remove('active', 'bg-white/15', 'text-white');
                    tab.classList.add('text-blue-100');
                });
                
                // Show selected view
                document.getElementById('view-' + viewName).classList.remove('hidden');
                
                // Add active class to selected tab
                const activeTab = document.getElementById('tab-' + viewName);
                activeTab.classList.add('active', 'bg-white/15', 'text-white');
                activeTab.classList.remove('text-blue-100');
                
                // The comprehensive report loads its own data via iframe — no
                // dependency on currentData (the per-client analytics payload).
                if (viewName === 'report') {
                    renderReportView();
                }

                // Render view-specific content
                if (currentData) {
                    if (viewName === 'print') {
                        renderPrintView(currentData);
                    } else if (viewName === 'network' || viewName === 'stage' || viewName === 'fit' || viewName === 'interest') {
                        renderView(viewName, currentData);
                    } else if (viewName === 'executive') {
                        updateExecutiveDashboard();
                    } else if (viewName === 'engage') {
                        updateEngageAnalytics();
                    } else if (viewName === 'onboarding') {
                        updateOnboardingView();
                    } else if (viewName === 'promote') {
                        loadPromoteData();
                    }
                }
            }

            // ── Comprehensive Report View ─────────────────────────────────────
            let reportScope = 'client';   // 'client' | 'all'
            let reportPeriod = 'month';   // 'month' | 'week'
            function reportUrl() {
                let u = '/api/reports/comprehensive?period=' + reportPeriod;
                if (reportScope === 'client' && currentCompany) u += '&company=' + encodeURIComponent(currentCompany);
                return u;
            }
            function renderReportView() {
                const frame = document.getElementById('report-frame');
                const loading = document.getElementById('report-loading');
                if (!frame) return;
                loading.classList.remove('hidden');
                frame.classList.add('hidden');
                frame.onload = () => { loading.classList.add('hidden'); frame.classList.remove('hidden'); };
                frame.src = reportUrl();
            }
            function setReportScope(s) {
                reportScope = s;
                document.getElementById('rpt-scope-client').className = 'px-3 py-1.5 font-medium ' + (s==='client'?'bg-indigo-600 text-white':'bg-white text-gray-600');
                document.getElementById('rpt-scope-all').className = 'px-3 py-1.5 font-medium ' + (s==='all'?'bg-indigo-600 text-white':'bg-white text-gray-600');
                renderReportView();
            }
            function setReportPeriod(p) {
                reportPeriod = p;
                document.getElementById('rpt-period-month').className = 'px-3 py-1.5 font-medium ' + (p==='month'?'bg-indigo-600 text-white':'bg-white text-gray-600');
                document.getElementById('rpt-period-week').className = 'px-3 py-1.5 font-medium ' + (p==='week'?'bg-indigo-600 text-white':'bg-white text-gray-600');
                renderReportView();
            }
            function openReportNewTab() { window.open(reportUrl(), '_blank'); }
            function printReportFrame() {
                const f = document.getElementById('report-frame');
                if (f && f.contentWindow) { f.contentWindow.focus(); f.contentWindow.print(); }
            }

            // ── PROMOTE Section ───────────────────────────────────────────────
            let promoteCharts = {};
            let currentPlatform = 'linkedin';
            let promoteDataCache = null;

            function switchPlatform(platform) {
                currentPlatform = platform;
                // Update tab styles
                ['linkedin','twitter','gmb'].forEach(p => {
                    const tab = document.getElementById('ptab-' + p);
                    if (!tab) return;
                    if (p === platform) {
                        tab.classList.add('border-blue-600','bg-blue-600','text-white');
                        tab.classList.remove('border-gray-300','text-gray-400','bg-white');
                    } else {
                        tab.classList.remove('border-blue-600','bg-blue-600','text-white');
                        tab.classList.add('border-gray-300','text-gray-400','bg-white');
                    }
                });
                if (promoteDataCache) renderPromoteData(promoteDataCache);
            }

            async function loadPromoteData() {
                if (promoteDataCache) { renderPromoteData(promoteDataCache); return; }
                document.getElementById('promote-loading').classList.remove('hidden');
                document.getElementById('promote-error').classList.add('hidden');
                document.getElementById('promote-linkedin').classList.add('hidden');
                try {
                    const res = await fetch(\`/api/promote?company=\${currentCompany}\`);
                    if (!res.ok) {
                        const e = await res.json();
                        throw new Error(e.error || 'Failed to load');
                    }
                    promoteDataCache = await res.json();
                    renderPromoteData(promoteDataCache);
                } catch(err) {
                    document.getElementById('promote-loading').classList.add('hidden');
                    document.getElementById('promote-error').classList.remove('hidden');
                    document.getElementById('promote-error-msg').textContent = err.message;
                }
            }

            function fmtNum(n) {
                if (n >= 1000000) return (n/1000000).toFixed(1) + 'M';
                if (n >= 1000) return (n/1000).toFixed(1) + 'K';
                return n.toString();
            }

            function renderPromoteData(data) {
                document.getElementById('promote-loading').classList.add('hidden');
                const pd = data.platforms && data.platforms[currentPlatform];

                if (!pd) {
                    document.getElementById('promote-linkedin').classList.add('hidden');
                    document.getElementById('promote-error').classList.remove('hidden');
                    document.getElementById('promote-error-msg').textContent =
                        currentPlatform === 'linkedin'
                        ? 'No LinkedIn data in this sheet.'
                        : 'No data available for this platform yet.';
                    return;
                }

                document.getElementById('promote-error').classList.add('hidden');
                document.getElementById('promote-linkedin').classList.remove('hidden');

                // KPI cards
                const growthSign = pd.followersGrowth >= 0 ? '+' : '';
                document.getElementById('p-followers-now').textContent = fmtNum(pd.followersEnd);
                document.getElementById('p-followers-growth').innerHTML =
                    \`<i class="fas fa-\${pd.followersGrowth >= 0 ? 'arrow-up text-green-600' : 'arrow-down text-red-500'}"></i> \${growthSign}\${pd.followersGrowth} (\${growthSign}\${pd.followersGrowthPct}%)\`;
                document.getElementById('p-followers-start').textContent =
                    \`Started at \${fmtNum(pd.followersStart)} · \${pd.dateRange.from} → \${pd.dateRange.to}\`;

                const postColor = pd.avgPostsPerWeek >= 5 ? 'text-green-600' : pd.avgPostsPerWeek >= 3 ? 'text-yellow-600' : 'text-red-500';
                document.getElementById('p-posts-per-week').innerHTML =
                    \`<span class="\${postColor}">\${pd.avgPostsPerWeek}</span><span class="text-base font-normal text-gray-400"> / 5</span>\`;
                const goalPct = Math.min(100, (pd.avgPostsPerWeek / 5) * 100);
                const barColor = pd.avgPostsPerWeek >= 5 ? 'bg-green-500' : pd.avgPostsPerWeek >= 3 ? 'bg-yellow-400' : 'bg-red-400';
                document.getElementById('p-posts-goal-bar').innerHTML =
                    \`<div class="w-full bg-gray-100 rounded-full h-2"><div class="\${barColor} h-2 rounded-full" style="width:\${goalPct}%"></div></div>\`;
                document.getElementById('p-posts-total').textContent = \`\${pd.totalPosts} posts total · \${pd.weeklyBreakdown.length} weeks\`;

                document.getElementById('p-eng-rate').textContent = pd.avgEngRate + '%';
                document.getElementById('p-eng-total').textContent = fmtNum(pd.totalEngagements) + ' total engagements';
                document.getElementById('p-eng-breakdown').textContent =
                    \`\${fmtNum(pd.totalLikes)} likes · \${fmtNum(pd.totalComments)} comments · \${fmtNum(pd.totalShares)} shares\`;

                document.getElementById('p-impressions').textContent = fmtNum(pd.totalImpressions);
                document.getElementById('p-reach').textContent = fmtNum(pd.totalReach) + ' unique reach';
                document.getElementById('p-date-range').textContent = \`\${pd.dateRange.from} → \${pd.dateRange.to}\`;

                // Destroy old charts
                Object.values(promoteCharts).forEach((c) => c.destroy());
                promoteCharts = {};

                const weeks = pd.weeklyBreakdown;
                const weekLabels = weeks.map((w) => {
                    const d = new Date(w.week);
                    return \`\${d.getDate()}/\${d.getMonth()+1}\`;
                });

                // Chart 1 — Follower Growth
                const followerDates = pd.dailyData.map((d) => {
                    const dt = new Date(d.date);
                    return \`\${dt.getDate()}/\${dt.getMonth()+1}\`;
                });
                promoteCharts.followers = new Chart(document.getElementById('p-chart-followers'), {
                    type: 'line',
                    data: {
                        labels: followerDates,
                        datasets: [{
                            label: 'Followers',
                            data: pd.dailyData.map((d) => d.followers),
                            borderColor: '#3b82f6', backgroundColor: 'rgba(59,130,246,0.08)',
                            fill: true, tension: 0.3, pointRadius: 0, borderWidth: 2
                        }]
                    },
                    options: {
                        responsive: true, maintainAspectRatio: false,
                        plugins: { legend: { display: false }, datalabels: { display: false } },
                        scales: {
                            x: { ticks: { maxTicksLimit: 8, font: { size: 10 } }, grid: { display: false } },
                            y: { ticks: { font: { size: 10 } }, grid: { color: 'rgba(0,0,0,0.05)' } }
                        }
                    }
                });

                // Chart 2 — Weekly Posts vs Goal
                const postColors = weeks.map((w) =>
                    w.posts >= 5 ? 'rgba(34,197,94,0.8)' : w.posts >= 3 ? 'rgba(234,179,8,0.8)' : 'rgba(239,68,68,0.8)');
                promoteCharts.posts = new Chart(document.getElementById('p-chart-posts'), {
                    type: 'bar',
                    data: {
                        labels: weekLabels,
                        datasets: [
                            {
                                label: 'Posts',
                                data: weeks.map((w) => w.posts),
                                backgroundColor: postColors, borderRadius: 4
                            },
                            {
                                label: 'Goal (5)',
                                data: weeks.map(() => 5),
                                type: 'line',
                                borderColor: '#ef4444', borderDash: [6,3],
                                borderWidth: 2, pointRadius: 0,
                                backgroundColor: 'transparent'
                            }
                        ]
                    },
                    options: {
                        responsive: true, maintainAspectRatio: false,
                        plugins: { legend: { display: false }, datalabels: { display: false } },
                        scales: {
                            x: { ticks: { font: { size: 10 } }, grid: { display: false } },
                            y: { beginAtZero: true, ticks: { stepSize: 1, font: { size: 10 } }, grid: { color: 'rgba(0,0,0,0.05)' } }
                        }
                    }
                });

                // Chart 3 — Weekly Engagements
                promoteCharts.eng = new Chart(document.getElementById('p-chart-engagements'), {
                    type: 'bar',
                    data: {
                        labels: weekLabels,
                        datasets: [{
                            label: 'Engagements',
                            data: weeks.map((w) => w.engagements),
                            backgroundColor: 'rgba(168,85,247,0.7)', borderRadius: 4
                        }]
                    },
                    options: {
                        responsive: true, maintainAspectRatio: false,
                        plugins: { legend: { display: false }, datalabels: { display: false } },
                        scales: {
                            x: { ticks: { font: { size: 10 } }, grid: { display: false } },
                            y: { beginAtZero: true, ticks: { font: { size: 10 } }, grid: { color: 'rgba(0,0,0,0.05)' } }
                        }
                    }
                });

                // Chart 4 — Impressions & Reach
                promoteCharts.imp = new Chart(document.getElementById('p-chart-impressions'), {
                    type: 'line',
                    data: {
                        labels: weekLabels,
                        datasets: [
                            {
                                label: 'Impressions',
                                data: weeks.map((w) => w.impressions),
                                borderColor: '#22c55e', backgroundColor: 'rgba(34,197,94,0.1)',
                                fill: true, tension: 0.3, pointRadius: 3, borderWidth: 2
                            },
                            {
                                label: 'Reach',
                                data: weeks.map((w) => w.reach),
                                borderColor: '#f59e0b', backgroundColor: 'transparent',
                                tension: 0.3, pointRadius: 3, borderWidth: 2, borderDash: [4,3]
                            }
                        ]
                    },
                    options: {
                        responsive: true, maintainAspectRatio: false,
                        plugins: {
                            legend: { position: 'bottom', labels: { font: { size: 10 }, boxWidth: 12 } },
                            datalabels: { display: false }
                        },
                        scales: {
                            x: { ticks: { font: { size: 10 } }, grid: { display: false } },
                            y: { beginAtZero: true, ticks: { font: { size: 10 } }, grid: { color: 'rgba(0,0,0,0.05)' } }
                        }
                    }
                });

                // Weekly consistency table
                const tableRows = weeks.map((w) => {
                    const dot = w.posts >= 5
                        ? '<span class="inline-block w-3 h-3 rounded-full bg-green-400 mr-2"></span>'
                        : w.posts >= 3
                        ? '<span class="inline-block w-3 h-3 rounded-full bg-yellow-400 mr-2"></span>'
                        : '<span class="inline-block w-3 h-3 rounded-full bg-red-400 mr-2"></span>';
                    const bgRow = w.posts >= 5 ? 'bg-green-50' : w.posts >= 3 ? 'bg-yellow-50' : 'bg-red-50';
                    const d = new Date(w.week);
                    const weekLabel = \`Week of \${d.toLocaleDateString('en-US',{month:'short',day:'numeric'})}\`;
                    return \`<tr class="\${bgRow}">
                        <td class="px-4 py-2 text-sm font-medium text-gray-700">\${dot}\${weekLabel}</td>
                        <td class="px-4 py-2 text-center font-bold \${w.posts >= 5 ? 'text-green-700' : w.posts >= 3 ? 'text-yellow-700' : 'text-red-600'}">\${w.posts} / 5</td>
                        <td class="px-4 py-2 text-center text-sm text-gray-600">\${fmtNum(w.impressions)}</td>
                        <td class="px-4 py-2 text-center text-sm text-gray-600">\${fmtNum(w.engagements)}</td>
                        <td class="px-4 py-2 text-center text-sm text-gray-600">\${fmtNum(w.reach)}</td>
                    </tr>\`;
                }).join('');

                document.getElementById('p-weekly-table').innerHTML = \`
                    <table class="w-full text-left border-collapse text-sm">
                        <thead><tr class="border-b border-gray-200">
                            <th class="px-4 py-2 text-xs font-semibold text-gray-500 uppercase">Week</th>
                            <th class="px-4 py-2 text-xs font-semibold text-gray-500 uppercase text-center">Posts</th>
                            <th class="px-4 py-2 text-xs font-semibold text-gray-500 uppercase text-center">Impressions</th>
                            <th class="px-4 py-2 text-xs font-semibold text-gray-500 uppercase text-center">Engagements</th>
                            <th class="px-4 py-2 text-xs font-semibold text-gray-500 uppercase text-center">Reach</th>
                        </tr></thead>
                        <tbody>\${tableRows}</tbody>
                    </table>\`;
            }



            // Update Engage Analytics (velocity + conversion)
            function updateEngageAnalytics() {
                if (!currentData) return;

                // --- Monthly Lead Velocity Bar Chart ---
                const monthly = currentData.monthlyLeads || [];
                const maxCount = Math.max(...monthly.map(m => m.count), 1);
                let velocityHtml = '';
                monthly.forEach(function(m) {
                    const pct = (m.count / maxCount) * 100;
                    const barColor = m.count >= 10 ? 'bg-green-500' : (m.count >= 5 ? 'bg-yellow-500' : 'bg-red-400');
                    velocityHtml += '<div class="flex items-center gap-3">';
                    velocityHtml += '<span class="text-xs text-gray-500 w-16 text-right flex-shrink-0">' + m.month + '</span>';
                    velocityHtml += '<div class="flex-1 bg-gray-100 rounded-full h-5 relative">';
                    velocityHtml += '<div class="' + barColor + ' h-5 rounded-full transition-all flex items-center justify-end pr-2" style="width:' + Math.max(pct, 8) + '%">';
                    velocityHtml += '<span class="text-xs text-white font-semibold">' + m.count + '</span>';
                    velocityHtml += '</div></div></div>';
                });
                if (velocityHtml) {
                    velocityHtml += '<div class="flex items-center gap-2 mt-3 text-xs text-gray-400">';
                    velocityHtml += '<span class="inline-block w-3 h-3 rounded bg-green-500"></span> \u226510';
                    velocityHtml += '<span class="inline-block w-3 h-3 rounded bg-yellow-500 ml-2"></span> 5-9';
                    velocityHtml += '<span class="inline-block w-3 h-3 rounded bg-red-400 ml-2"></span> <5';
                    velocityHtml += '<span class="ml-auto">Target: 10/mo</span></div>';
                    document.getElementById('lead-velocity-chart').innerHTML = velocityHtml;
                }

                // --- Stage Conversion Funnel ---
                const stages = currentData.stageDistribution || {};
                const stageNames = Object.keys(stages);
                const stageCounts = Object.values(stages);
                const firstStageCount = stageCounts.length > 0 ? Math.max(stageCounts[0], 1) : 1;
                let conversionHtml = '';
                for (let i = 0; i < stageNames.length; i++) {
                    const count = stageCounts[i];
                    const pct = (count / firstStageCount) * 100;
                    const convRate = i > 0 && stageCounts[i-1] > 0 ? ((count / stageCounts[i-1]) * 100).toFixed(0) : '100';
                    const barColor = pct > 60 ? 'bg-blue-500' : (pct > 30 ? 'bg-blue-400' : 'bg-blue-300');
                    conversionHtml += '<div class="flex items-center gap-3">';
                    conversionHtml += '<span class="text-xs text-gray-600 w-28 text-right flex-shrink-0 truncate" title="' + stageNames[i] + '">' + stageNames[i] + '</span>';
                    conversionHtml += '<div class="flex-1 bg-gray-100 rounded-full h-5 relative">';
                    conversionHtml += '<div class="' + barColor + ' h-5 rounded-full transition-all flex items-center justify-end pr-2" style="width:' + Math.max(pct, 8) + '%">';
                    conversionHtml += '<span class="text-xs text-white font-semibold">' + count + '</span>';
                    conversionHtml += '</div></div>';
                    if (i > 0) {
                        conversionHtml += '<span class="text-xs text-gray-400 w-12 flex-shrink-0">' + convRate + '%</span>';
                    } else {
                        conversionHtml += '<span class="text-xs text-gray-400 w-12 flex-shrink-0">entry</span>';
                    }
                    conversionHtml += '</div>';
                }
                if (conversionHtml) {
                    document.getElementById('stage-conversion-chart').innerHTML = conversionHtml;
                }

                // --- Time in Stage (estimated from box data) ---
                // We use stageDistribution counts and campaign duration to estimate average time
                const totalBoxes = currentData.totalBoxes || 0;
                const durationDays = (currentData.campaignDurationMonths || 1) * 30;
                let timeHtml = '';
                const stageColors = ['bg-indigo-500', 'bg-blue-500', 'bg-cyan-500', 'bg-teal-500', 'bg-green-500', 'bg-yellow-500', 'bg-orange-500', 'bg-red-500'];
                for (let i = 0; i < stageNames.length; i++) {
                    const count = stageCounts[i];
                    // Rough estimate: time in stage proportional to count relative to total throughput
                    const estimatedDays = totalBoxes > 0 ? Math.round((count / totalBoxes) * durationDays) : 0;
                    const maxDays = durationDays;
                    const pct = maxDays > 0 ? (estimatedDays / maxDays) * 100 : 0;
                    const color = stageColors[i % stageColors.length];
                    timeHtml += '<div class="flex items-center gap-3">';
                    timeHtml += '<span class="text-xs text-gray-600 w-28 text-right flex-shrink-0 truncate" title="' + stageNames[i] + '">' + stageNames[i] + '</span>';
                    timeHtml += '<div class="flex-1 bg-gray-100 rounded-full h-5 relative">';
                    timeHtml += '<div class="' + color + ' h-5 rounded-full transition-all flex items-center justify-end pr-2" style="width:' + Math.max(pct, 8) + '%">';
                    timeHtml += '<span class="text-xs text-white font-semibold">~' + estimatedDays + 'd</span>';
                    timeHtml += '</div></div></div>';
                }
                if (timeHtml) {
                    document.getElementById('time-in-stage-chart').innerHTML = timeHtml;
                }
            }

            // Update Executive Dashboard
            function updateExecutiveDashboard() {
                const company = COMPANIES[currentCompany];
                document.getElementById('exec-company-name').textContent = company.name;

                if (!currentData) return;

                // --- Acceptance Rate (from Network) ---
                const network = currentData.networkData;
                const acceptRate = network ? network.avgAcceptanceRate : 0;
                const acceptTarget = 20;
                const acceptPct = Math.min((acceptRate / acceptTarget) * 100, 150);
                document.getElementById('exec-acceptance-rate').textContent = acceptRate.toFixed(1) + '%';
                document.getElementById('exec-acceptance-bar').style.width = Math.min(acceptPct, 100) + '%';
                const acceptBadge = document.getElementById('exec-acceptance-badge');
                if (acceptRate >= acceptTarget) {
                    acceptBadge.textContent = Math.round(acceptPct) + '% achieved';
                    acceptBadge.className = 'text-xs font-semibold px-2 py-1 rounded-full bg-green-100 text-green-700';
                    document.getElementById('exec-acceptance-bar').className = 'h-2 rounded-full bg-green-500 transition-all';
                } else {
                    acceptBadge.textContent = Math.round(acceptPct) + '% achieved';
                    acceptBadge.className = 'text-xs font-semibold px-2 py-1 rounded-full bg-yellow-100 text-yellow-700';
                    document.getElementById('exec-acceptance-bar').className = 'h-2 rounded-full bg-blue-500 transition-all';
                }

                // --- Leads per Month (from Streak) ---
                const avgLeads = currentData.averageLeadsPerMonth || 0;
                const leadsTarget = 10;
                const leadsPct = Math.min((avgLeads / leadsTarget) * 100, 150);
                document.getElementById('exec-leads-month').textContent = avgLeads.toFixed(1);
                document.getElementById('exec-leads-bar').style.width = Math.min(leadsPct, 100) + '%';
                const leadsBadge = document.getElementById('exec-leads-badge');
                if (avgLeads >= leadsTarget) {
                    leadsBadge.textContent = Math.round(leadsPct) + '% achieved';
                    leadsBadge.className = 'text-xs font-semibold px-2 py-1 rounded-full bg-green-100 text-green-700';
                    document.getElementById('exec-leads-bar').className = 'h-2 rounded-full bg-green-500 transition-all';
                } else {
                    leadsBadge.textContent = Math.round(leadsPct) + '% achieved';
                    leadsBadge.className = 'text-xs font-semibold px-2 py-1 rounded-full bg-yellow-100 text-yellow-700';
                }

                // --- Followers per Month (from Network accepted connections) ---
                const totalAccepted = network ? (network.totalAccepted || 0) : 0;
                const durationMonths = currentData.campaignDurationMonths || 1;
                const followersPerMonth = durationMonths > 0 ? totalAccepted / durationMonths : 0;
                const followersTarget = 100;
                const followersPct = Math.min((followersPerMonth / followersTarget) * 100, 150);
                document.getElementById('exec-followers-month').textContent = Math.round(followersPerMonth);
                document.getElementById('exec-followers-bar').style.width = Math.min(followersPct, 100) + '%';
                const followersBadge = document.getElementById('exec-followers-badge');
                if (followersPerMonth >= followersTarget) {
                    followersBadge.textContent = Math.round(followersPct) + '% achieved';
                    followersBadge.className = 'text-xs font-semibold px-2 py-1 rounded-full bg-green-100 text-green-700';
                    document.getElementById('exec-followers-bar').className = 'h-2 rounded-full bg-green-500 transition-all';
                } else {
                    followersBadge.textContent = Math.round(followersPct) + '% achieved';
                    followersBadge.className = 'text-xs font-semibold px-2 py-1 rounded-full bg-yellow-100 text-yellow-700';
                }

                // --- Network Summary ---
                document.getElementById('exec-net-invitations').textContent = network ? network.totalInvitations.toLocaleString() : 'N/A';
                document.getElementById('exec-net-accepted').textContent = network ? (network.totalAccepted || 0).toLocaleString() : 'N/A';
                document.getElementById('exec-net-rate').textContent = network ? network.avgAcceptanceRate.toFixed(1) + '%' : 'N/A';

                // --- Engage Summary ---
                document.getElementById('exec-eng-leads').textContent = currentData.totalBoxes || 0;
                document.getElementById('exec-eng-duration').textContent = (currentData.campaignDurationMonths || 0) + ' months';
                document.getElementById('exec-eng-avg').textContent = (currentData.averageLeadsPerMonth || 0).toFixed(1);
            }

            // Update Onboarding View
            function updateOnboardingView() {
                const company = COMPANIES[currentCompany];
                document.getElementById('onboarding-company-name').textContent = company.name;
                
                // Check if Notion URL is configured
                const notionUrl = company.notionUrl || '';
                
                if (!notionUrl) {
                    // Show configuration needed message
                    document.getElementById('onboarding-data').classList.add('hidden');
                    document.getElementById('notion-url').value = '';
                } else {
                    // URL is configured, show placeholder data
                    document.getElementById('notion-url').value = notionUrl;
                    // In a real implementation, you would fetch data from Notion API here
                    displayPlaceholderOnboardingData();
                }
            }

            // Save Notion Configuration
            function saveNotionConfig() {
                const notionUrl = document.getElementById('notion-url').value.trim();
                
                if (!notionUrl) {
                    alert('Please enter a Notion.so URL');
                    return;
                }
                
                if (!notionUrl.includes('notion.so')) {
                    alert('Please enter a valid Notion.so URL');
                    return;
                }
                
                // Save to company
                const company = COMPANIES[currentCompany];
                company.notionUrl = notionUrl;
                
                // Show success message
                const statusDiv = document.getElementById('notion-status');
                statusDiv.innerHTML = \`
                    <div class="bg-green-50 border-l-4 border-green-500 p-4">
                        <p class="text-sm text-green-800">
                            <i class="fas fa-check-circle mr-2"></i>
                            <strong>Configuration Saved!</strong> Notion URL has been configured. Fetching data...
                        </p>
                    </div>
                \`;
                
                // In a real implementation, you would fetch data from Notion API here
                setTimeout(() => {
                    displayPlaceholderOnboardingData();
                }, 1000);
            }

            // Display Placeholder Onboarding Data
            function displayPlaceholderOnboardingData() {
                // Show onboarding data section
                document.getElementById('onboarding-data').classList.remove('hidden');
                
                // Update progress
                document.getElementById('progress-percentage').textContent = '60%';
                document.getElementById('progress-bar').style.width = '60%';
                
                // Display steps
                const stepsHtml = \`
                    <div class="flex items-start space-x-3 p-4 bg-green-50 border-l-4 border-green-500 rounded">
                        <i class="fas fa-check-circle text-green-600 text-xl mt-1"></i>
                        <div class="flex-1">
                            <p class="font-semibold text-gray-800">Initial Setup Completed</p>
                            <p class="text-sm text-gray-600 mt-1">Company profile created and basic information configured</p>
                        </div>
                    </div>
                    <div class="flex items-start space-x-3 p-4 bg-green-50 border-l-4 border-green-500 rounded">
                        <i class="fas fa-check-circle text-green-600 text-xl mt-1"></i>
                        <div class="flex-1">
                            <p class="font-semibold text-gray-800">Streak Pipeline Connected</p>
                            <p class="text-sm text-gray-600 mt-1">CRM pipeline integrated and data flowing</p>
                        </div>
                    </div>
                    <div class="flex items-start space-x-3 p-4 bg-blue-50 border-l-4 border-blue-500 rounded">
                        <i class="fas fa-spinner fa-spin text-blue-600 text-xl mt-1"></i>
                        <div class="flex-1">
                            <p class="font-semibold text-gray-800">Team Training In Progress</p>
                            <p class="text-sm text-gray-600 mt-1">Onboarding team members and setting up permissions</p>
                        </div>
                    </div>
                    <div class="flex items-start space-x-3 p-4 bg-gray-50 border-l-4 border-gray-300 rounded">
                        <i class="fas fa-circle text-gray-400 text-xl mt-1"></i>
                        <div class="flex-1">
                            <p class="font-semibold text-gray-800">Go-Live Preparation</p>
                            <p class="text-sm text-gray-600 mt-1">Final checks and deployment planning</p>
                        </div>
                    </div>
                \`;
                document.getElementById('onboarding-steps').innerHTML = stepsHtml;
                
                // Display next actions
                const actionsHtml = \`
                    <div class="p-4 bg-orange-50 border-l-4 border-orange-500 rounded">
                        <p class="font-semibold text-gray-800 mb-2">Complete Team Training</p>
                        <p class="text-sm text-gray-600 mb-3">Schedule training sessions for remaining team members</p>
                        <button class="text-sm bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600 transition-all">
                            <i class="fas fa-calendar mr-2"></i>Schedule Training
                        </button>
                    </div>
                    <div class="p-4 bg-blue-50 border-l-4 border-blue-500 rounded">
                        <p class="font-semibold text-gray-800 mb-2">Review Data Quality</p>
                        <p class="text-sm text-gray-600 mb-3">Verify pipeline data accuracy and completeness</p>
                        <button class="text-sm bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-all">
                            <i class="fas fa-check mr-2"></i>Review Data
                        </button>
                    </div>
                \`;
                document.getElementById('next-actions').innerHTML = actionsHtml;
                
                // Update status
                document.getElementById('notion-status').innerHTML = \`
                    <div class="bg-green-50 border-l-4 border-green-500 p-4">
                        <p class="text-sm text-green-800">
                            <i class="fas fa-check-circle mr-2"></i>
                            <strong>Connected:</strong> Onboarding data synced from Notion.so
                        </p>
                    </div>
                \`;
            }

            // Update last updated timestamp
            function updateTimestamp() {
                const now = new Date();
                const options = { 
                    weekday: 'short', 
                    year: 'numeric', 
                    month: 'short', 
                    day: 'numeric', 
                    hour: '2-digit', 
                    minute: '2-digit',
                    hour12: true
                };
                document.getElementById('last-updated').textContent = now.toLocaleDateString('en-US', options);
            }

            // Check if it's Monday 8AM and schedule auto-refresh
            function setupAutoRefresh() {
                const checkAndRefresh = () => {
                    const now = new Date();
                    const dayOfWeek = now.getDay(); // 0 = Sunday, 1 = Monday
                    const hour = now.getHours();
                    const minute = now.getMinutes();
                    
                    // If it's Monday (1) at 8:00 AM
                    if (dayOfWeek === 1 && hour === 8 && minute === 0) {
                        console.log('Auto-refreshing dashboard - Monday 8:00 AM');
                        loadDashboard();
                    }
                };
                
                // Check every minute
                setInterval(checkAndRefresh, 60000);
                
                // Also calculate time until next Monday 8AM for console info
                const now = new Date();
                const nextMonday = new Date();
                const daysUntilMonday = (8 - now.getDay()) % 7 || 7; // Days until next Monday
                nextMonday.setDate(now.getDate() + daysUntilMonday);
                nextMonday.setHours(8, 0, 0, 0);
                
                const timeUntilRefresh = nextMonday - now;
                const hoursUntil = Math.floor(timeUntilRefresh / (1000 * 60 * 60));
                console.log(\`Next auto-refresh scheduled for: \${nextMonday.toLocaleString()} (in \${hoursUntil} hours)\`);
            }

            // Render print view with all data
            function renderPrintView(data) {
                // Set company name and date
                const companyName = COMPANIES[currentCompany]?.name || 'Company';
                document.getElementById('print-company-name').textContent = companyName + ' - Pipeline Report';
                document.getElementById('print-date').textContent = new Date().toLocaleDateString('en-US', { 
                    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
                });
                
                // Campaign summary
                document.getElementById('print-total-leads').textContent = data.totalBoxes || '0';
                document.getElementById('print-duration').textContent = (data.campaignDurationMonths || 0) + ' months';
                document.getElementById('print-avg-leads').textContent = data.averageLeadsPerMonth || '0.0';
                document.getElementById('print-achievement').textContent = (data.averagePercentage || 0) + '%';
                
                // Stage distribution table
                let stageHTML = '<table class="print-table"><thead><tr><th>Stage</th><th>Count</th><th>Percentage</th></tr></thead><tbody>';
                const totalBoxes = data.totalBoxes || 1;
                Object.keys(data.stageDistribution || {}).sort((a, b) => (data.stageDistribution[b] || 0) - (data.stageDistribution[a] || 0)).forEach(stage => {
                    const count = data.stageDistribution[stage] || 0;
                    const pct = ((count / totalBoxes) * 100).toFixed(1);
                    stageHTML += '<tr><td>' + stage + '</td><td>' + count + '</td><td>' + pct + '%</td></tr>';
                });
                stageHTML += '</tbody></table>';
                document.getElementById('print-stage-table').innerHTML = stageHTML;
                
                // FIT distribution table
                let fitHTML = '<table class="print-table"><thead><tr><th>FIT Level</th><th>Count</th><th>Percentage</th></tr></thead><tbody>';
                ['High', 'Medium', 'Low', 'Not Set'].forEach(level => {
                    const count = data.fitDistribution[level] || 0;
                    const pct = data.fitPercentages[level] || 0;
                    fitHTML += '<tr><td>' + level + '</td><td>' + count + '</td><td>' + pct + '%</td></tr>';
                });
                fitHTML += '</tbody></table>';
                document.getElementById('print-fit-table').innerHTML = fitHTML;
                
                // INTEREST distribution table
                let interestHTML = '<table class="print-table"><thead><tr><th>INTEREST Level</th><th>Count</th><th>Percentage</th></tr></thead><tbody>';
                ['High', 'Medium', 'Low', 'Not Set'].forEach(level => {
                    const count = data.interestDistribution[level] || 0;
                    const pct = data.interestPercentages[level] || 0;
                    interestHTML += '<tr><td>' + level + '</td><td>' + count + '</td><td>' + pct + '%</td></tr>';
                });
                interestHTML += '</tbody></table>';
                document.getElementById('print-interest-table').innerHTML = interestHTML;
                
                // Country distribution table (top 10)
                let countryHTML = '<table class="print-table"><thead><tr><th>Country</th><th>Count</th><th>Percentage</th></tr></thead><tbody>';
                const countries = Object.keys(data.countryDistribution || {})
                    .sort((a, b) => (data.countryDistribution[b] || 0) - (data.countryDistribution[a] || 0))
                    .slice(0, 10);
                countries.forEach(country => {
                    const count = data.countryDistribution[country] || 0;
                    const pct = ((count / totalBoxes) * 100).toFixed(1);
                    countryHTML += '<tr><td>' + country + '</td><td>' + count + '</td><td>' + pct + '%</td></tr>';
                });
                countryHTML += '</tbody></table>';
                document.getElementById('print-country-table').innerHTML = countryHTML;
                
                // Monthly performance table
                let monthlyHTML = '<table class="print-table"><thead><tr><th>Month</th><th>Leads</th><th>Objective</th><th>Achievement</th><th>Status</th></tr></thead><tbody>';
                (data.monthlyLeads || []).forEach(month => {
                    const status = month.count >= 10 ? '✓ Achieved' : '○ Pending';
                    monthlyHTML += '<tr><td>' + month.monthName + '</td><td>' + month.count + '</td><td>10</td><td>' + month.percentage + '%</td><td>' + status + '</td></tr>';
                });
                monthlyHTML += '</tbody></table>';
                document.getElementById('print-monthly-table').innerHTML = monthlyHTML;
                
                // High value opportunities table (top 20)
                let oppHTML = '<table class="print-table"><thead><tr><th>Name</th><th>Stage</th><th>FIT</th><th>INTEREST</th><th>Country</th></tr></thead><tbody>';
                (data.recentBoxes || []).slice(0, 20).forEach(box => {
                    oppHTML += '<tr><td>' + box.name + '</td><td>' + box.stage + '</td><td>' + (box.fit || 'N/A') + '</td><td>' + (box.interest || 'N/A') + '</td><td>' + (box.country || 'N/A') + '</td></tr>';
                });
                oppHTML += '</tbody></table>';
                document.getElementById('print-opportunities-table').innerHTML = oppHTML;
            }
            
            // Render view-specific content
            function renderView(viewName, data) {
                const contentId = viewName + '-content';
                const contentDiv = document.getElementById(contentId);
                
                if (viewName === 'stage') {
                    contentDiv.innerHTML = renderStageView(data);
                } else if (viewName === 'fit') {
                    contentDiv.innerHTML = renderFitView(data);
                } else if (viewName === 'interest') {
                    contentDiv.innerHTML = renderInterestView(data);
                } else if (viewName === 'network') {
                    contentDiv.innerHTML = renderNetworkView(data);
                }
            }

            function renderStageView(data) {
                const stages = Object.entries(data.stageDistribution).sort((a, b) => b[1] - a[1]);
                return \`
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        \${stages.map(([stage, count]) => {
                            const percentage = ((count / data.totalBoxes) * 100).toFixed(1);
                            return \`
                                <div class="bg-white rounded-lg shadow p-6">
                                    <h3 class="text-lg font-semibold text-gray-800 mb-2">\${stage}</h3>
                                    <div class="flex items-end justify-between">
                                        <div>
                                            <p class="text-3xl font-bold text-blue-600">\${count}</p>
                                            <p class="text-sm text-gray-500">opportunities</p>
                                        </div>
                                        <div class="text-right">
                                            <p class="text-2xl font-semibold text-gray-700">\${percentage}%</p>
                                            <p class="text-xs text-gray-500">of total</p>
                                        </div>
                                    </div>
                                </div>
                            \`;
                        }).join('')}
                    </div>
                \`;
            }

            function renderFitView(data) {
                const fitLevels = [
                    { name: 'High', key: 'High', color: 'green', icon: 'fa-check-circle' },
                    { name: 'Medium', key: 'Medium', color: 'yellow', icon: 'fa-adjust' },
                    { name: 'Low', key: 'Low', color: 'red', icon: 'fa-times-circle' }
                ];
                return \`
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                        \${fitLevels.map(fit => {
                            const count = data.fitDistribution[fit.key] || 0;
                            const percentage = ((count / data.totalBoxes) * 100).toFixed(1);
                            return \`
                                <div class="bg-white rounded-lg shadow p-8 text-center">
                                    <div class="inline-flex items-center justify-center w-16 h-16 bg-\${fit.color}-100 rounded-full mb-4">
                                        <i class="fas \${fit.icon} text-\${fit.color}-600 text-2xl"></i>
                                    </div>
                                    <h3 class="text-xl font-semibold text-gray-800 mb-2">\${fit.name} FIT</h3>
                                    <p class="text-5xl font-bold text-\${fit.color}-600 mb-2">\${count}</p>
                                    <p class="text-sm text-gray-500">\${percentage}% of total</p>
                                </div>
                            \`;
                        }).join('')}
                    </div>
                \`;
            }

            function renderInterestView(data) {
                const interestLevels = [
                    { name: 'High', key: 'High', color: 'purple', icon: 'fa-star' },
                    { name: 'Medium', key: 'Medium', color: 'blue', icon: 'fa-star-half-alt' },
                    { name: 'Low', key: 'Low', color: 'gray', icon: 'fa-star-o' }
                ];
                return \`
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                        \${interestLevels.map(interest => {
                            const count = data.interestDistribution[interest.key] || 0;
                            const percentage = ((count / data.totalBoxes) * 100).toFixed(1);
                            return \`
                                <div class="bg-white rounded-lg shadow p-8 text-center">
                                    <div class="inline-flex items-center justify-center w-16 h-16 bg-\${interest.color}-100 rounded-full mb-4">
                                        <i class="fas \${interest.icon} text-\${interest.color}-600 text-2xl"></i>
                                    </div>
                                    <h3 class="text-xl font-semibold text-gray-800 mb-2">\${interest.name} INTEREST</h3>
                                    <p class="text-5xl font-bold text-\${interest.color}-600 mb-2">\${count}</p>
                                    <p class="text-sm text-gray-500">\${percentage}% of total</p>
                                </div>
                            \`;
                        }).join('')}
                    </div>
                \`;
            }

            function renderNetworkView(data) {
                const network = data.networkData;
                
                if (!network || !network.allData || network.allData.length === 0) {
                    return \`
                        <div class="bg-blue-50 border-l-4 border-blue-500 p-8 rounded-lg">
                            <div class="flex items-center">
                                <i class="fas fa-info-circle text-blue-600 text-4xl mr-4"></i>
                                <div>
                                    <h2 class="text-2xl font-bold text-gray-800">Network Data Not Available</h2>
                                    <p class="text-gray-600 mt-2">LinkedIn networking data will appear here once available.</p>
                                </div>
                            </div>
                        </div>
                    \`;
                }
                
                return \`
                    <!-- Network Performance Summary Cards -->
                    <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                        <!-- Average Acceptance Rate Card (Most Important) -->
                        <div class="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white">
                            <div class="flex items-center justify-between mb-2">
                                <div>
                                    <p class="text-green-100 text-sm font-medium mb-1">AVERAGE ACCEPTANCE RATE</p>
                                    <p class="text-5xl font-bold">\${network.avgAcceptanceRate}%</p>
                                    <p class="text-sm text-green-100 mt-2">LinkedIn connections</p>
                                </div>
                                <div class="bg-white bg-opacity-20 rounded-full p-4">
                                    <i class="fas fa-user-check text-4xl"></i>
                                </div>
                            </div>
                        </div>

                        <!-- Objective Achievement Card -->
                        <div class="bg-white rounded-lg shadow p-6">
                            <div class="flex items-center justify-between">
                                <div>
                                    <p class="text-gray-500 text-sm font-medium">Objective Achievement</p>
                                    <p class="text-3xl font-bold text-purple-600 mt-1">\${network.objectiveAchievement}%</p>
                                    <p class="text-xs text-gray-500 mt-1">of \${network.networkObjective}% target</p>
                                </div>
                                <div class="bg-purple-100 rounded-full p-3">
                                    <i class="fas fa-bullseye text-purple-600 text-2xl"></i>
                                </div>
                            </div>
                        </div>

                        <!-- Total Invitations Card -->
                        <div class="bg-white rounded-lg shadow p-6">
                            <div class="flex items-center justify-between">
                                <div>
                                    <p class="text-gray-500 text-sm font-medium">Total Invitations</p>
                                    <p class="text-3xl font-bold text-blue-600 mt-1">\${network.totalInvitations}</p>
                                    <p class="text-xs text-gray-500 mt-1">sent</p>
                                </div>
                                <div class="bg-blue-100 rounded-full p-3">
                                    <i class="fas fa-paper-plane text-blue-600 text-2xl"></i>
                                </div>
                            </div>
                        </div>

                        <!-- Total Accepted Card -->
                        <div class="bg-white rounded-lg shadow p-6">
                            <div class="flex items-center justify-between">
                                <div>
                                    <p class="text-gray-500 text-sm font-medium">Accepted</p>
                                    <p class="text-3xl font-bold text-green-600 mt-1">\${network.totalAccepted}</p>
                                    <p class="text-xs text-gray-500 mt-1">connections</p>
                                </div>
                                <div class="bg-green-100 rounded-full p-3">
                                    <i class="fas fa-user-plus text-green-600 text-2xl"></i>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Weekly Comparison -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                        <!-- This Week Card -->
                        <div class="bg-white rounded-lg shadow p-6">
                            <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                                <i class="fas fa-calendar-day text-blue-600 mr-2"></i>
                                \${network.thisWeekLabel || 'This Week'}
                            </h3>
                            <div class="space-y-3">
                                <div class="flex justify-between items-center">
                                    <span class="text-gray-600">Invitations Sent:</span>
                                    <span class="text-2xl font-bold text-blue-600">\${network.thisWeek.invitations}</span>
                                </div>
                                <div class="flex justify-between items-center">
                                    <span class="text-gray-600">Acceptance Rate:</span>
                                    <span class="text-2xl font-bold text-green-600">\${network.thisWeek.acceptance}%</span>
                                </div>
                            </div>
                        </div>

                        <!-- Last Week Card -->
                        <div class="bg-white rounded-lg shadow p-6">
                            <h3 class="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                                <i class="fas fa-calendar-week text-indigo-600 mr-2"></i>
                                \${network.lastWeekLabel || 'Last Week'}
                            </h3>
                            <div class="space-y-3">
                                <div class="flex justify-between items-center">
                                    <span class="text-gray-600">Invitations Sent:</span>
                                    <span class="text-2xl font-bold text-blue-600">\${network.lastWeek.invitations}</span>
                                </div>
                                <div class="flex justify-between items-center">
                                    <span class="text-gray-600">Acceptance Rate:</span>
                                    <span class="text-2xl font-bold text-green-600">\${network.lastWeek.acceptance}%</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Recent Weeks Performance -->
                    <div class="bg-white rounded-lg shadow p-6 mb-8">
                        <h3 class="text-xl font-semibold text-gray-800 mb-4">
                            <i class="fas fa-chart-line mr-2 text-purple-600"></i>
                            Recent Weeks Performance
                        </h3>
                        <div class="overflow-x-auto">
                            <table class="min-w-full divide-y divide-gray-200">
                                <thead class="bg-gray-50">
                                    <tr>
                                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Week</th>
                                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Period</th>
                                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Invitations</th>
                                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Messages</th>
                                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acceptance Rate</th>
                                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Opportunities</th>
                                    </tr>
                                </thead>
                                <tbody class="bg-white divide-y divide-gray-200">
                                    \${network.recentWeeks.map(week => {
                                        // Color based on 20% objective: green >= 20%, yellow >= 15%, red < 15%
                                        const rateColor = week.acceptance >= 20 ? 'text-green-600' : week.acceptance >= 15 ? 'text-yellow-600' : 'text-red-600';
                                        return \`
                                            <tr>
                                                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">W\${week.week}</td>
                                                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">\${week.from} - \${week.to}</td>
                                                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">\${week.invitations}</td>
                                                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">\${week.messages}</td>
                                                <td class="px-6 py-4 whitespace-nowrap text-sm font-semibold \${rateColor}">\${week.acceptance}%</td>
                                                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">\${week.opportunities}</td>
                                            </tr>
                                        \`;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                \`;
            }




            async function loadDashboard() {
                // Use the new fetchCompanyData function instead
                fetchCompanyData(currentCompany);
            }
            
            // Show/hide the Promote, Network, Engage tabs based on the services this client subscribed to.
            function applyServiceTabs(services) {
                var svc = services || {};
                var map = { promote: svc.promote !== false, network: svc.network !== false, engage: svc.engage !== false };
                Object.keys(map).forEach(function(k) {
                    var tab = document.getElementById('tab-' + k);
                    if (tab) tab.style.display = map[k] ? '' : 'none';
                });
                // If the active tab was just hidden, fall back to the Executive view.
                var active = document.querySelector('.sidebar-nav.active');
                if (active && active.id && /^tab-(promote|network|engage)$/.test(active.id)) {
                    var key = active.id.replace('tab-', '');
                    if (!map[key]) switchView('executive');
                }
            }

            // Update dashboard with new data
            function updateDashboard(data) {
                currentData = data;
                applyServiceTabs(data.services);

                // Update campaign performance summary cards
                document.getElementById('total-boxes').textContent = data.totalBoxes;
                document.getElementById('campaign-months').textContent = data.campaignDurationMonths || 0;
                document.getElementById('avg-leads').textContent = data.averageLeadsPerMonth || '0.0';
                
                const objectivePercentage = data.averagePercentage || 0;
                document.getElementById('objective-percentage').textContent = objectivePercentage + '%';
                
                // Update objective icon color based on achievement
                const objectiveIcon = document.getElementById('objective-icon');
                const objectiveText = document.getElementById('objective-percentage');
                if (objectivePercentage >= 100) {
                    objectiveIcon.className = 'bg-green-100 rounded-full p-3';
                    objectiveIcon.innerHTML = '<i class="fas fa-check-circle text-green-600 text-2xl"></i>';
                    objectiveText.className = 'text-3xl font-bold text-green-600 mt-1';
                } else if (objectivePercentage >= 75) {
                    objectiveIcon.className = 'bg-yellow-100 rounded-full p-3';
                    objectiveIcon.innerHTML = '<i class="fas fa-exclamation-triangle text-yellow-600 text-2xl"></i>';
                    objectiveText.className = 'text-3xl font-bold text-yellow-600 mt-1';
                } else {
                    objectiveIcon.className = 'bg-red-100 rounded-full p-3';
                    objectiveIcon.innerHTML = '<i class="fas fa-times-circle text-red-600 text-2xl"></i>';
                    objectiveText.className = 'text-3xl font-bold text-red-600 mt-1';
                }

                    // Create stage distribution chart - ALL stages sorted by count
                    const stageEntries = Object.entries(data.stageDistribution || {}).sort((a, b) => b[1] - a[1]);
                    const stageLabels = stageEntries.map(e => e[0]);
                    const stageValues = stageEntries.map(e => e[1]);
                    
                    // Generate colors for all stages
                    const baseColors = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#EC4899', '#14B8A6'];
                    const stageColors = stageLabels.map((_, i) => baseColors[i % baseColors.length]);
                    
                    const stageCtx = document.getElementById('stageChart').getContext('2d');
                    if (stageChart) stageChart.destroy();
                    stageChart = new Chart(stageCtx, {
                        type: 'bar',
                        data: {
                            labels: stageLabels,
                            datasets: [{
                                label: 'Opportunities',
                                data: stageValues,
                                backgroundColor: stageColors.slice(0, stageLabels.length),
                                borderWidth: 2,
                                borderColor: '#ffffff',
                                borderRadius: 8
                            }]
                        },
                        options: {
                            responsive: true,
                            maintainAspectRatio: true,
                            plugins: {
                                legend: { display: false },
                                tooltip: {
                                    callbacks: {
                                        label: function(context) {
                                            const total = stageValues.reduce((a, b) => a + b, 0);
                                            const percentage = ((context.parsed.y / total) * 100).toFixed(1);
                                            return context.parsed.y + ' opportunities (' + percentage + '%)';
                                        }
                                    }
                                },
                                datalabels: {
                                    anchor: 'end',
                                    align: 'top',
                                    formatter: function(value, context) {
                                        const total = stageValues.reduce((a, b) => a + b, 0);
                                        const percentage = ((value / total) * 100).toFixed(1);
                                        return value + '\\n(' + percentage + '%)';
                                    },
                                    font: {
                                        weight: 'bold',
                                        size: 12
                                    },
                                    color: '#1F2937'
                                }
                            },
                            scales: {
                                y: {
                                    beginAtZero: true,
                                    ticks: {
                                        stepSize: 10,
                                        font: { size: 12 }
                                    },
                                    grid: {
                                        color: '#E5E7EB'
                                    }
                                },
                                x: {
                                    ticks: {
                                        font: { size: 11 },
                                        maxRotation: 45,
                                        minRotation: 45
                                    },
                                    grid: {
                                        display: false
                                    }
                                }
                            }
                        }
                    });

                    // Create FIT distribution chart - Low, Medium, High, Not Set
                    const fitLabels = ['Low', 'Medium', 'High', 'Not Set'];
                    const fitKeys = ['Low', 'Medium', 'High', 'Not Set'];
                    const fitValues = fitKeys.map(key => data.fitDistribution[key] || 0);
                    const totalFit = fitValues.reduce((a, b) => a + b, 0);
                    
                    const fitCtx = document.getElementById('fitChart').getContext('2d');
                    if (fitChart) fitChart.destroy();
                    fitChart = new Chart(fitCtx, {
                        type: 'bar',
                        data: {
                            labels: fitLabels,
                            datasets: [{
                                label: 'Opportunities',
                                data: fitValues,
                                backgroundColor: ['#EF4444', '#F59E0B', '#10B981', '#9CA3AF'], // Red, Orange, Green, Gray
                                borderWidth: 2,
                                borderColor: '#ffffff',
                                borderRadius: 8
                            }]
                        },
                        options: {
                            responsive: true,
                            maintainAspectRatio: true,
                            plugins: {
                                legend: { display: false },
                                tooltip: {
                                    callbacks: {
                                        label: function(context) {
                                            const percentage = ((context.parsed.y / totalFit) * 100).toFixed(1);
                                            return context.parsed.y + ' opportunities (' + percentage + '%)';
                                        }
                                    }
                                },
                                datalabels: {
                                    anchor: 'end',
                                    align: 'top',
                                    formatter: function(value, context) {
                                        const percentage = ((value / totalFit) * 100).toFixed(1);
                                        return value + '\\n(' + percentage + '%)';
                                    },
                                    font: {
                                        weight: 'bold',
                                        size: 12
                                    },
                                    color: '#1F2937'
                                }
                            },
                            scales: {
                                y: {
                                    beginAtZero: true,
                                    ticks: {
                                        stepSize: 10,
                                        font: { size: 12 }
                                    },
                                    grid: {
                                        color: '#E5E7EB'
                                    }
                                },
                                x: {
                                    ticks: {
                                        font: { size: 13, weight: 'bold' }
                                    },
                                    grid: {
                                        display: false
                                    }
                                }
                            }
                        }
                    });

                    // Display top origins
                    const originsList = document.getElementById('origins-list');
                    const sortedOrigins = Object.entries(data.originDistribution)
                        .sort((a, b) => b[1] - a[1])
                        .slice(0, 10);
                    
                    originsList.innerHTML = sortedOrigins.map(([name, count]) => \`
                        <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                            <span class="text-gray-700 font-medium">\${name}</span>
                            <span class="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold">\${count}</span>
                        </div>
                    \`).join('');

                    // Display recent boxes
                    const recentBoxes = document.getElementById('recent-boxes');
                    // Show boxes with High FIT or High INTEREST
                    recentBoxes.innerHTML = data.recentBoxes.map(box => {
                        const fitColor = box.fit === 'High' ? 'bg-green-100 text-green-800' : 
                                        box.fit === 'Medium' ? 'bg-yellow-100 text-yellow-800' : 
                                        box.fit === 'Low' ? 'bg-red-100 text-red-800' : 
                                        'bg-gray-100 text-gray-600';
                        
                        const interestColor = box.interest === 'High' ? 'bg-purple-100 text-purple-800' : 
                                             box.interest === 'Medium' ? 'bg-blue-100 text-blue-800' : 
                                             box.interest === 'Low' ? 'bg-gray-100 text-gray-800' : 
                                             'bg-gray-100 text-gray-600';
                        
                        return \`
                        <tr class="hover:bg-gray-50">
                            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">\${box.name}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                <span class="px-2 py-1 bg-blue-100 text-blue-800 rounded">\${box.stage}</span>
                            </td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                <span class="px-2 py-1 \${fitColor} rounded">\${box.fit}</span>
                            </td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                <span class="px-2 py-1 \${interestColor} rounded">\${box.interest}</span>
                            </td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                \${new Date(box.lastUpdated).toLocaleDateString()}
                            </td>
                        </tr>
                        \`;
                    }).join('');
            }
            
            // Update Google Sheets formulas based on current company
            function updateSheetsFormulas() {
                const companyName = COMPANIES[currentCompany].name;
                const baseUrl = window.location.origin;
                
                // Update company name displays
                document.getElementById('sheets-company-name').textContent = companyName;
                document.getElementById('sheets-company-title').textContent = companyName + ' Lead Tracking (10 Leads/Month Objective)';
                document.getElementById('sheets-total-company').textContent = companyName;
                
                // Update pattern placeholders
                document.getElementById('pattern-company-1').textContent = currentCompany;
                document.getElementById('pattern-company-2').textContent = currentCompany;
                document.getElementById('pattern-company-3').textContent = currentCompany;
                document.getElementById('pattern-company-4').textContent = currentCompany;
                
                // Update formulas
                document.getElementById('sheets-total-formula').textContent = 
                    '=IMPORTDATA("' + baseUrl + '/api/sheets/' + currentCompany + '/total")';
                
                document.getElementById('sheets-duration-formula').textContent = 
                    '=IMPORTDATA("' + baseUrl + '/api/sheets/' + currentCompany + '/duration/total")';
                
                document.getElementById('sheets-week-formula').textContent = 
                    '=IMPORTDATA("' + baseUrl + '/api/sheets/' + currentCompany + '/week/count")';
                    
                document.getElementById('sheets-jan-formula').textContent = 
                    '=IMPORTDATA("' + baseUrl + '/api/sheets/' + currentCompany + '/month/2026-01/count")';
                    
                document.getElementById('sheets-dec-formula').textContent = 
                    '=IMPORTDATA("' + baseUrl + '/api/sheets/' + currentCompany + '/month/2025-12/count")';
            }

            // Update the green check badges for saved URLs
            function updateSourceStatusBadges(sources, company) {
                const badges = {
                    'status-promote': sources.promote,
                    'status-network': sources.network,
                    'status-engage': sources.engage || company.url
                };
                for (const [id, value] of Object.entries(badges)) {
                    const el = document.getElementById(id);
                    if (el) {
                        if (value) { el.classList.remove('hidden'); }
                        else { el.classList.add('hidden'); }
                    }
                }
            }

            // --- Scheduled Messages Management ---
            let messageCounter = 0;

            function addMessageRow(msg) {
                const list = document.getElementById('messages-list');
                const noMsg = document.getElementById('no-messages');
                if (noMsg) noMsg.classList.add('hidden');

                messageCounter++;
                const id = msg ? msg.id : \`msg_\${Date.now()}_\${messageCounter}\`;
                const text = msg ? msg.text : '';
                const day = msg ? msg.dayOfWeek : 'friday';
                const time = msg ? msg.time : '17:00';
                const enabled = msg ? msg.enabled !== false : true;

                const days = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];
                const dayOptions = days.map(d => \`<option value="\${d}" \${d === day ? 'selected' : ''}>\${d.charAt(0).toUpperCase() + d.slice(1)}</option>\`).join('');

                const row = document.createElement('div');
                row.className = 'bg-white border border-orange-200 rounded-lg p-4 space-y-3';
                row.dataset.messageId = id;
                row.innerHTML = \`
                    <div class="flex items-center justify-between">
                        <div class="flex items-center space-x-3">
                            <label class="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" class="sr-only peer msg-enabled" \${enabled ? 'checked' : ''}>
                                <div class="w-9 h-5 bg-gray-200 peer-focus:ring-2 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-orange-500"></div>
                            </label>
                            <span class="text-sm font-medium text-gray-700">\${enabled ? 'Active' : 'Paused'}</span>
                        </div>
                        <button type="button" onclick="removeMessageRow(this)" class="text-red-400 hover:text-red-600 transition-colors">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </div>
                    <textarea class="msg-text w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500" rows="3" placeholder="As a reminder, you still have [leads:Lead] leads at the stage of LEAD...">\${text}</textarea>
                    <div class="flex items-center space-x-3">
                        <div class="flex-1">
                            <label class="text-xs font-medium text-gray-600">Day</label>
                            <select class="msg-day w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500">
                                \${dayOptions}
                            </select>
                        </div>
                        <div class="flex-1">
                            <label class="text-xs font-medium text-gray-600">Time (EST)</label>
                            <input type="time" class="msg-time w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500" value="\${time}">
                        </div>
                    </div>
                \`;

                // Toggle label update
                const toggle = row.querySelector('.msg-enabled');
                toggle.addEventListener('change', function() {
                    this.closest('.flex').querySelector('span').textContent = this.checked ? 'Active' : 'Paused';
                });

                list.appendChild(row);
            }

            function removeMessageRow(btn) {
                const row = btn.closest('[data-message-id]');
                row.remove();
                const list = document.getElementById('messages-list');
                if (list.children.length === 0) {
                    document.getElementById('no-messages').classList.remove('hidden');
                }
            }

            function collectMessages() {
                const rows = document.querySelectorAll('#messages-list [data-message-id]');
                const messages = [];
                rows.forEach(row => {
                    messages.push({
                        id: row.dataset.messageId,
                        text: row.querySelector('.msg-text').value.trim(),
                        dayOfWeek: row.querySelector('.msg-day').value,
                        time: row.querySelector('.msg-time').value,
                        enabled: row.querySelector('.msg-enabled').checked
                    });
                });
                return messages;
            }

            function renderMessages(messages) {
                const list = document.getElementById('messages-list');
                const noMsg = document.getElementById('no-messages');
                list.innerHTML = '';
                if (!messages || messages.length === 0) {
                    noMsg.classList.remove('hidden');
                    return;
                }
                noMsg.classList.add('hidden');
                messages.forEach(msg => addMessageRow(msg));
            }

            function updateOpenChatButton() {
                const company = COMPANIES[currentCompany];
                const btn = document.getElementById('open-chat-btn');
                if (!btn) return;
                if (company && company.googleChatUrl) {
                    btn.href = company.googleChatUrl;
                    btn.classList.remove('hidden');
                } else {
                    btn.classList.add('hidden');
                }
            }

            // Streak API Key management in Settings (no Google Sign-In required)
            function checkStreakKeyStatus() {
                fetch('/api/admin/streak-health')
                .then(function(r) { return r.json(); })
                .then(function(data) {
                    var badge = document.getElementById('streak-key-badge');
                    if (badge) {
                        if (data.ok) {
                            badge.className = 'text-sm font-medium px-3 py-1 rounded-full bg-green-100 text-green-700';
                            badge.innerHTML = '<i class="fas fa-check-circle mr-1"></i>Connected (' + data.latency + 'ms)';
                        } else {
                            badge.className = 'text-sm font-medium px-3 py-1 rounded-full bg-red-100 text-red-700';
                            badge.innerHTML = '<i class="fas fa-times-circle mr-1"></i>Disconnected';
                        }
                    }
                });
                fetch('/api/admin/streak-key/status')
                .then(function(r) { return r.json(); })
                .then(function(data) {
                    var el = document.getElementById('streak-key-masked');
                    if (el) {
                        if (data.configured) {
                            el.textContent = data.maskedKey;
                        } else {
                            el.innerHTML = '<span class="text-red-500">Not configured</span>';
                        }
                    }
                });
            }

            function saveStreakKeyFromSettings() {
                var keyInput = document.getElementById('streak-key-input-settings');
                var key = keyInput.value.trim();
                if (!key) { alert('Please enter a Streak API key.'); return; }
                var msgEl = document.getElementById('streak-key-msg');
                msgEl.innerHTML = '<span class="text-yellow-600"><i class="fas fa-spinner fa-spin mr-1"></i>Saving...</span>';
                fetch('/api/admin/streak-key', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ key: key })
                })
                .then(function(r) { return r.json(); })
                .then(function(data) {
                    if (data.success) {
                        msgEl.innerHTML = '<span class="text-green-600"><i class="fas fa-check-circle mr-1"></i>Key saved successfully! Reload the page to use the new key.</span>';
                        keyInput.value = '';
                        checkStreakKeyStatus();
                    } else {
                        msgEl.innerHTML = '<span class="text-red-600"><i class="fas fa-exclamation-circle mr-1"></i>' + (data.error || 'Failed to save') + '</span>';
                    }
                })
                .catch(function() {
                    msgEl.innerHTML = '<span class="text-red-600">Network error. Try again.</span>';
                });
            }

            setTimeout(checkStreakKeyStatus, 500);

            function updateSettingsView() {
                const company = COMPANIES[currentCompany];
                const sources = company.sources || { promote: '', network: '', engage: '' };

                // Update company name in settings header
                document.getElementById('settings-company-name').textContent = company.name;

                // Populate input fields with current values
                document.getElementById('edit-promote-url').value = sources.promote || '';
                document.getElementById('edit-network-url').value = sources.network || '';
                document.getElementById('edit-network-gid').value = company.networkSheetGid || '';
                document.getElementById('edit-straightin-report-id').value = company.straightInReportId || '';
                document.getElementById('edit-engage-url').value = sources.engage || company.url || '';

                // Populate services-agreed checkboxes (from live data; default all on)
                var svcCfg = (currentData && currentData.services) || company.services || {};
                document.getElementById('edit-svc-promote').checked = svcCfg.promote !== false;
                document.getElementById('edit-svc-network').checked = svcCfg.network !== false;
                document.getElementById('edit-svc-engage').checked = svcCfg.engage !== false;

                // Populate Google Chat fields
                document.getElementById('edit-googlechat-url').value = company.googleChatUrl || '';
                document.getElementById('edit-googlechat-webhook').value = company.googleChatWebhookUrl || '';

                // Show Google Chat status badge
                const gcBadge = document.getElementById('status-googlechat');
                if (company.googleChatUrl || company.googleChatWebhookUrl) {
                    gcBadge.classList.remove('hidden');
                } else {
                    gcBadge.classList.add('hidden');
                }

                // Render scheduled messages
                renderMessages(company.messages || []);

                // Show green badges for already-saved URLs
                updateSourceStatusBadges(sources, company);

                // Hide any previous messages
                const messageEl = document.getElementById('edit-sources-message');
                if (messageEl) {
                    messageEl.classList.add('hidden');
                }
            }

            // Save Source URLs Function
            async function saveSourceURLs() {
                const company = COMPANIES[currentCompany];

                // Get values from input fields
                const promoteUrl = document.getElementById('edit-promote-url').value.trim();
                const networkUrl = document.getElementById('edit-network-url').value.trim();
                const networkGid = document.getElementById('edit-network-gid').value.trim();
                const engageUrl = document.getElementById('edit-engage-url').value.trim();
                const googleChatUrl = document.getElementById('edit-googlechat-url').value.trim();
                const googleChatWebhookUrl = document.getElementById('edit-googlechat-webhook').value.trim();
                const straightInReportId = document.getElementById('edit-straightin-report-id').value.trim();
                const services = {
                    promote: document.getElementById('edit-svc-promote').checked,
                    network: document.getElementById('edit-svc-network').checked,
                    engage: document.getElementById('edit-svc-engage').checked
                };

                // Validate URLs if provided
                if (promoteUrl && !isValidURL(promoteUrl)) {
                    showEditMessage('error', 'PROMOTE URL is not valid. Please enter a valid URL or leave it empty.');
                    return;
                }
                if (networkUrl && !isValidURL(networkUrl)) {
                    showEditMessage('error', 'NETWORK URL is not valid. Please enter a valid URL or leave it empty.');
                    return;
                }
                if (engageUrl && !isValidURL(engageUrl)) {
                    showEditMessage('error', 'ENGAGE URL is not valid. Please enter a valid URL.');
                    return;
                }
                if (networkGid && !/^[0-9]*$/.test(networkGid)) {
                    showEditMessage('error', 'Network Sheet GID must contain only numbers.');
                    return;
                }
                if (googleChatUrl && !isValidURL(googleChatUrl)) {
                    showEditMessage('error', 'Google Chat Space URL is not valid.');
                    return;
                }
                if (googleChatWebhookUrl && !isValidURL(googleChatWebhookUrl)) {
                    showEditMessage('error', 'Google Chat Webhook URL is not valid.');
                    return;
                }

                // Collect scheduled messages
                const messages = collectMessages();

                try {
                    const res = await fetch(\`/api/companies/\${currentCompany}\`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ promoteUrl, networkUrl, networkGid, engageUrl, googleChatUrl, googleChatWebhookUrl, straightInReportId, messages, services })
                    });
                    const data = await res.json();
                    if (!res.ok) throw new Error(data.error || 'Save failed');

                    // Update local object so dashboard reflects immediately
                    if (!company.sources) company.sources = {};
                    company.sources.promote = promoteUrl;
                    company.sources.network = networkUrl;
                    company.sources.engage = engageUrl || company.url;
                    company.straightInReportId = straightInReportId;
                    company.services = services;
                    if (currentData) currentData.services = services;
                    applyServiceTabs(services);
                    if (networkGid) { company.networkSheetGid = networkGid; } else { delete company.networkSheetGid; }
                    if (engageUrl) company.url = engageUrl;
                    company.googleChatUrl = googleChatUrl || '';
                    company.googleChatWebhookUrl = googleChatWebhookUrl || '';
                    company.messages = messages;

                    // Refresh status badges
                    updateSourceStatusBadges(company.sources, company);
                    showEditMessage('success', \`Source URLs for \${company.name} saved and persisted successfully!\`);
                    loadDashboard();
                } catch (err) {
                    showEditMessage('error', \`Failed to save: \${err.message}\`);
                }
            }

            // Validate URL
            function isValidURL(string) {
                try {
                    new URL(string);
                    return true;
                } catch (_) {
                    return false;
                }
            }

            // Show Edit Message Function
            function showEditMessage(type, message) {
                const messageEl = document.getElementById('edit-sources-message');
                messageEl.classList.remove('hidden');
                
                if (type === 'success') {
                    messageEl.className = 'bg-green-50 border-l-4 border-green-500 p-4 mt-4';
                    messageEl.innerHTML = \`
                        <div class="flex items-center">
                            <i class="fas fa-check-circle text-green-600 text-xl mr-3"></i>
                            <div>
                                <p class="text-sm font-semibold text-green-800">Success!</p>
                                <p class="text-sm text-green-700 mt-1">\${message}</p>
                            </div>
                        </div>
                    \`;
                    
                    // Auto-hide after 5 seconds
                    setTimeout(() => {
                        messageEl.classList.add('hidden');
                    }, 5000);
                } else {
                    messageEl.className = 'bg-red-50 border-l-4 border-red-500 p-4 mt-4';
                    messageEl.innerHTML = \`
                        <div class="flex items-center">
                            <i class="fas fa-exclamation-circle text-red-600 text-xl mr-3"></i>
                            <div>
                                <p class="text-sm font-semibold text-red-800">Error</p>
                                <p class="text-sm text-red-700 mt-1">\${message}</p>
                            </div>
                        </div>
                    \`;
                }
            }

            // Add New Company Function
            async function addNewCompany() {
                // Get form values
                const name = document.getElementById('new-company-name').value.trim();
                const key = document.getElementById('new-company-key').value.trim();
                const pipelineKey = document.getElementById('new-pipeline-key').value.trim();
                const engageUrl = document.getElementById('new-engage-url').value.trim();
                const networkUrl = document.getElementById('new-network-url').value.trim();
                const networkGid = document.getElementById('new-network-gid').value.trim();
                const straightInReportId = document.getElementById('new-straightin-report-id').value.trim();
                const promoteUrl = document.getElementById('new-promote-url').value.trim();
                const googleChatUrl = document.getElementById('new-googlechat-url').value.trim();
                const googleChatWebhookUrl = document.getElementById('new-googlechat-webhook').value.trim();
                const services = {
                    promote: document.getElementById('new-svc-promote').checked,
                    network: document.getElementById('new-svc-network').checked,
                    engage: document.getElementById('new-svc-engage').checked
                };

                // Validate required fields
                if (!name || !key || !pipelineKey || !engageUrl) {
                    showMessage('error', 'Please fill in all required fields (marked with *)');
                    return;
                }

                // Validate key format (lowercase, numbers, hyphens only)
                if (!/^[a-z0-9-]+$/.test(key)) {
                    showMessage('error', 'Company Key must contain only lowercase letters, numbers, and hyphens');
                    return;
                }

                // Check if key already exists
                if (COMPANIES[key]) {
                    showMessage('error', \`Company key "\${key}" already exists. Please use a different key.\`);
                    return;
                }

                // Create new company object
                const newCompany = {
                    name: name,
                    pipelineKey: pipelineKey,
                    url: engageUrl,
                    sources: {
                        promote: promoteUrl || '',
                        network: networkUrl || '',
                        engage: engageUrl
                    }
                };

                // Add optional fields
                if (networkGid) newCompany.networkSheetGid = networkGid;
                if (straightInReportId) newCompany.straightInReportId = straightInReportId;
                if (googleChatUrl) newCompany.googleChatUrl = googleChatUrl;
                if (googleChatWebhookUrl) newCompany.googleChatWebhookUrl = googleChatWebhookUrl;

                try {
                    const res = await fetch('/api/companies', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ name, pipelineKey, networkUrl, promoteUrl, engageUrl, networkGid, key, googleChatUrl, googleChatWebhookUrl, straightInReportId, services })
                    });
                    const data = await res.json();
                    if (!res.ok) throw new Error(data.error || 'Failed to add company');

                    // Add company to local COMPANIES object
                    COMPANIES[key] = newCompany;

                    // Add to dropdown
                    const selector = document.getElementById('company-selector');
                    const option = document.createElement('option');
                    option.value = key;
                    option.textContent = name;
                    selector.appendChild(option);

                    // Switch to the new company
                    currentCompany = key;
                    selector.value = key;

                    updateSheetsFormulas();
                    updateSettingsView();
                    updateOpenChatButton();
                    loadDashboard();

                    showMessage('success', \`Company "\${name}" added and saved permanently!\`);
                    resetAddCompanyForm();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                } catch (err) {
                    showMessage('error', \`Failed to add company: \${err.message}\`);
                }
            }

            // Reset Add Company Form
            function resetAddCompanyForm() {
                document.getElementById('new-company-name').value = '';
                document.getElementById('new-company-key').value = '';
                document.getElementById('new-pipeline-key').value = '';
                document.getElementById('new-engage-url').value = '';
                document.getElementById('new-network-url').value = '';
                document.getElementById('new-network-gid').value = '';
                document.getElementById('new-straightin-report-id').value = '';
                document.getElementById('new-promote-url').value = '';
                document.getElementById('new-googlechat-url').value = '';
                document.getElementById('new-googlechat-webhook').value = '';

                // Hide message
                const messageEl = document.getElementById('add-company-message');
                messageEl.classList.add('hidden');
            }

            // Show Message Function
            function showMessage(type, message) {
                const messageEl = document.getElementById('add-company-message');
                messageEl.classList.remove('hidden');
                
                if (type === 'success') {
                    messageEl.className = 'bg-green-50 border-l-4 border-green-500 p-4 mt-4';
                    messageEl.innerHTML = \`
                        <div class="flex items-center">
                            <i class="fas fa-check-circle text-green-600 text-xl mr-3"></i>
                            <div>
                                <p class="text-sm font-semibold text-green-800">Success!</p>
                                <p class="text-sm text-green-700 mt-1">\${message}</p>
                            </div>
                        </div>
                    \`;
                } else {
                    messageEl.className = 'bg-red-50 border-l-4 border-red-500 p-4 mt-4';
                    messageEl.innerHTML = \`
                        <div class="flex items-center">
                            <i class="fas fa-exclamation-circle text-red-600 text-xl mr-3"></i>
                            <div>
                                <p class="text-sm font-semibold text-red-800">Error</p>
                                <p class="text-sm text-red-700 mt-1">\${message}</p>
                            </div>
                        </div>
                    \`;
                }

                // Auto-hide success messages after 5 seconds
                if (type === 'success') {
                    setTimeout(() => {
                        messageEl.classList.add('hidden');
                    }, 5000);
                }
            }

            // Load KV companies on startup and merge into COMPANIES + dropdown
            async function loadKVCompanies() {
                try {
                    const res = await fetch('/api/companies');
                    const data = await res.json();
                    if (!data.companies) return;
                    var selector = document.getElementById('company-selector');
                    // Clear any existing options
                    if (selector) selector.innerHTML = '';
                    data.companies.forEach(function(company) {
                        // Merge into COMPANIES object
                        if (!COMPANIES[company.key]) {
                            COMPANIES[company.key] = company;
                        } else {
                            // Override hardcoded entry with KV version (has saved URLs)
                            COMPANIES[company.key] = { ...COMPANIES[company.key], ...company };
                        }
                        // Always add to dropdown (all companies, not just KV-only)
                        if (selector) {
                            var option = document.createElement('option');
                            option.value = company.key;
                            option.textContent = company.name;
                            selector.appendChild(option);
                        }
                    });
                    // Sync currentCompany and dropdown to URL param
                    var urlParams = new URLSearchParams(window.location.search);
                    var urlCompany = urlParams.get('company');
                    if (urlCompany && COMPANIES[urlCompany]) {
                        currentCompany = urlCompany;
                        if (selector) selector.value = urlCompany;
                    } else if (selector && selector.options.length > 0) {
                        currentCompany = selector.options[0].value;
                    }
                } catch (e) {
                    console.warn('Could not load KV companies:', e);
                }
            }

            // Load dashboard on page load and setup auto-refresh
            loadKVCompanies().then(function() {
                updateSheetsFormulas();
                updateSettingsView();
                updateOnboardingView();
                updateOpenChatButton();
                loadDashboard();
            });
            setupAutoRefresh();
        </script>
    </body>
    </html>
  `)
})

export default app
