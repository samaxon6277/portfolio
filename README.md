# SamaXon — Next.js conversion (local only, not deployed)

Converted from the React/Vite source in `~/workspace/portfolio-anim`.
Admin is excluded (separate SamaXon Admin project); `/control` is kept.

- `app/` — App Router routes generated from the original `src/App.tsx` route table
  (93 static pages + dynamic `[id]` routes + `tools/[[...slug]]` catch-all),
  `layout.tsx` (metadata/fonts/JSON-LD from the original `index.html`),
  `sitemap.ts` / `robots.ts` ported from `public/sitemap.xml` / `robots.txt`.
- `src/views/` — original `src/pages/` (renamed: Next.js reserves `src/pages`
  for the Pages Router and it conflicts with the root `app/` directory).
- `src/components|utils|context|data|config`, `src/data.ts`, `src/types.ts`,
  `src/index.css` (= `app/globals.css`) and `public/` copied verbatim,
  minus admin (`AdminPanel`, `pages/admin`, `components/admin`, `mockAdminData`)
  and minus `public/{sitemap.xml,robots.txt,404.html,_redirects}` (replaced by
  App Router equivalents).
- `src/shims/react-router-dom.tsx` — react-router-dom compatibility shim
  (aliased in `tsconfig.json`): Link/NavLink/useNavigate/useLocation/
  useParams/useSearchParams/Navigate/useNavigationType + stubs.
  Navigation `state` round-trips via sessionStorage.
- `src/components/AppShell.tsx` — original `App.tsx` shell (AnnouncementBar,
  Navbar, ConversionOptimiser, CookieConsent, Footer, maintenance mode
  without the admin link, scroll handling, analytics, SW registration).

Env: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
(or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`).

Run: `npm run dev` / `npm run build && npm run start`. Typecheck: `npm run lint`.
