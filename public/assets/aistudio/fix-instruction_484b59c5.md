# SamaXon.site — Complete Deep-Audit Fix Instruction

You are the coding agent maintaining **samaxon.site**. The owner had the live site deep-audited on 27 December 2026: every page, tool, word, button, dropdown, placeholder, slider, scroll behaviour, animation, error state and claim was checked by actually using the site. This instruction lists **every defect found**. Fix **all of them**. Do not skip any point, do not fix only the easy ones, and do not claim a point is fixed unless you actually changed and verified it.

For each numbered point below: the location, the exact current wording/behaviour observed on the live site, why it is wrong, and the exact fix required are given. Where the same defect occurs in several places, they are merged into one point and all places are named — fix it in **every** named place, and search the codebase for any other occurrence of the same pattern.

## Standing rules (apply to every point)

1. **Exactly 4 serverless functions.** The project must keep exactly the existing 4 serverless function files. Do not create any new function/API file. If a fix seems to need a backend change, put it inside one of the existing 4 functions.
2. **Navbar design/layout is untouched.** The owner considers the navbar perfect. Do not redesign, restyle, reorder or relabel it. The only navbar/header changes allowed are fixing the overlap and invisible-button bugs listed below, without changing its design.
3. **Human-language errors only.** Every error, toast, validation message and empty state must be plain language a non-technical visitor understands. No developer jargon in any user-facing copy anywhere on the site (no "DOM", "payload", "RFC 3986", "sanitized", "dossier", "telemetry", "binary search loop", "Canvas API", "SMR CLIENT ENGINE", "local sandbox", "HTTP probing", "blocker grading", etc.). If a technical term is genuinely needed (e.g. LCP), explain it in plain words next to it.
4. **No false claims — ever.** If a feature does not exist, either build it properly or remove the claim. Never fake a result, score, check, preview or status. No absolutes ("100%", "zero", "unlimited", "guarantee", "uncrackable", "lossless", "without quality loss", "official", "verified") unless they are literally, provably true in every case.
5. **Tool count must be dynamic.** Every tool count anywhere (homepage hero/marquee/diagnostic section, /tools directory, category counts, footer, page titles, 404 page, Switch Tool button) must be computed from the actual currently-visible tools. Today 26 tools are visible, so today every count must read 26. If a tool is switched on/off in admin, all counts must update automatically. No hardcoded "29" or "26" strings.
6. **The 3 OFF tools stay OFF.** AI Background Remover (/tools/bg-remover), AI Image Upscaler (/tools/upscaler) and Raster to SVG Vectorizer (/tools/vectorizer) must remain switched off, must not appear in the directory/dropdown/related tools, and their direct URLs must keep showing the honest maintenance page. Do not turn them on.
7. **Admin API Keys section must exist and work.** In admin → Tools & Updates there must be an API Keys section with a key field for each of the 3 OFF tools. Keys must be stored and used **server-side only**, shown masked after saving, replaceable/removable, and must never appear in the client bundle, browser responses or any public API response. A tool must stay in maintenance unless BOTH its toggle is ON and a key is saved.
8. **Do not deploy or push.** The owner pushes/deploys himself. Finish the code changes in the workspace only.
9. **Report per section.** In your final report, answer **every numbered point** with "fixed" or "not fixed + exact reason". No point may be silently omitted. Also report: total files changed, production build result, TypeScript result, and confirmation that exactly 4 serverless functions remain.
10. **Build must pass.** Production build and TypeScript check must pass with 0 errors before you report completion.
11. **Test every fix at mobile (~390px), tablet (~768px) and desktop (1920px) widths**, including dropdowns, sliders, sticky header, category rows and tool workspaces. A fix that only works on desktop is not fixed.
12. **Do not break what already works.** The audit confirmed these work correctly — keep them working: partner calculator math, invoice math, ROI default math, contrast math (black/white = 21:1), UTM URL building (old utm params replaced, hash preserved), QR type switching, WhatsApp valid-number link/QR, password slider/passphrase, word counts, JSON format/minify on valid input, FAQ accordions, tools search/filter empty state, form empty-submit validation on Partner/Careers/Contact, analyzer invalid-URL validation, OG tag loading and platform tabs, marquee animation, More dropdown open/Escape-close.

---

## Section A — Global defects (every page / shared components)

**A1. Tool count contradiction: 29 vs 26.**
Where: homepage marquee "29 Free Browser Tools"; homepage diagnostic section "29 Free Browser Utilities" and "All 29 Tools"; footer on **every** page "All 29 Tools Free"; 404 page "29 Free Browser Tools"; page title beginning "29 Free Web, SEO, PDF, Image & Business Power Tools". But /tools says "26 Privacy-First Tools", "All Tools (26)", "Showing 26 of 26 tools", category counts sum to 26 (5+3+4+6+3+3+2), and every tool page says "Switch Tool (26)". The /tools page contradicts its own footer on the same screen. Why wrong: 26 tools are actually visible; "29" is false and inconsistent. Fix: per Standing Rule 5, make every count dynamic from visible tools; today all must read 26.

**A2. Switch Tool (26) dropdown is unusable.**
Where: every tool page. Observed on desktop (1920px): the panel opens under the button but is **clipped at the bottom edge of the blue hero section** — only the "SELECT A TOOL" header and a sliver/half-cut first item ("SEO & AEO Audit Suite") are visible; the remaining tools are hidden below the hero boundary, page scrolling does not reveal them, and there is no visible scrollbar affordance. The owner additionally reports that on mobile, tablet, laptop and PC the dropdown **goes to the bottom of the page** instead of opening under the button. It also has no search/filter, and its tool names/order differ from the /tools directory. Fix: the dropdown must open anchored directly under the button on **all** devices (mobile, tablet, laptop, desktop), render above/outside the hero so nothing clips it, show the full list with internal scrolling and a visible scroll affordance, include a search/filter box, highlight the current tool, use the exact same tool names and order as the directory, and close on outside-click/Escape. Verify at 390px, 768px and 1920px.

**A3. Duplicate breadcrumbs with different names on tool pages.**
Where: every tool page shows two breadcrumb trails that disagree. Examples: Favicon hero "Home > Tools > Branding & Growth > Favicon Suite" vs workspace "Home > Tools > Branding & Identity > Favicon & App Icon Suite Generator"; Contrast "Image & Design Studio > Color Contrast" vs "Design & UX > Color Contrast Checker & Palette Harmony"; PDF Tools "Documents & Productivity > PDF Tools" vs "Document Utilities > PDF Merge, Split & Organize Suite"; WhatsApp top "Branding & Growth" vs inner "Branding & Identity". Fix: exactly one breadcrumb per page, with the correct category and the tool's one official name (see A5).

