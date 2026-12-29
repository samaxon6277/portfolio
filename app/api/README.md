# SamaXon API — Next.js route handlers

Ported from `portfolio-anim` (Express `server.ts` + Vercel `api/*.ts` +
`server-lib/`). The Vercel functions were the live production logic, so those
handlers are reused **verbatim** under `_lib/handlers/` behind a thin
NextRequest/NextResponse adapter (`_lib/adapter.ts`). `health` and
`webhook/telegram` existed only in Express and are native route handlers.
`/api/admin/*` is intentionally not ported (separate admin project); the
admin-auth check (`verifyAdminRequest`) is still used for config writes,
exactly as in the source.

## Endpoints

| Route | Methods | Source |
|---|---|---|
| `/api/health` | GET | server.ts |
| `/api/inquire` | POST, OPTIONS | api/leads.ts |
| `/api/webhook/telegram` | POST | server.ts |
| `/api/site-updates` | GET, OPTIONS | api/site-config.ts |
| `/api/tools-seo` (`?tool=&format=schema`) | GET, OPTIONS | server-lib/tools/tools-seo.ts |
| `/api/site-config/[key]` | GET, POST, OPTIONS | api/site-config.ts |
| `/api/upload-logo` | POST, OPTIONS | api/site-config.ts |
| `/api/chat-config` | GET, POST, OPTIONS | api/site-config.ts |
| `/api/lead-alerts/config` | GET, POST, OPTIONS | api/site-config.ts |
| `/api/lead-alerts/test` | POST, OPTIONS | api/site-config.ts |
| `/api/submit-audit-lead` | POST, OPTIONS | api/leads.ts |
| `/api/tools/generate-brief` | POST, OPTIONS | server-lib/tools/tools-generate-brief.ts |
| `/api/tools/generate-business-names` | POST, OPTIONS | server-lib/tools/tools-generate-business-names.ts |

Not ported (not in scope): `/api/admin/*`, `/api/analyze-website`, `/api/audit`,
`/api/tools/seo-audit`, `/api/tools/speed-check`, `/api/tools/status`,
`/api/tools/api-keys`, `/api/tools/process-image` (Express/Vercel extras).

## Env vars (names only)

- Supabase: `SUPABASE_URL` (fallbacks `VITE_SUPABASE_URL`,
  `NEXT_PUBLIC_SUPABASE_URL`), `SUPABASE_SERVICE_ROLE_KEY` (preferred) or
  `SUPABASE_ANON_KEY` / `VITE_SUPABASE_ANON_KEY` /
  `VITE_SUPABASE_PUBLISHABLE_KEY` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
  Missing → handlers return the source's honest 503 errors.
- `GEMINI_API_KEY` — missing → brief/names use the source's template/local
  fallback (`source: "template"`), no fake AI claim.
- `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` (lead-alert test dispatch),
  `TELEGRAM_WEBHOOK_SECRET` (optional webhook secret check).
- `RESEND_API_KEY`, `LEAD_ALERT_FROM_EMAIL`, `LEAD_ALERT_TO_EMAIL`,
  `LEAD_ALERT_WEBHOOK_URL` (lead-alert channel status/test).

## Rate limits & body limits (from Express server.ts)

Global 300/min/IP on all `/api/*`; inquire 6/10min; submit-audit-lead
15/10min; webhook/telegram 30/min; generate-brief 20/10min;
generate-business-names 40/10min. JSON body 100kb (4mb for upload-logo).
Store is per-process memory: on serverless, limits are per-instance
approximate — use a shared store if exact global limits are required.

## Gaps vs Express (deliberate / scaffold-owned)

- Security headers, CSP, HSTS, HTTPS redirect, crawler/bot logging
  middleware: not in route handlers — belong in `next.config` `headers()`
  / middleware (scaffold-owned). Handlers keep their own CORS headers
  verbatim from the Vercel source.
- Express-only behaviours not in the live Vercel handlers and therefore not
  ported: lead-alert dispatch (Resend/Telegram/webhook/WhatsApp URL) on
  inquire/audit submit, the production origin/CSRF check on inquire, local
  JSON config-file fallbacks (`data/*.json`), and in-memory audit tickets.
  Decide explicitly if these should be re-added on top of the Vercel logic.
- Express vs Vercel response-shape divergences were resolved in favour of
  the live Vercel handlers (e.g. tools-seo `status: "success"`, inquire
  503 when Supabase is unconfigured instead of `dbPersisted: false`).
- `_lib/data/` duplicates `chatFaqData` (server-needed part),
  `codebaseReleases`, and `toolsSeoKeywords` so the API is self-contained;
  dedupe against the app's copies when the scaffold settles.
