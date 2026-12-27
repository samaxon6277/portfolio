# SamaXon.site — Round 2 Fix Instruction (UI + Animation + Remaining Defects)

You previously fixed 133 points. Live verification + owner phone check + a fine UI/animation audit found the remaining defects below. Fix ALL of them. Report point by point: fixed / not fixed with reason. Do NOT deploy or push — owner pushes himself.

## Standing rules (unchanged)
1. Exactly 4 serverless functions in api/. No new function file.
2. Background Remover, Image Upscaler, SVG Vectorizer stay OFF with maintenance pages.
3. Human-language errors only. No false claims.
4. Tool count dynamic from actual visible tools (currently 26) everywhere including static HTML title/meta/structured data.
5. Production build + TypeScript must pass. Test desktop, tablet, mobile widths (especially 360-430px).
6. Do not break verified-working features.
7. Overall animation: smooth premium, NEVER over-animated. No excessive motion, no slow washed-out fades. Every animation must feel butter-smooth and finish quickly.

## A. NAVBAR — restore previous behaviour exactly (owner's top complaint)
A1. Navbar was made static. Restore exactly as before: at the very top it blends/mixes into the hero colour (keep current top look), it is NOT static — scrolling down hides it, scrolling up brings it back, both with the same smooth animation as before. Design/layout/links unchanged.
A2. No ghosting: page text must not show through the navbar making it unreadable while scrolling.
A3. One consistent navbar system on all pages (home, about, careers, tools, tool pages). No abrupt full-width-bar-to-pill morph; any transition smooth.
A4. "More" dropdown: smooth fade/slide (not instant pop), must not overlap the "Get 48h Demo" CTA, height fits viewport.
A5. Anchor scrolling (e.g. /#faq) must offset so the first item is not hidden behind navbar.

## B. Animation quality everywhere
B1. Card hover (services, work, tools): subtle lift + shadow + image zoom where applicable — currently only title colour changes.
B2. Counters (48h, 26, 15-20%, ROI results): smooth count-up when they enter view / when results change.
B3. Industries chips row: smooth marquee movement (pause on hover), or if marquee is not intended, make it a clean intentional static row — not a frozen marquee.
B4. Dropdowns, Switch Tool, dialogs: smooth fade/slide open and close, never instant pop.
B5. Scroll-reveal: fast, subtle, no slow staggered fades that leave cards washed-out/pale/near-white, no text clipped mid-entrance, no badge/price overlap during entrance (e.g. "BUILDFrom…" collision).
B6. Page transitions: no hard flash of old/stale content. First paint must match settled state (no /projects All 3→7, no homepage "Graphic Designing"→"Graphic Design", no Selected Work cards changing minutes later).
B7. FAQ accordion: smooth height animation, chevron rotate (keep).
B8. Hero: entrance smooth, headline descenders never clipped, SAMAXON gradient readable to letter bottoms (no near-white fade), stats not clipped at fold, no large empty gap.

## C. Homepage / main pages
C1. Selected Work cards: browser-chrome pill text not truncated; inner mock copy not cut mid-word; ONE consistent badge system — never "Live Demo" + "Concept Build" contradictory badges on same card; homepage cards show real preview images like /projects, not blue text panels.
C2. Project dialog: proper centred dialog (not lower-half sheet with undimmed navbar), backdrop dims navbar too, background does not jump, sticky header with always-visible Close, hero image not stretched/cropped tall, explanatory text visible without huge scroll. Escape closes and restores scroll position.
C3. Services: badge semantics clear (SEO/WhatsApp/Booking must not all say BUILD unless correct), card footers consistent alignment, no large empty gap before footer, last row balanced (no empty third column look).
C4. Diagnostics/Partner bento: balance card sizes, no large white void in Tools card, Partner Calculate button placement natural, heading wrap clean.
C5. Pricing: "Most Popular" as a proper pill badge + middle card elevation; equal CTA alignment (no ~180px empty gap on Starter).
C6. Footer: even column heights, social icons aligned and legible, no stale purple link, Ask Desk pill must not overlap footer/content/cards on any page (safe margin, shrinks or moves on small screens).
C7. Contact: step numbering consistent (no 3 → unnumbered → 4), Graphic Design CTA preselection visibly selected on /contact?service=Graphic%20Design, decorative blob not clipped like an artifact, hero right side not empty.
C8. Projects: domain text not truncated ("eventvenuebanquetb.demo"), badge matches category.
C9. About: chips wrap balanced (no 2+1 orphan). Careers: roles card uses full width, no empty right half, navbar CTA contrast proper. Partner: tier cards must not duplicate identical footer text, no empty gaps, hero second line contrast proper, FAQ row padding consistent.
C10. Web & Mobile Apps price tension: "From ₹80,000" vs sub-line "Custom web systems from ₹35,000" — make consistent and clear.

## D. Tools directory + tool headers
D1. Static /tools title still says "29 Free…" — change to dynamic 26 everywhere in served HTML/meta. SPA route titles must update immediately on navigation (no stale previous-page title on /partner, /careers, /tools/analyzer, etc.).
D2. One search only on /tools (remove duplicate "Quick command" vs "Filter 26 tools" competition, keep the better one). Category chips row balanced. Card footer alignment consistent. Search/filter accuracy: ROI search must not return Favicon Generator.
D3. /tools hero badge "Runs in your browser" must be qualified (website checks send entered address to server).
D4. Directory card format lists must match tool pages (e.g. Resizer card include AVIF; Converter card list all accepted inputs).
D5. Switch Tool dropdown: smooth animation, remove unexplained green dots or explain them, bottom row not clipped, does not overlap page buttons, fits viewport with scroll if needed.
D6. Tool headers: no duplicate title (dark H1 + large H2 intro card saying same thing differently, e.g. GST Invoice Generator → Commercial Invoice Generator — pick one name), thumbnail text legible or removed, no duplicate category + "All Tools" pills, privacy pill must not crowd breadcrumb, intro card right side not large empty void.

## E. Specific tools
E1. ROI Calculator MOBILE: Conservative/Moderate/Optimistic Scenario row below target conversion slider is cut off/clipped on owner's phone — must fit mobile width fully, all three fully visible and tappable. Also desktop: toast "Example numbers loaded" must not cover Optimistic tab/CTA; chart tooltip must not stick covering data without hover; Load/Clear buttons not hidden under navbar when scrolled.
E2. Launch Readiness: checklist rows broken — text column ~80px, one word per line, status button bar covering badges ("C PRIORITY" clipped), heading cut. Rebuild row layout: full-width readable text, badges fully visible, status buttons in their own area, works desktop + mobile. Remaining technical rows rewritten in plain human language (Self-Referential Canonical Tags, XML Sitemap Auto-Generation & Pinging, Input Sanitization & XSS Protection, Database Connection Pooling & Indexing, CORS Headers, HSTS Enforcement, etc. — plain words, meaning preserved).
E3. Analyzer schema wording: "1 entities: Organization, ProfessionalService, WebSite" — correct count/grammar.

## F. SEO / structured data
F1. Structured-data opening hours must include Sunday 09:00–21:00 (business never closes, 7 days). Check every schema block.
F2. All titles/meta/OG reflect 26 tools, no "29" anywhere in served HTML.

## Final self-check before reporting
- Scroll every page top→bottom→top: navbar hides/shows smoothly, blends at top, no ghost text.
- Hover every card type; open every dropdown/dialog/accordion; check animation smooth, not overdone.
- 360px, 390px, 430px, tablet, desktop: nothing clipped, overlapped, or cut — especially ROI scenario row and Launch Readiness rows.
- First paint = settled state on home and /projects (hard refresh 3 times).
- Search served HTML for "29" tool count and Sunday hours.
- Build + tsc pass; exactly 4 api functions; 3 OFF tools still OFF.
Report each numbered point fixed/not fixed with reason. Do not deploy/push.