**A4. Duplicate H1 + H2 headings on every tool page.**
Where: Analyzer, SEO Audit, GEO, Launch, Speed, OG and the image/PDF/business tools — an H1 and an immediately following H2 repeat the tool name (sometimes in different variants). Why wrong: wastes the top of the page and breaks heading hierarchy — especially bad on SEO tools. Fix: one H1 per page (the tool's official name), then a descriptive subheading that is not a repeat of the name; correct H2/H3 hierarchy below.

**A5. Tool naming is inconsistent everywhere.**
Where: directory card vs Switch Tool dropdown vs page H1 vs breadcrumb vs related-tool cards all use different names. Examples: "Website Analyzer" / H1 "Website Health Analyzer"; "SEO / GEO / AEO Research" / dropdown "GEO Content Checker" / H1 "SEO / GEO / AEO Content Analyzer"; "OG Preview Designer" / breadcrumb "Open Graph Designer" / H1 "Open Graph Preview Designer"; "Batch Image Converter" vs "Image Converter"; "PDF Reducer & Signature Stamp" vs directory "PDF Reducer & Signer" vs page "PDF Compressor & Digital Signer"; Favicon has four names ("Favicon Generator", "Favicon Suite", "Favicon & App Icon Suite Generator", plus hub name); related cards use further variants ("SEO Audit Tool", "GEO/AEO Content Analyzer", "Website Speed Test"). Fix: define ONE official name per tool in a single source of truth and use it in the directory, dropdown, H1, breadcrumb, related cards, page title and footer links. No variants anywhere.

**A6. Sticky/fixed header overlaps content on scroll.**
Where: tool pages and main pages. Observed: transparent header overlaps hero pills/breadcrumb; "SamaXon" logo text collides with "Image & Design Studio / All Tools" pills and the Switch Tool button is cut off (Contrast page); header covers H1/H2/tool title when scrolled mid-page (OG and elsewhere); header overlaps workspace headings and validation tooltips (Invoice "INVOICE CONFIGURATION", Project Brief "Please fill out this field" partly hidden). Fix: header must have a proper background/contrast in its scrolled state, must never overlap headings, pills, buttons or tooltips, and anchored/scrolled content must clear it. Do not redesign the navbar (Rule 2) — fix only the overlap.

**A7. "Get 48h Demo" button invisible in light header state.**
Where: scrolled/light header (seen on Favicon page): the button renders white text on a white/light pill — effectively invisible. Fix: button text/background must have clear contrast in every header state (hero, scrolled, light, dark).

**A8. Navbar hides on scroll down with no way to reach nav/CTA.**
Where: all pages — navbar disappears scrolling down, reappears scrolling up; on long pages there is no visible nav or CTA while scrolling down. Fix: keep navigation/CTA reachable while scrolling (e.g. header stays visible or reappears reliably), without redesigning the navbar. If hide-on-scroll is kept, it must never trap the user and must not conflict with A6.

**A9. Ask Desk chat button overlaps content and dialogs.**
Where: all pages — the floating button sits over page content/bottom-right cards on scroll and overlaps the Inspect Architecture dialog's bottom-right corner on the homepage. Fix: it must never cover dialog controls, card CTAs or readable content; dialogs must render above it or the button must move/hide while a dialog is open.

**A10. Footer layout/wrap bugs on every page.**
Observed: Ecosystem column "All 29 Tools" with "Free" pushed to the far right on its own visual line; "Partner Program" wraps with badge "15–20%" split as "15-" / "20%" on two lines; phone renders "+91  80768  74034" with double-width gaps; email is in monospace font unlike all other footer text. Fix: footer links wrap normally on one line each, badge never splits, phone spacing normal single spaces, email in the same font as other footer text. (Count itself is A1.)

**A11. Page titles duplicate the brand.**
Where: /services "Services | … — SamaXon | SamaXon Digital Solutions"; /pricing same pattern; /tools "… | SamaXon Studio | SamaXon Digital Solutions"; analyzer "… — SamaXon | SamaXon Digital Solutions"; PDF Signer page initially loads with the generic homepage title "SamaXon Digital Solutions — 48h Demo Web, App & AI Studio" before switching to its own title (title flash). Fix: every page has one correct, unique title with the brand appearing once; tool pages must load with their own title immediately, no generic-title flash.

**A12. Stale tab title on in-app navigation.**
Observed: clicking "Get 48h Demo" from the analyzer landed on /contact while the tab title still read "Free Website Analyzer & Health Checker…"; /control first showed the generic homepage title. Fix: document title must update immediately and correctly on every route change.

**A13. /work returns 404 while nav says "Work".**
Where: nav "Work" goes to /projects, but /work itself is a 404 ("404: Page Not Found"), and on that 404 the "Work" nav item is still underlined as active. Fix: /work must redirect to /projects (or serve the work page); active-nav underline must match the actual current page. Keep the helpful 404 copy for genuinely unknown URLs (and fix its tool count per A1).

**A14. Privacy claims contradict actual behaviour.**
Where: directory title "(Zero Uploads, 100% Private)", cards/badges "100% Private", "nothing leaves your browser", "nothing is stored", "Runs in your browser", "100% client-side", "Works completely offline" (Contrast). But: Analyzer/SEO/GEO/Launch/Speed/OG fetch the entered URL server-side ("Server-side page fetch", "our backend scraper" — the URL necessarily leaves the browser); directory cards say "Gemini Powered" (AI Logo, AI Resume — data must leave the browser); Analyzer opens with "Saved snapshots (1) — samaxon.site — 93" and Launch opens with saved progress ("Client-side private storage / Saves progress in your browser") although badges say nothing is stored; directory body copy itself admits "most tools run entirely in your browser" / "most processing happens locally" and the hub FAQ admits "a URL you enter is fetched by our server". "Works completely offline" is false for a web page with no stated cache/PWA. Fix: honest per-tool privacy wording everywhere — for browser-only tools say files stay in the browser; for URL-fetch tools say plainly the address is sent to our server to fetch the page and what is/isn't kept; if snapshots/progress are saved in the browser, say so and provide clear/delete; remove "Zero Uploads", "100% Private", "nothing leaves your browser" and offline claims wherever they are not literally true. One consistent wording pattern site-wide.

**A15. Absolute/guarantee marketing claims with no evidence.**
Where: across tools/pages — "military-grade", "Google-trusted", "enterprise-grade", "instantly indexed by Google", "guarantees…", "eliminates scope creep", "uncrackable", "100% offline", "Collision Shield" (Business Name — undefined term), "Unlimited MB" (Image Studio card), "domain availability" + "live HTTP probing" + "High-precision simulated" (Domain/SSL card — simulated is not live), "government specs" (resizer card). Fix: remove or replace every such claim with a specific, true, plain-language description of what the tool actually does. Define or delete invented terms like "Collision Shield".

**A16. Developer jargon in user copy site-wide.**
Examples observed: "DOM Nodes", "TTFB", "LCP/CLS/TBT", "HTTP compression: br", "local profile", "inspector", "canvas generator", "unfurl simulation", "legacy JS", "binary search compression loop", "Canvas API", "SMR CLIENT ENGINE v2.4", "local sandbox", "6-pillar deployment audit with live HTTP probing, blocker grading", "payload", "RFC 3986", "sanitized", "dossier", "telemetry"-style copy, and an internal QA note leaked into PDF Tools copy: "Clean singular/plural page counts". Fix: rewrite all user-facing copy in plain language; delete the leaked QA note; keep technical terms only where explained in plain words.

**A17. British/American spelling mixed.**
Where: "analyse/optimise/optimised" in badges/copy vs "Analyzer/optimize" in tool names and other copy on the same pages. Fix: one spelling convention site-wide (match the tool names: American "Analyzer/optimize", or rename consistently — but be consistent everywhere).

**A18. Related-tools cards truncate descriptions mid-word.**
Where: every tool page, e.g. "Resize by pixels, cm, mm, inch or percentage with aspect-ratio locking and 300 DPI pri…", "image alt…", "16x16, 32x32, Apple…", "instant cop…". Fix: card descriptions must be complete short sentences that fit, or truncate cleanly at a word boundary with the full text available; no mid-word cuts.

**A19. Clipped tab/category rows with no scroll hint.**
Where: /tools category row clipped at "Development & Q…"; Analyzer result tabs cut off at "Se…" (Security/Pages off-screen); GEO tabs clipped to "…ulator"; Launch category row clipped at "Legal &…" (that category is unreachable without hidden horizontal scroll). Also directory category counts do not match the tools listed (e.g. "Image & Design (4)" while compressor, resizer, converter, SVG, favicon, OG, contrast are image/design tools). Fix: tab/category rows must either fit, wrap, or scroll with a visible affordance (arrows/fade/scrollbar); every tab/category must be reachable; category counts must be computed from actual tools in each category and match the listing.

**A20. Tools miscategorized in the directory.**
Observed: ROI Calculator under UI & Planning; QR/WhatsApp/Invoice generators under Branding & Media; Password Generator + Word Counter under Text & Security; JSON/UTM/Favicon under Development & QA. Fix: put each tool in the category a visitor would expect, consistently with its breadcrumb category (A3), and make counts match (A19).

**A21. Command palette (⌘K) ignores active category filter and is clipped.**
Where: /tools — opened while the SEO filter was active, it still listed all tools; its bottom row is clipped by its own footer bar. Fix: palette must respect the active filter (or clearly state it searches all tools), and no row may be clipped.

**A22. Workspace controls lack accessible names/roles.**
Where: several tool pages — dropzones, PDF tabs, SVG textarea/buttons initially have no accessible name/role; dropzones are plain text "Click to browse" with no button semantics. Fix: every interactive control must be keyboard-focusable with a proper role and accessible name; dropzones must be operable by keyboard.

**A23. Spacing/run-together text bugs (site-wide pattern).**
Observed instances: homepage H1 "live demo in 48 hoursbefore you commit" (missing space); hero CTA "48--Hour" (extra-long dash); Speed Checker "onmobile", "81Google", tab labels "Mobile(89)"/"Desktop(95)"; WhatsApp "72chars"; Invoice "within15 days", "Tax / GST(after discount)", heading "CommercialInvoice"; Password "~413bits", "64characters", "1password"; GEO CTA "WantAcme Web Co cited…"; Selected Work category boxes breaking words "Appointmen t", "Conversio n". Fix: correct every instance, then audit all rendered text for missing spaces around numbers/variables and mid-word breaks; numbers and units must always have correct spacing.

**A24. Prefilled fake/demo data presented as the visitor's own.**
Where: multiple tools open prefilled (details per tool in Sections C–E): QR fake Wi-Fi/vCard/phone/email, Invoice fake seller/client/GSTIN/bank, ROI prefilled result, Business Name prefilled "fitness, health, gym", Analyzer saved snapshot, Launch pre-passed checks, GEO hidden query, Contrast demo pair with wrong placeholders, Contact pre-selected build type/budget. Fix (global rule): tools must open blank, or with a clearly labelled "Example — replace with your details" state that can never be mistaken for, or downloaded/sent as, the visitor's real data. No fake personal/business/financial data may be downloadable unchanged.

**A25. Stale/invalid output stays copyable/downloadable.**
Where: QR (empty URL keeps old QR), WhatsApp (empty phone: Copy HTML with href="" and Download PNG enabled), Password (all character sets off: stale password still copyable as "Very Strong"), JSON (invalid input: Copy Formatted/Download enabled), OG (empty required fields: Copy HTML Tags/DOWNLOAD PNG enabled), Word Counter (empty: Copy/Clear enabled), Favicon (HTML snippet + Copy live before upload). Fix (global rule): when input is empty/invalid, output must clear or be clearly marked invalid, and Copy/Download/Open actions for that output must be disabled with a plain-language reason. Never let a visitor copy/download a stale or empty result believing it is current.

---

## Section B — Homepage and main pages

**B1. Hero text defects.**
Where: homepage hero. H1 text "live demo in 48 hoursbefore you commit" (missing space, A23); CTA renders "48--Hour"; very large empty area below the stats; stat labels ("Live demo", "Transparent start") and "Explore Live Builds" are low-contrast light grey. Fix: correct spacing/dash, tighten the empty area, raise label contrast to clearly readable. Do not change the approved hero design (deep-blue, huge SAMAXON, request/demo button, full-screen glide on slight scroll) beyond these fixes.

**B2. Excessive repetition of the same claims.**
Where: homepage — stats "48 Hours / ₹15,000 / 100% Yours" repeat the 48h/₹15k/100% claims already in the H1, both CTAs, marquee, How It Works, pricing and footer (20+ times per page). Fix: reduce repetition; each section should add new information instead of restating 48-hour/100% ownership. Keep the core offer clear once per section at most.

**B3. Marquee items are not links (and count is wrong).**
Where: homepage marquee repeats "29 Free Browser Tools" (A1) and items are not clickable. Fix: correct dynamic count; make marquee items link to the relevant page/tool, or clearly present them as non-interactive text.

**B4. Services grid pricing contradiction.**
Where: homepage services + /services — "Web & Mobile Apps — From ₹80,000 (custom web systems from ₹35,000)" gives two different starting prices in one line. Fix: one clear, correct starting price per service, consistent with /pricing tiers everywhere.

**B5. Service category labels wrong.**
Where: homepage + /services cards — label "BUILD" on SEO, Google Business Profile Setup, Google Business Profile Audit, Website Audit and Graphic Designing cards (only the AI card says "AUTOMATE"). Fix: correct category label per service (e.g. SEO/Audit/Design), consistent across homepage, /services and footer.

**B6. "Graphic Designing" is ungrammatical.**
Where: homepage services, footer, /services. Fix: "Graphic Design" everywhere (search whole codebase).

**B7. Service card CTAs and layout inconsistent.**
Where: homepage services — CTA labels vary ("Request Demo (From ₹15,000)", "Get This Service (Custom quote)" ×5, "Ask for Quote", "Run Free Tool / Custom Fix Quote"); "What's included" stacks above the CTA on some cards and sits inline on others; card heights/CTAs misaligned; some service labels truncate/overlap the price. Fix: one consistent CTA pattern and card layout; equal alignment; no truncation/overlap at any width.

**B8. Selected Work preview images are broken.**
Where: homepage Selected Work — all 3 cards show dark navy blank boxes with alt text visible ("…website showcase"); same in the Inspect Architecture dialog (huge blank image area) and on /projects (1–2 unavailable images per view). Fix: every preview image must actually load and display on homepage, dialog and /projects; add a graceful fallback so a missing image never shows a blank box with raw alt text.

**B9. Selected Work copy/logic dishonest and broken.**
Where: homepage — intro claims projects are "transparently labeled as either a verified client deployment or an interactive showcase" but no card is labelled verified client; all are "Concept Build"/"Live Demo" yet show "Status: Live", "View Project" and fake domains truncated with ellipsis ("eventvenuebanquetb.demo", "meridianorthoclinic.d…"); one description truncates mid-sentence ("Streamlined appointment booking and 100% code"); "Custom UI" tag duplicated on every card. Fix: label concept/demo work honestly as concept/demo (never imply verified client work or live client sites that don't exist), remove fake domains or label them as demo addresses without truncation, complete descriptions, remove duplicated tags.

**B10. Selected Work / projects content rotates between loads; "All" doesn't show all.**
Observed: first load showed Event Venue/Meridian Ortho/…; after Back it showed Kasauli Crest/Atelier Verma/Meridian Dental; reload changed again. On /projects, "All" showed 3 cards while the Web Apps filter revealed PulseFlow SaaS not present in "All". Fix: portfolio listing must be stable and complete — "All" must contain every project shown under any filter; no random rotation that hides projects.

**B11. Homepage Diagnostic Suite shows false "Checked" status.**
Where: homepage — all four checks pre-labelled "Checked" (Technical SEO, Speed & CWV, AEO/GEO, Security Headers) before any scan is run; jargon labels "TTFB, LCP, CLS & Frame Jank", "Meta, OG & JSON-LD Schema", "HSTS, CSP & Leaks", "AEO/GEO"; "12-Tab Deep Scanner / Open 12-Tab Analyzer" claim (tab count unverified). Fix: no check may show "Checked"/passed before a scan actually runs; labels in plain language; the "12-Tab" claim must match the analyzer's real tab count or be removed.

**B12. Homepage diagnostic input has no validation.**
Observed: clicking "Run Free Scan" with empty input silently navigates to /tools/analyzer with no error; entering "not a domain!!" forwards garbage to /tools/analyzer?url=https%3A%2F%2Fnot%20a%20domain!!. Fix: validate inline on the homepage — empty/invalid input shows a plain-language error on the homepage and does not navigate; only a valid domain proceeds.

**B13. Pricing section defects (homepage + /pricing).**
Observed: Growth card has TWO badges "Most Requested" AND "Most Popular"; Custom card duplicates its delivery line ("48h Demo · 3–6 Weeks Launch" under price AND as "Typical delivery:") and lacks the "Typical range" line the other tiers have; Starter "Typical delivery: 48h Demo · 1 Week Launch" vs services card "7–10 days to launch" for the same product; delivery formats inconsistent ("48h Demo · 1 Week", "2–3 Weeks", "3–6 Weeks"); unexplained jargon (AEO, GEO, PWA, JSON-LD, Supabase, Core Web Vitals); unsubstantiated claims "Sub-second mobile load & Lighthouse 95+", "Installable Standalone PWA", "Supabase Database Ownership"; on /pricing the Custom tier CTA wrongly says "Request Growth Demo" (copy-paste error); first FAQ expanded by default on /pricing unlike homepage. Fix: one badge per card; no duplicated delivery lines; every tier shows the same fields; delivery times consistent with services cards; plain-language explanations; claims only if true for every client or clearly conditional; Custom CTA must say Custom; consistent FAQ default state.

**B14. Homepage FAQ raw developer path + broken anchor.**
Observed: an FAQ answer contains the raw path "our Website Analyzer (/tools/analyzer)"; visiting /#faq does not scroll to the FAQ (page stays at top). Fix: link the tool name properly, no raw paths in copy; /#faq (and other section anchors) must scroll to the correct section, clearing the header (A6).

**B15. Final CTA heading breaks awkwardly.**
Where: homepage — "Let's build your 48– / hour live preview." Fix: heading must break at a natural point ("48-hour" never split across lines) at all widths.

**B16. /services duplicated delivery lines and redundant CTAs.**
Observed: every one of the 11 cards duplicates its delivery line (under price AND repeated at card bottom, e.g. "48h live demo · 7–10 days to launch" twice); Website Audit card has two redundant CTAs "Run Free Tool / Custom Fix Quote" + "Run Free Analyzer" pointing to the same tool. Fix: delivery line once per card; one CTA per action. (Labels/grammar: B5/B6. Anchor chips at top exist — verify every chip scrolls to its section.)

**B17. /projects filter badges and concept claims.**
Observed: broken preview images (B8); filter view badges show raw lowercase category "apps" instead of "Concept Build/Live Demo" used in All view; claims on concept builds presented as facts ("WCAG AA Pass", "Doctors 6 Active", "lose up to 20% in OTA commissions"). Fix: consistent human-readable badges in all views; concept-build numbers/claims must be labelled as illustrative/example or removed.

**B18. /partner calculator defaults and form defects.**
Observed (math itself is correct — keep it): preset "Business Site ₹35,000" while slider minimum is ₹15,000 and Starter tier is ₹15,000; default project value ₹75,000 inflates the headline payout; "How Will You Refer?" is a free-text box prefilled "My Net…" (truncated) that looks like a dropdown but is editable text with no options; empty-submit error appears only at the button with no field highlighting; commission terms (15% standard / 20% AI, paid on cleared invoice) stated but no eligibility/terms link from the form. Fix: defaults must be realistic and consistent with pricing tiers, not inflated; the refer field must be either a real dropdown with options or a clearly labelled text field with no truncated prefill; validation must highlight the exact fields; link the partner terms.

**B19. /careers filters, count bug and form defects.**
Observed: only 1 open role (Growth & Outreach Associate) but 5 category filters (Engineering/Design/Marketing/Operations/Internships), 4 leading to empty states; after clicking Engineering the hero button changes to "View Open Positions (0)" — count reflects the filter, not total openings; "Role Applying For" is free text instead of a dropdown of open roles; empty submit shows duplicate errors (toast + inline + red button). Fix: show only filters that have roles (or counts on filters), hero button always shows total openings, role field is a dropdown of actual open roles, one clear error presentation with field highlighting.

**B20. /about unverifiable claims and inconsistent framing.**
Observed: claims like "tested on every screen" and "rank from day one"-style SEO promises; founder-only framing vs Careers "Engineering & Design Studio" hiring and "our team" language elsewhere. Fix: remove/qualify unverifiable promises (no ranking guarantees); make team-size/framing consistent across About, Careers, listings and footer.

**B21. /guides prices contradict site pricing.**
Observed: cost-guide ranges contradict the ₹15k/₹35k/₹80k tiers and contact budget chips; "Buyer's Intelligence" jargon in the title. Fix: guide figures must match current pricing everywhere; plain-language titles. (Verify every guide tab, not only Cost/Contract.)

**B22. /contact budget gaps and pre-selected defaults.**
Observed: budget chips ₹15–30k, ₹35–75k, ₹80k+ — budgets of ₹30–35k and ₹75–80k have no option; chips don't match pricing tiers exactly; build type + budget are pre-selected by default so a visitor may submit the wrong selection unnoticed. Fix: continuous budget ranges with no gaps, aligned to pricing tiers; nothing pre-selected (or pre-selection clearly highlighted and changeable), so submissions reflect the visitor's actual choice.

**B23. /control shows unlabelled fake leads; timeline contradicts pricing.**
Observed: Lead Inbox shows named fake leads with amounts, not labelled sample/demo anywhere — looks like real client data; timeline "Day 7–10 launch" contradicts pricing delivery (Growth 2–3 weeks, Custom 3–6 weeks). Fix: label all sample data clearly as "Sample/Demo data" on every tab, or remove it; timeline must match pricing delivery times.

**B24. Privacy Policy and Terms are too thin and contradict tool claims.**
Observed: /privacy has only 4 short sections, no effective date, no mention of AI/Gemini processing, analytics, local-storage snapshots, or WhatsApp data — contradicting the tools' privacy claims; /terms similarly thin, no date. Fix: complete, accurate Privacy Policy and Terms with effective dates, covering: URL-fetch tools, AI/Gemini-powered tools, analytics, browser local storage (snapshots/progress), contact/WhatsApp data, and data retention/deletion — matching the corrected per-tool privacy wording (A14). Verify /refund-policy in full for the same standard.

**B25. Chat (Ask Desk) overlap.**
Observed: chat opens and the "What are your prices?" chip answers correctly (₹15k/35k/80k — keep), but the button/panel overlaps dialogs (A9). Fix overlap; verify all chips and free-text answers for correct, current pricing/services.

---

## Section C — SEO / audit tools

**C1. Website Analyzer opens with a pre-existing saved snapshot.**
Where: /tools/analyzer — "Saved snapshots (1) — samaxon.site — 93" before the visitor runs anything, with "Clear snapshots"/"Compare" for data they never created; contradicts "nothing is stored" badge (A14). Fix: first visit must open clean with no snapshot; snapshots may exist only if the visitor created them, with honest storage wording and working clear/delete.

**C2. Analyzer overview arithmetic hides a category.**
Observed: "0 Critical / 5 Warnings / 14 Passed" = 19, but the button says "Inspect 5 Findings (20 Checks)" and Findings tab says "All (20) … Info (1)". Fix: overview must account for all checks including Info, and all counts must reconcile everywhere.

**C3. Analyzer grammar/pluralisation errors.**
Observed: "1 visual assets", "1 providers", "1 alt gaps", "1 3rd-party". Fix: correct singular/plural for every count-based label site-wide.

**C4. Analyzer vague/unverifiable findings.**
Observed: "Legacy JS / older JavaScript patterns detected" with no file/pattern named; "Missing semantic landmarks" although the scanned site's pages expose nav/main/footer landmarks in the DOM. Fix: every finding must name the actual evidence (file, element, value) or not be reported; landmark detection must be correct.

**C5. Cross-tool metric conflicts for the same homepage.**
Observed: Analyzer "TTFB 112ms", "36 links", "6 assets"; Speed Checker "TTFB 31ms", page size 1.15–1.58 MB; SEO Audit "8 internal / 0 external links", "49 total words" — no methodology note explains the differences. Fix: tools measuring the same thing must agree, or each must plainly state what it measured (e.g. server HTML vs rendered page, mobile vs desktop) so differences are explained, not contradictory.

**C6. Analyzer findings search empty state.**
Observed: searching "zzzznope" correctly shows no matches, but the search/filter bar scrolls off, the tab bar remains clipped (A19), and there is no "clear search" control in the empty state. Fix: keep search/filter reachable, add clear-search in the empty state.

**C7. Long runs with no progress indication.**
Where: Analyzer valid run took >30s with only a generic analysing state; Speed Checker run took >45s similarly. Fix: show honest progress (stage/elapsed time) during long runs; never leave a frozen-looking spinner. Do not fake a percentage.

**C8. SEO Audit empty-input error overlaps sample chips.**
Where: /tools/website-seo-audit — empty input shows the native browser "Please fill out this field" tooltip overlapping/clipping the sample chips (samaxon.site/stripe.com), instead of an inline error like the Analyzer's. Fix: consistent inline plain-language validation on every tool (no native tooltips overlapping content).

**C9. SEO Audit claims "live Google Search result previews" for a simulator.**
Observed: "Why use" bullet says "live Google Search result previews" while the tool itself labels it "SERP Preview simulator". Fix: call it a preview/simulation honestly; remove "live Google" wording.

**C10. SEO Audit internal-QA self-praise as a user benefit.**
Observed copy: "Consistent title/description length guidance that matches its warning logic" — developer/QA jargon, meaningless to visitors. Fix: replace with a plain visitor benefit or delete. (Also remove the directory/related card claim "35-Point SEO Crawler" — the tool does not run 35 checks; state the real number of checks or none.)

**C11. SEO Audit word count / score not credible.**
Observed for samaxon.site: "49 total words", "Read time 1m", keyword density computed from 49 words, score 98/100 resting on that — the homepage contains far more text; extraction appears to count only title/meta/hero fragments. Fix: extract and count the page's actual visible text correctly; keyword density/read time/score must be based on real content. If extraction is limited, disclose the limitation plainly and do not present a near-perfect score from fragments.

**C12. SEO Audit heading tree implausible, method undisclosed.**
Observed: "H1 (1) H2 (1) H3 (0)…" for the rendered homepage, which has many H2/H3s — server-HTML-only extraction is not disclosed. Fix: either analyse the rendered page or plainly state "based on the page's HTML as served, before scripts run" wherever results may differ from what visitors see.

**C13. Meta/title thresholds inconsistent across tools.**
Observed: 116-character meta description flagged Warning "a little short" in SEO Audit, while OG tool calls 116/160 fine, and Launch Readiness passes a 14-char title. Fix: one consistent, stated threshold set across SEO Audit, OG Designer and Launch Readiness, with the same pass/warn logic and messages.

**C14. SEO Audit crawlability shows raw values without evidence.**
Observed: "HTTP compression: br", "Hreflang: Present" with no values/languages listed; "Sitemap: Present / Robots: Present" with no URL/status evidence. Fix: show plain-language results with evidence (sitemap URL found, robots status, languages found) or mark as not checked.

**C15. Analyzer and SEO Audit directly contradict each other on schema.**
Observed same session, same URL: SEO Audit "Structured data: Organization, WebSite, WebPage…" detected vs Analyzer "Organization schema missing". Fix: both tools must detect structured data correctly and agree; add a regression check with samaxon.site.

**C16. Sample chips imply auditing third-party sites without note.**
Where: SEO Audit chips samaxon.site/stripe.com/example.com with no "Try sample" labelling and no note about permission/rate limits. Fix: label chips as samples; only offer sites appropriate to test.

**C17. CRITICAL — GEO tool fakes success on empty input.**
Where: /tools/seo-geo-aeo-research — clicking Fetch URL with an empty field auto-filled "https://", then claimed "Analyzed https:// using our local profile." Scores jumped 0→Combined 37 (SEO 45/GEO 35/AEO 32) with "0 words in inspector". Fix: empty input must show a plain-language error and produce no scores/findings. Never analyse nothing and report a score.

**C18. CRITICAL — GEO tool fakes success on invalid input.**
Observed: "!!! not a url" was rewritten to "https://!!! not a url" and again "Analyzed … using our local profile" with non-zero scores — no error state at all. Fix: invalid URL must be rejected with a clear error, like Analyzer/Launch/OG already do. No scores for invalid input.

**C19. GEO tool has a hidden default query.**
Observed: Target query field is empty, yet findings repeatedly judge "custom web development" ("1 of 2 query terms" — that phrase has 3 words) and CTA copy assumes it; the visitor never entered it. Fix: no hidden defaults — if no query is entered, either require one or clearly state the assumed query and let the visitor change it; term counting must be correct.

**C20. GEO tool shows scores/findings before any input.**
Observed: page loads showing 0/100 rings plus a full findings list ("No direct-answer snippet…", "0 question headings") as if an audit had run. Fix: clean empty state explaining what to enter; findings/scores only after a real analysis.

**C21. GEO thresholds contradict themselves on one page.**
Observed: direct-answer snippet length given as "45 words" vs "35–60" vs "40–60" vs "40-word"; content length "at least 180 words" vs "250–600 words per section". Fix: one consistent threshold per rule, stated once and used in scoring and copy.

**C22. GEO inspector is synthetic, not page content.**
Observed: 98 "words in inspector" vs SEO Audit's 49 total words for the same page; inspector text includes labels ("title:", "meta description:", "schema types:") counted as content; brand recased "Samaxon" (not SamaXon); canonical URL listed under "Numbers & claims". Fix: inspector must show the page's real extracted content with labels excluded from word counts, correct brand casing, and correct categorisation.

**C23. GEO entity extraction produces garbage.**
Observed: "Entities: Solutions, Demo Web, Delhi-NCR, India…" — sentence fragments presented as entities; same garbage copied into the llms.txt output. Fix: extract real entities correctly or remove the entities feature and its claims; never output fragments as entities.

**C24. llms.txt generator is polluted with SamaXon content.**
Observed: generated file embeds the raw inspector dump and prefilled SamaXon Q&As regardless of brand/URL — after loading Weak Sample (brand "Acme Web Co") the Q&As still say SamaXon. Downloading it would publish wrong-brand content. Fix: llms.txt must contain only the analysed site's own correct information; Q&As must be generated from that site's data or left as clearly marked placeholders for the visitor to fill; no inspector dump, no SamaXon content in another brand's file.

**C25. GEO schema copy implies guaranteed rich snippets.**
Observed: schema tab copy implies FAQ schema will "secure rich snippets" / guarantee-style claims. Fix: state honestly that schema helps search engines understand content and rich results are never guaranteed.

**C26. GEO "Add Q&A" with empty fields does nothing.**
Observed: no error, no focus move, no message — button appears broken. Fix: validate with a plain-language message and focus the missing field.

**C27. GEO Weak Sample messaging wrong; sample silently overwrites.**
Observed: loading "Weak copy" shows "Loaded benchmark preset" (same as presumably the strong preset) and score 53/100 with no label that it is intentionally weak; sample silently overwrites fetched content with no undo. Fix: label samples accurately (weak/strong), warn before overwriting visitor content, allow undo/restore.

**C28. GEO paste mode limits unlabelled.**
Observed: "Paste content" textarea has no word/character limit stated, no sample, and scores update with no "Analyze" confirmation — unclear when analysis is final. Fix: state limits, show word count, and make clear when analysis runs/is final.

**C29. Launch Readiness opens pre-passed as if visitor progress.**
Where: /tools/website-launch-readiness — opens at "15% completed, 7 Passed" with samaxon.site evidence before any fetch; a first-time visitor would think checks already passed for their site. Fix: open at 0 with nothing passed; checks pass only from the visitor's own fetched site or their own manual marking. If a demo state is shown, label it unmistakably as a demo that is not their progress. Rewrite all copy in plain language (remove "exhaustive", "Automated Diagnostic Ingestion", "Probes", "Copy Dossier", "remediation" and similar jargon).

**C30. Launch Readiness checklist rows overflow their cards.**
Observed: every checklist row's status/progress bar stretches beyond the right edge of its card; item text squeezed into a narrow left column with large empty space — visible on all 47 items. Fix: rows must fit inside their cards at all widths with balanced layout.

**C31. Launch Readiness stale error and stale evidence.**
Observed: after an invalid-fetch error, clearing the field disables Fetch but the red error remains; the previous site's evidence stays attached to checks while a different/invalid URL is in the box (misattribution risk). Fix: changing/clearing the URL must clear stale errors and stale evidence, or clearly mark evidence with the site it belongs to.

**C32. Launch Readiness evidence mapping wrong/vacuous.**
Observed for example.com: "Title 14 chars" marked Passed despite 40–60 guidance elsewhere (C13); "Alt text: 0 images" Passed vacuously; missing meta description/canonical only "Review", missing H1 the sole Fail — severity logic unexplained; only 7 of 47 checks get evidence, other SEO checks show no evidence and no "not checked" state. Fix: correct, explained severity logic; vacuous passes (nothing to check) must be marked "Not applicable", not Passed; every check must show evidence or an explicit "Not checked automatically — check manually" state.

**C33. Launch Readiness progress maths opaque.**
Observed: 7/47 = 15% shown, but how Fail/Review/N/A affect "completed" is never stated; marking N/A presumably inflates completion. Fix: state the formula in plain language on the page and apply it consistently; N/A handling must be explicit.

**C34. Launch Readiness export/share vs privacy contradiction.**
Observed: "Export report / share progress" alongside "nothing is stored" badge and "private storage" copy. Fix: honest wording per A14 — state what is stored, where, and what export/share actually sends.

**C35. Speed Checker — remove ALL Google/PageSpeed naming (owner instruction).**
Where: /tools/website-speed-checker. The tool now returns real measured data, but the owner's name for it is SamaXon's own tool. Remove every user-facing mention of "Google" and "PageSpeed" from: the "Powered by Google PageSpeed Insights" badge; description ("directly from Google PageSpeed Insights"); privacy note ("We send the web address to Google PageSpeed Insights…"); FAQ question "Is this score the same as Google PageSpeed Insights?"; loading states ("Running live Google PageSpeed tests", "Fetching mobile and desktop results from Google PageSpeed Insights…"); error heading/body (C36); results chip "Google PageSpeed Insights Data"; real-user section wording about Google's data/test browser; lab section "Measured directly by Google PageSpeed Insights during this test run"; opportunities line "79 Google PageSpeed checks passed on mobile"; CTA "Need help improving these Google PageSpeed scores?". Replace with honest SamaXon-branded wording (e.g. "Measured live by SamaXon's speed test") without naming the underlying provider, and without claiming SamaXon built the measurement engine. The real data must keep working exactly as now. Note: footer service names "Google Business Profile Setup/Audit" are legitimate service names and stay.

**C36. Speed Checker wrong-domain error must be plain.**
Observed for a non-existent domain: heading "Could not get Google PageSpeed results", body "Google PageSpeed Insights could not open this website address. Please check that the page is live and public." Fix: plain SamaXon-branded error, e.g. heading "We couldn't open that website", body "That domain/address looks wrong, or the site is not reachable. Please check the address and try again." No provider name, no developer wording.

**C37. Speed Checker copy still describes an estimator.**
Observed: FAQ answer still says the score is only an estimate from TTFB/HTML payload/page structure, not measured data; "What is…"/How-to describe an estimator ("estimates…without a full lab test") while results are real lab-style data (Mobile 89 / Desktop 95 in audit). Directory card says "simulated Core Web Vitals (LCP, CLS, INP)" with tag "Core Web Vitals Simulation". Fix: all copy (page, FAQ, directory card, related cards) must honestly describe a real live measurement; remove "simulated/simulation/estimate" wording; FAQ must not claim estimate-only.

**C38. Speed Checker spacing and unlabelled values.**
Observed: "onmobile", "81Google", "Mobile(89)"/"Desktop(95)" (A23); header page-size chip changes 1.15 MB (Mobile) → 1.58 MB (Desktop) with no device label; TTFB conflicts with Analyzer (C5). Fix: correct spacing; label every value with device (Mobile/Desktop); reconcile or explain metric differences.

**C39. Speed Checker opportunities count unexplained.**
Observed: "79 passed" (Mobile) / "81" (Desktop) but only 2 opportunities listed, no way to expand the passed audits. Fix: either list/expand all passed checks or state plainly how many were checked and show the ones needing work; counts must be understandable.

**C40. Speed Checker "Fix this" lands on a contradictory page.**
Observed: /audit-fix-request shows "Audit Score 95/100, 0 Critical, 0 Warnings" while simultaneously listing selected Critical/Warning issues to fix; score silently uses Desktop 95, not Mobile 89. Fix: the fix-request page must show the same score/issues the visitor just saw, labelled with device; no "0 Critical" alongside critical issues.

**C41. Speed Checker has no device choice before running.**
Observed: despite "mobile and desktop scores" claim, the toggle only appears after a >45s run, with no progress/ETA during the run (C7). Fix: let the visitor choose Mobile/Desktop/Both before running (or clearly state both are tested), with honest progress during the run.

**C42. Speed Checker metric status is colour-only.**
Observed: LCP 3.7s shown with colour only, no Good/Needs-improvement/Poor label. Fix: every metric gets a plain-language status word, not colour alone.

**C43. OG Designer claims WhatsApp preview but has no WhatsApp tab.**
Where: /tools/open-graph-preview-designer — copy says it "shows how your webpage appears when shared on WhatsApp, LinkedIn, Facebook…" and an FAQ discusses WhatsApp, but preview tabs are only Twitter/X, Facebook/Meta, LinkedIn, Discord, Google Search. Fix: add a real WhatsApp preview tab or remove WhatsApp from all claims/FAQ.

**C44. OG Designer claims desktop/mobile previews but has no toggle.**
Observed: "Desktop and mobile social previews" claimed, no toggle exists in the preview panel. Fix: add a working desktop/mobile toggle or remove the claim.

**C45. OG Designer required fields not enforced.**
Observed: Title/Description/Canonical marked *, yet on load all are empty and "Copy HTML Tags" + "DOWNLOAD PNG" are enabled, generating empty tags/banner with no warning (A25). Fix: disable copy/download until required fields are valid, with plain-language guidance.

**C46. OG Designer invalid image URL fails silently; banner ignores card image.**
Observed: image "not-a-url" → blank grey preview, no error/placeholder text; generated banner always canvas-generated and ignores the Card Image URL, so visitors think their image is in the banner when it is not. Fix: validate image URL with a clear error; banner must use the visitor's image if provided, or clearly state the banner is generated from text only.

**C47. OG Designer has no design controls despite "Designer" name.**
Observed: banner render has no colour/font/layout/logo controls; How-to step 3 "Tune title and image framing" — no framing/crop controls exist. Fix: add basic real controls (colours, layout, framing) or rename/rewrite copy to match what it actually does.

**C48. OG Designer loaded values and counters defective.**
Observed: loading samaxon.site sets Site Name to "samaxon.site" (domain) instead of SamaXon; title counter "57/60" and description "116/160" give no pass/warn colour or message; overlong title (116 chars) shows "116/60" in the same style as valid, Twitter preview heading still exposes full title, banner text risks overflow, no "too long" warning anywhere. Fix: site name from actual og:site_name/title; counters must show clear pass/warn/too-long states with plain messages; previews/banner must handle long text without overflow.

**C49. OG Designer dropdown overlap and stale success message.**
Observed: Twitter Card Type listbox overlays and clips the "Use a direct URL or generate with our c…" help text beneath it; empty Load button disabled with no hint why; stale "Loaded tags from https://samaxon.site/" success message persists after fields are edited/invalidated. Fix: dropdowns must not clip help text; disabled buttons explain why; success messages clear when data changes.

---

## Section D — Image / PDF tools

**D1. Photo Compressor contradictory limits and format lists.**
Where: /tools/compressor — "Unlimited batch" + "Max 25MB per batch" (unlimited contradicted; unclear if 25MB is per file or total); dropzone "JPG, PNG, WebP, AVIF" but "What is" and How-to say only "JPG, PNG, or WebP"; capitalisation "Batch Zip" vs "download as a ZIP". Fix: one true limit stated clearly (per file and per batch), one format list used everywhere, consistent capitalisation.

**D2. Photo Compressor false quality absolutes.**
Observed: "without blur or quality loss", "without visible quality loss" for exact-target-KB (e.g. under 50KB) compression; "Up to 95% smaller" unqualified; "Exact Target Size (KB)" vs "compress under 50KB" (exact vs maximum contradiction); directory card "Lossless photo compressor" that compresses "to target KB" (target-size compression is lossy). Fix: honest wording — target-size compression reduces quality to reach the size; state whether target is exact or maximum and behave accordingly; qualify or remove "95%"; remove "lossless" for lossy compression.

**D3. Photo Resizer missing formats and unverified claims.**
Where: /tools/resizer — dropzone states no accepted formats, only "Max 25MB per batch"; How-to says "JPG, PNG, or WebP" (no AVIF, unlike Compressor); "300 DPI" badge shown before any upload; "300 DPI print fidelity" / "Spec Accurate" / "official passport, visa…" claims with no source, date, background/head-size requirements — resizing alone cannot make a photo spec-compliant; DPI metadata claim unverified; "bicubic resampling" claimed for a browser-canvas tool (unverified); copy nits "3.5x4.5cm" spacing, "Visas" capitalised mid-sentence, "govt" abbreviation in a formal claim. Fix: state accepted formats on the dropzone, consistent with other image tools; remove pre-upload DPI badge; passport/visa claims must state exact requirements covered and what resizing alone does not guarantee, with source/date, or be removed; only claim resampling/DPI behaviour that is actually implemented and verifiable in the output file; fix copy nits.

**D4. Image Converter three different format lists; lossless claim misleading.**
Where: /tools/converter — title "(PNG, JPG, WebP, ICO)", workspace "JPG, PNG, WebP, BMP, ICO & SVG", "What is" adds AVIF and omits BMP; "lossless PNG" alongside JPG/WebP quality conversion without explaining JPG is lossy; "convert … without quality loss"-style claim misleading for JPG output. Fix: one accurate format list (input and output separately if they differ) used everywhere; explain plainly which conversions lose quality.

**D5. SVG Optimizer previews blank for valid SVG.**
Where: /tools/svg-optimizer — valid SVG input (viewBox, comment, metadata, red rect) produced "Visual Fidelity" Before/After previews that were BOTH BLANK (no red rect). Fix: previews must render the actual before/after SVG; if rendering fails, show a plain error, never blank previews presented as fidelity proof.

**D6. SVG Optimizer "BYTES SAVED -57 B" sign bug.**
Observed: 201B→144B is 57 bytes saved, shown as "-57" (28.4% correct). Fix: show "57 B saved" with correct sign; audit all similar stat calculations.

**D7. SVG Optimizer prune option doesn't prune.**
Observed: "Prune Empty & Unstyled Groups (<g>)" checked, but the unstyled <g> wrapping the rect was retained in output. Fix: the option must actually remove empty/unstyled groups as labelled, or be removed/renamed to match behaviour.

**D8. SVG Optimizer no validation on invalid input; script reproduced.**
Observed: input "not svg <script>alert(1)</script>" produced no validation error; Copy SVG and Download .svg stayed enabled and output reproduced the raw <script> verbatim; stats showed "0 B / Already compact"; error text contained jargon "errors:error on line 1", "foundBelow", "This page contains the following errors… rendering of the page up to the first error". Fix: invalid/non-SVG input must show a plain-language error, disable copy/download (A25), and never pass through script content as "optimized" output.

**D9. SVG Optimizer "lossless" claim vs coordinate rounding.**
Observed: "Lossless vector minification" and "identical visual fidelity" claimed while "Coordinate Precision (2)" rounds coordinates (100.123456→100.12) — that is lossy. Fix: honest wording — precision rounding can slightly change shapes; offer a true lossless mode (no rounding) if "lossless" is claimed.

**D10. Favicon Generator snippet live before upload; manifest mismatch.**
Where: /tools/favicon-generator — HTML snippet + "Copy HTML" are live before any upload, implying a package exists; intro says "manifest.json", snippet links "site.webmanifest"; snippet omits 192/512 icons and theme-color despite "complete multi-platform package" claim. Fix: snippet/copy enabled only after a package is generated (A25); one correct manifest filename used in copy, snippet and actual ZIP; snippet must include everything the "complete package" claim promises, or the claim must shrink to match.

**D11. Favicon Generator no input validation.**
Observed: Theme Color "notacolor" accepted and upper-cased to "NOTACOLOR" with no error; Base Path "assets icons" produced href="assets iconsfavicon.ico" (missing slash, unencoded space, broken URL); App Name "Test <App> & Co" truncated in browser-tab preview as "Test <App> & …" despite available space, no escaping guidance. Fix: validate colour (real hex), normalise base path (slashes/encoding) or error plainly, escape app name correctly in snippet/manifest, preview must show the name accurately.

**D12. Color Contrast invalid hex silently keeps old PASS.**
Where: /tools/color-contrast-checker — invalid foreground "#GGGGGG" silently kept the previous 21:1 PASS result with no error message. (Math itself is correct: black/white = 21:1, AA/AAA thresholds correct — keep.) Fix: invalid colour input must show a plain error and clear/mark the result invalid; never show a stale PASS.

**D13. Color Contrast placeholders and suggested colours misleading.**
Observed: both hex fields' placeholder/accessible name is "#6355E8", matching neither prefilled value; "SUGGESTED MATCHING COLORS" for black/white included failing ratios 2.1:1 and 1.3:1 with "Use" buttons and no fail warning; "Enhanced Contrast (Passes all WCAG AAA)" shown generically while the UI-elements criterion is AA-only in WCAG, presented in the same PASS grid without distinction. Fix: placeholders must match/explain actual values; suggestions must show pass/fail clearly and never present failing colours as matching without warning; label AA vs AAA criteria accurately per element type.

**D14. PDF Tools duplicate FAQ and inconsistent limits.**
Where: /tools/pdf-tools — 2 FAQ questions inside workspace plus a second FAQ section below with near-duplicate privacy question; Organize "up to 50MB", Merge tab states no size limit, directory/hero "No daily limits"; "Preserves original color space" unverified; How-to step 3 describes a page-range input not visible until after upload, split range syntax not explained pre-upload. Fix: one FAQ section, no duplicates; one consistent, true size/daily limit stated everywhere; remove or prove colour-space claim; explain split/page-range syntax before upload.

**D15. PDF Reducer & Signer misleading "digital signature" claims.**
Where: /tools/pdf-tool and its cards — "Digital Signer" / "DIGITAL SIGNER" tab / "verified digital signatures" (directory and related cards) while copy describes a visual signature stamp ("signature stamp", "place your signature"), not a cryptographic, verifiable digital signature. Fix: rename/reword everywhere to "signature stamp" (visual signature placed on the page); remove "verified digital signatures" from every card/page. Do not imply legal/cryptographic validity.

**D16. PDF Reducer & Signer contradictory limits and official claims.**
Observed: "Unlimited MB" badge vs "100MB+ PDFs" vs other tools' 25/50MB limits; "Official UPSC / SSC / Govt Ready" and "exact KB targets for govt portals" with no authority, spec or date; mode tabs DIGITAL SIGNER→PDF REDUCER only changed the heading, subheading still describes both, no reducer controls appear pre-upload. Fix: one true limit consistent across PDF tools; remove "Official…Ready" claims or state the exact portal spec/date met and what the visitor must still check; tabs must switch the actual workspace/controls and subheading, not only the heading. (Title flash: A11.)

**D17. PDF to Word duplicate FAQ and overpromising claims.**
Where: /tools/pdf-to-word-converter — workspace FAQ "Will my PDF be uploaded?" plus below-section FAQ repeating privacy/conversion questions; "Layout-Aware" / "preserves headings, paragraphs, lists" unqualified while scanned PDFs admittedly produce "little or no text" and there is no OCR; privacy note set in monospace/code styling unlike other pages (looks like debug text); no file-size/page limit stated anywhere, unlike sibling PDF tools. Fix: one FAQ; qualify layout claims honestly including the no-OCR/scanned-PDF limitation up front; normal text styling; state true size/page limits consistent with other PDF tools.

---

## Section E — Business / utility tools

**E1. QR Generator prefilled with fake personal data.**
Where: QR tool opens prefilled: URL https://samaxon.site, WhatsApp 919876543210, Wi-Fi SSID "SamaXon_Luxury_Guest_5G" with password "LuxurySpeed2026" shown in plain text and in payload, vCard "Sameer Khan / SamaXon Digital Solutions / hello@samaxon.site", phone +919876543210, email hello@samaxon.site. A visitor can download someone else's details by mistake. Fix: open blank (A24); no Wi-Fi password, phone, email or vCard data prefilled; placeholders must be obviously examples (e.g. "e.g. yourname@example.com") and never downloadable as real data.

**E2. QR Generator stale output and no validation.**
Observed: clearing the required URL to empty shows no error — payload/QR/download remain https://samaxon.site; WhatsApp input "abc123" silently becomes https://wa.me/123 with no validation. Fix: empty/invalid input clears or invalidates the QR and disables download with a plain error (A25); phone/WhatsApp inputs must validate digits/length.

**E3. QR Generator placeholder and dropdown clipping defects.**
Observed: colour textboxes both placeholder "#6355E8" while values are #171A24 and #FFFFFF; closed dropdowns clipped: "Level H (30% Recove…", "2 Modules (Recomme…", "1024×1024 px (High…". Fix: placeholders match values; dropdowns must show full option text at all widths.

**E4. QR related card claims UPI support that doesn't exist.**
Observed: WhatsApp page related card claims QR supports "UPI" but QR types are URL/WhatsApp/vCard/Wi-Fi/Phone/Email/Text/SMS/Calendar — no UPI. Fix: build a real UPI QR type or remove UPI from all copy/cards.

**E5. WhatsApp Link Generator empty/invalid phone handling.**
Observed: empty phone — Copy HTML enabled with href="", Download PNG enabled, only Open Chat disabled; input "123" accepted as https://wa.me/91123 with QR, no length/validity error despite "10-digit" claim; heading "Create Your Whatsapp Link" (wrong capitalisation); "72chars" spacing (A23). Fix: validate phone (digits, country code, length) with plain errors; disable copy/download/open until valid (A25); correct "WhatsApp" spelling everywhere.

**E6. Invoice Generator date off by one; blank invoice number.**
Observed: Issue Date default 12/26/2026 on 12/27 IST (timezone/off-by-one), Due 01/10/2027; Invoice # is only placeholder "INV-2026-001", preview shows "Invoice #:" blank. Fix: dates must default to the visitor's local today (IST-correct); invoice number must be a real editable value shown in preview/PDF, never blank.

**E7. Invoice Generator prefilled fake financial data; watermark contradiction.**
Observed: prefilled seller/client/items/tax ID/bank ("SamaXon Digital Solutions", "Acme Corp", GSTIN "27AAACA1234A1Z5", bank account/IFSC placeholders in preview) — risky to send unchanged; FAQ "no watermarks" vs preview footer "Generated via SamaXon Invoice Generator". Fix: open blank or clearly labelled example that cannot be sent unchanged (A24); either remove the generated-via footer or state it honestly in FAQ (not "no watermarks" if branding is added). Also: do not claim "GST-compliant" unless CGST/SGST/IGST split, HSN/SAC and place of supply are actually handled — otherwise say "GST amount calculation" only. (Invoice math itself verified correct — keep.)

**E8. Invoice Generator spacing and silent input mangling.**
Observed: "within15 days", "Tax / GST(after discount)", heading "CommercialInvoice" (A23); discount input 150 silently caps to 100; quantity -2 entry became 12 in the field with no clear validation message. Fix: correct spacing; out-of-range inputs must show a plain validation message, never silently change to a different value.

**E9. ROI Calculator prefilled result presented as visitor's outcome (owner instruction).**
Where: /tools/roi-calculator opens prefilled (1,200 visitors, 1.5% conversion, +25% uplift, ₹5,000) immediately showing 18 conversions, ₹90,000 current revenue, ₹270,000 extra revenue, ₹235,000 net gain, **671% ROI**, break-even 1.6 months — before any visitor input. Fix: open blank with guidance, or with a clearly labelled example ("Example numbers — enter yours") that never presents itself as the visitor's result. Headline ROI must only appear from visitor-entered numbers, labelled as an estimate based on their assumptions. (Default math itself is correct — keep the maths.)

**E10. ROI Calculator validation and chart defects.**
Observed: defaults 1200 visitors/₹5,000 marked invalid in accessibility state though presented as defaults; conversion input 150 accepted, target 187.5% with no cap/error (conversion cannot exceed 100%); visitors 0 still shows chart rising to ~₹35k cumulative revenue; chart x-axis labels Month 1-10,12 (Month 11 missing); uplift slider max +300% but scenario "Optimistic +450% Uplift" clicking left slider at 300% and applied +300%, not +450% — scenario labels don't match applied math; claims "guarantees a demo in 48 hours" and "Net Annual Gain" from assumed uplift not labelled estimate strongly enough. Fix: validate ranges with plain messages (conversion 0–100%, etc.); zero visitors must show zero revenue; chart axis complete/correct; scenario buttons must apply exactly what their label says (raise slider range or relabel); label all outputs as estimates from visitor assumptions; remove guarantee wording.

**E11. Project Brief Generator invents defaults; guarantee option must go (owner instruction).**
Observed: with only Business Name "TestCo", Generate invents "General Business", "Business Website", "Core Features (2)" and Goals "0 selected" despite "Select 2-4 primary goals"; empty Generate triggers browser tooltip partly under sticky nav; claims "eliminates scope creep", "guarantees…"; selectable option **"Core Web Vitals 95+ Guarantee"** must be removed/replaced with honest non-guarantee wording (e.g. "Fast loading pages (performance optimised)"). Also remove any "AI generation" marketing if it is a structured template/form — describe it honestly. Fix: required fields enforced with inline plain errors (no native tooltip under nav); brief must contain only what the visitor selected/entered, clearly marking unanswered sections; no invented industry/features/goals; no guarantee/scope-creep claims.

**E12. Scope Builder validation and dossier inconsistencies.**
Observed: step label clipped "Generated Statem…"; validation errors ("Business name is required." etc.) remained visible after filling TestCo/Retail/Shoppers until Continue; generated dossier: scope "5-10 pages" but sitemap lists 4 pages; timeline "1-2 weeks" but milestones end Day 7; invents merchant-ready/checkout/payment assumptions and hello@testco.com from name only. Fix: labels never clipped; errors clear as fields are fixed; generated scope must be internally consistent (pages = sitemap count, timeline = milestones) and contain only visitor-provided/selected items — no invented checkout/payment/email. Remove overclaims (e.g. "Ironclad") and developer jargon; do not pre-check add-ons or default to USD budgets for Indian visitors without clear labelling.

**E13. Business Name Generator fake AI claim and auto-generation.**
Observed: auto-generates 20 names + toast on load; "AI Brand Naming Engine" claim but output is template-like and page also says 100% private/local; filter placeholder overlapped by icon "⌕Filter names…"; clearing keywords and clicking Generate still produces names using cues like Prime/Elite with no required-field error; prefilled "fitness, health, gym"; names can be existing brands (e.g. "Orvis" generated previously) while marketing implied filtering. Fix: no auto-generation on load; describe honestly how names are generated (template/combination in browser — remove "AI" unless a real AI model is used, and if AI is used, fix privacy wording per A14); keyword field required with plain error; open blank; placeholder/icon overlap fixed; keep and strengthen the disclaimer that names are suggestions and trademark/domain availability must be checked by the visitor; never claim existing brands are filtered out.

**E14. Password Generator stale password and impossible option.**
Observed: unchecking all 4 character sets first generated a symbols-only password, then banner "Select at least one character set" while Copy/Download/strength "Very Strong ~413 bits" remained enabled/shown for the stale password; "Avoid Repeated Characters" with 64 length + symbols-only is impossible/unsatisfiable with no warning; spacing "~413bits", "64characters", "1password" (A23); absolute claims "uncrackable", "100% offline". Fix: no character set selected = no password, copy/download disabled, strength cleared (A25); impossible combinations must warn plainly and adjust; correct spacing; replace absolutes with honest strength guidance.

**E15. Word Counter empty-state and sentence/keyword logic.**
Observed: empty state Copy Text/Clear All enabled; sample "Hello world. Hello there! state-of-the-art test" — words/chars/keyword counts correct, but Sentences=3 though only 2 sentence terminators (final fragment counted); Top Keywords omits "there" without explaining stop-word filtering. Fix: disable copy/clear when empty (A25); sentence counting must be correct or explained; state plainly that common words are excluded from Top Keywords (and ideally let visitor toggle it).

**E16. JSON Formatter validation, duplicate keys and placeholder defects.**
Observed: placeholder renders literal "\n" sequences; invalid {"a":1,} correctly errors but Copy Formatted and Download .JSON remain enabled while Copy Minified is disabled (inconsistent); valid {"a":1,"a":2,"b":[1,2]} silently drops duplicate "a":1, contradicting "Preserve 100% of original data structures"; depth shown 3 for object>array. Fix: placeholder shows real line breaks; invalid input disables all copy/download consistently (A25); duplicate keys must warn the visitor plainly (and the preserve claim must be corrected); depth calculation correct.

**E17. UTM Builder false green check and breakdown mismatch.**
Observed: empty required fields still show "Space Formatting / Clean" green check; breakdown "Sanitized Value" shows summer_sale_&_more! while actual URL encodes summer_sale_%26_more%21 (breakdown ≠ encoded value); claims "perfectly structured", "100% compatible". (URL building itself is correct — old utm replaced, hash preserved, copy/download work — keep.) Fix: checks only pass when fields are actually filled/valid; breakdown must show the exact final encoded values that appear in the URL; remove absolute claims; replace "sanitized" jargon with plain words.

---

## Section F — Final verification checklist (agent must self-check before reporting)

Before reporting completion, verify and state the result of each item:

F1. Search the codebase and rendered site for "29" tool counts — none remain; every count is dynamic and currently reads 26 (A1, Rule 5).
F2. Switch Tool dropdown works anchored, unclipped, internally scrollable, searchable at 390px / 768px / 1920px on multiple tool pages (A2).
F3. One breadcrumb, one H1, one official tool name per tool across directory/dropdown/page/related/title (A3–A5).
F4. Header never overlaps content/tooltips; "Get 48h Demo" readable in all header states; Ask Desk never covers dialogs/CTAs (A6–A9).
F5. Footer wraps correctly, phone/email formatting normal (A10); every page title unique, brand once, no title flash/stale title (A11–A12); /work redirects, active nav correct (A13).
F6. Privacy wording honest per tool; no "Zero Uploads/100% Private/nothing stored/offline" where untrue; Privacy/Terms complete with dates (A14, B24).
F7. No absolute/guarantee/jargon copy remains (search for: 100%, unlimited, guarantee, uncrackable, lossless, official, verified, military, enterprise-grade, dossier, payload, sanitized, DOM, SMR) — each remaining instance justified as literally true or removed (A15–A16).
F8. Spelling consistent; related cards don't truncate mid-word; tab/category rows fully reachable with correct counts; palette respects filter; controls keyboard-accessible (A17–A22).
F9. No run-together text (search rendered output for number+word without space patterns) (A23).
F10. Every tool opens blank or clearly-labelled example; no downloadable fake data (A24, E1, E7, E9, E13).
F11. Empty/invalid input on every tool: plain inline error, output cleared/invalidated, copy/download disabled (A25) — test each tool with empty and garbage input.
F12. Homepage: hero spacing/contrast, repetition reduced, marquee correct, services pricing/labels/CTAs consistent, Selected Work images load and labelling honest, portfolio stable and "All" complete, diagnostic no false "Checked" + homepage validation, pricing badges/delivery/CTA correct, FAQ anchor works, CTA heading break fixed (B1–B15).
F13. /services, /projects, /partner, /careers, /about, /guides, /contact, /control defects fixed as listed (B16–B23).
F14. Analyzer/SEO Audit agree with each other; real word counts; thresholds consistent across tools; evidence shown (C1–C16).
F15. GEO tool: empty/invalid input errors with no scores; no hidden query; clean empty state; consistent thresholds; real inspector/entities; llms.txt contains only the analysed brand's data (C17–C28).
F16. Launch Readiness: opens at 0, plain language, rows fit, no stale error/evidence, honest severity/N/A/progress formula (C29–C34).
F17. Speed Checker: zero "Google"/"PageSpeed" strings in user-facing text (search rendered page), plain wrong-domain error, no simulation/estimate copy, device-labelled values, fix-request page consistent, device choice + progress, status words on metrics; real data still returns for a valid site (C35–C42).
F18. OG Designer: WhatsApp tab or no WhatsApp claim; mobile/desktop toggle or no claim; required fields enforced; image URL validated and used; design controls or honest copy; counters warn; no overlap/stale messages (C43–C49).
F19. Image tools: consistent limits/formats; honest quality wording; resizer claims sourced/removed; converter formats/quality explained (D1–D4).
F20. SVG Optimizer: previews render, bytes-saved sign correct, prune works, invalid input rejected without script passthrough, lossless wording honest (D5–D9).
F21. Favicon: snippet only after generation, manifest name consistent and complete, colour/path/name validated (D10–D11).
F22. Contrast: invalid hex errors and clears PASS; placeholders correct; suggestions show pass/fail; AA/AAA labelled accurately (D12–D13).
F23. PDF tools: single FAQ each, consistent true limits, "signature stamp" not "verified digital signature", no official-readiness claim, tabs switch workspace, PDF-to-Word limitations stated up front (D14–D17).
F24. QR/WhatsApp: blank start, validation, no stale output, dropdowns unclipped, UPI claim resolved (E1–E5).
F25. Invoice: local date correct, invoice number real, no fake financial data, watermark/GST wording honest, validation messages instead of silent changes (E6–E8).
F26. ROI: no prefilled result presented as visitor's, ranges validated, zero-in zero-out chart, axis complete, scenarios apply as labelled, estimates labelled (E9–E10).
F27. Project Brief / Scope: no invented content, required fields enforced inline, "Core Web Vitals 95+ Guarantee" gone, internally consistent output (E11–E12).
F28. Business Name / Password / Word Counter / JSON / UTM defects fixed as listed (E13–E17).
F29. The 3 OFF tools remain off with maintenance pages and absent from directory/dropdown/related; admin API Keys section exists, keys masked and server-side only, tools stay in maintenance without toggle+key (Rules 6–7).
F30. Exactly 4 serverless functions; production build passes; TypeScript passes with 0 errors; nothing deployed/pushed (Rules 1, 8, 10).
F31. Previously-working features still work (Rule 12 list) — re-test partner/invoice/ROI/contrast maths, UTM building, QR types, WhatsApp valid number, password slider, word counts, JSON valid input, FAQ accordions, tools search/filter, form validation, analyzer validation, OG loading/tabs, marquee, More dropdown.
F32. Mobile (390px), tablet (768px) and desktop (1920px) checked for: navbar/hamburger, hero, services/pricing cards, footer, directory category row, every tool workspace, dropdowns, sliders, dialogs, Ask Desk button.

**Final report format:** Section by section (A–F), every numbered point answered "fixed" or "not fixed + reason", then files changed count, build result, TypeScript result, serverless function count confirmation, and anything you could not verify. Do not deploy or push — the owner will push himself and then the live site will be re-audited point by point against this list.
