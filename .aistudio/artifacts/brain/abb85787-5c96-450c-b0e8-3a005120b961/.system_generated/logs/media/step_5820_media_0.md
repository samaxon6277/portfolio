# SamaXon Round 3 Fix Instruction (27 Dec 2026)

Fix ALL points below in ONE run. Report point-by-point fixed/not-fixed with reason. Do NOT deploy/push — Samar pushes. Build + TypeScript must pass. Exactly 4 serverless functions. Background Remover, Image Upscaler, SVG Vectorizer stay OFF. Human-language errors only, no false claims. Smooth premium animation, never over-animated. Navbar design untouched.

## A. Dark mode (owner's phone recording evidence)
A1. Phone/browser dark mode (prefers-color-scheme: dark, and Android forced-dark) currently breaks the site: SAMAXON hero wordmark turns black on deep blue (unreadable), text overlaps, colours invert wrongly. The site has ONE designed theme. Force the designed light theme regardless of OS dark mode: color-scheme: light only, meta color-scheme light, and ensure no dark: variants or auto-dark inversion alter hero, navbar, cards, text. Verify hero wordmark stays bright/readable in dark-mode emulation.
A2. Check every page in dark-mode emulation: no black-on-blue, no invisible text, no overlap.

## B. Pricing single source
B1. /pricing must render the SAME admin Pricing Plans data as homepage (Starter ₹15,000 / Growth ₹35,000 / Custom ₹80,000). No separate hardcoded tiers anywhere (old Starter Package ₹28,000 / Professional ₹55,000 / AI Lead ₹45,000 / Bot Suite ₹75,000 must not exist in code or fallback data). Search whole codebase for 28,000 / 55,000 / 45,000 pricing tiers and remove/replace with admin data.
B2. Add admin fields for "Typical range" and homepage eyebrow label per tier; public pages read them from admin. If admin data fails to load, fallback = same official 15/35/80 tiers, never old prices.
B3. No stale-cache old pricing: ensure pricing data fetch is not served stale from service worker/localStorage with old values; version/invalidate cached site data.

## C. Remaining verified defects
C1. /tools title flip: initial "26 Free..." then changes to title without 26 after hydration. One title setter only; final title keeps 26 (dynamic count). Same for tool pages (no generic title flash).
C2. "Graphic Designing" stale text on homepage card + /services heading/chip — data-driven strings must say "Graphic Design" everywhere, first paint and settled, no swap.
C3. Service card label/price overlap (homepage first row): BUILD/AUTOMATE label overprinted by long price. Layout label and price with wrap/gap, no overlap at any width.
C4. ROI "Assumed Conversion Uplift (Moderate)" label hardcoded — derive qualifier from slider/scenario or remove qualifier.
C5. Navbar transient light pill flash on navigation/first paint — settled style from first paint, no flash.
C6. Selected Work preview truncation: browser-chrome text under Concept Build badge, body copy hard-sliced mid-word without ellipsis, footer clipped. Fix with proper ellipsis/clamp and badge spacing.
C7. Launch Readiness plain language incomplete: rewrite ALL 47 rows in plain human language (no CTA/fuzzy/canonical/og/JSON-LD/HSTS/CSP/XSS jargon without plain explanation). Page claims plain-English — make it true.
C8. /refund-policy is soft-404 for Google (canonical /404, indexing rejected). Make it a real indexable page with correct canonical, in sitemap, linked from footer. Check /terms similarly.
C9. Ask Desk launcher overlaps content/text on mobile — position/size so it never covers readable text or CTAs; safe-area spacing.
C10. Count-up: hero price count-up shows intermediate wrong prices (e.g. ₹02,000 / could read as wrong price). Either remove count-up on prices or ensure it never displays a misleading price; final values correct immediately for screen readers.

## D. Verify
D1. Test 360/390/430/tablet/desktop, light AND dark mode emulation, first paint vs settled (no content/price/title swap).
D2. Grep dist + src: zero "Graphic Designing", zero old pricing (28,000/55,000 tiers), zero "29 Free".
D3. Sunday in openingHoursSpecification in served HTML.
D4. Report each point A1-D3 fixed/not-fixed + reason, files changed, build/tsc result, function count, OFF tools.
