# SamaXon Round 4 — Admin ease + remaining fixes (DRAFT, do not send without Samar approval)

Standing rules: exactly 4 serverless functions; navbar design untouched; human-language errors; no false claims; 26 visible tools, bg-remover/upscaler/vectorizer OFF; API keys server-side masked; do not deploy/push; build+TypeScript pass; test 360/390/430/tablet/desktop; report point by point.

## A. Remaining site fixes
A1 ROI Calculator: qualifier must update with scenario/value (Conservative/Moderate/Optimistic/Custom), never stuck on Moderate.
A2 Launch Readiness: rewrite remaining jargon rows in plain human language (all 47 verified plain).

## B. Admin — logo/brand ease (Samar complaint: preview far from controls, scroll up/down)
B1 Sticky live preview: navbar preview stays visible while scrolling controls; slider changes reflect instantly.
B2 Drag-to-resize logo inside preview (mouse+touch), synced with slider.
B3 One-click "Remove background" for uploaded logo (white bg to transparent), before/after preview.
B4 Auto-fit on upload: correct size, no clipped edges; recommended size markers on sliders.
B5 Before save: large Desktop+Mobile preview together; one-click restore previous logo.
B6 Plain labels, no px/em jargon without explanation; Reset scope explained + confirm.

## C. Admin — safety bugs found 27 Dec
C1 Service editor prefill bug: Category/Starting Price/Price Suffix/CTA Link open empty (placeholders look like values). Prefill real values; saving must never wipe existing data; warn on empty required fields.
C2 Pricing mismatch: admin third tier shows ₹75,000, site shows ₹80,000. Single source of truth; admin and site identical everywhere (names, prices, ranges, eyebrows).
C3 Page Copy panel empty/broken: populate real copy blocks or remove tab honestly.
C4 Spec Builder: clear step order, budget synced with template, visible Save + saved state, plain labels.
C5 Delete buttons less prominent + confirm dialog everywhere; soft-delete/restore 30 days.

## D. Admin — new ease features
D1 Instant lead alert (Telegram/WhatsApp/email) on new inquiry; test button.
D2 One-click WhatsApp reply from lead with ready Hinglish template.
D3 Lead status: New / Talked / Demo sent / Closed, filter by status.
D4 Tool text control: ROI labels, Launch Readiness lines editable in admin.
D5 API Keys verified: key saved masked server-side, tool turns ON only with key+toggle.
D6 Announcement banner editable (text, on/off, link).
D7 Real counts: visitors, inquiries, most-used tools/pages; daily one-line summary.
D8 Testimonial add with photo; photo upload auto-resize/compress, thumbnail grid, tap full-screen, swipe gallery (Play Store style), smooth.
D9 Demo link generator: client name -> named demo link/page.
D10 Admin fully usable on phone: big touch targets, no horizontal scroll, save always reachable.

## E. Verify
E1 Grep: zero "Graphic Designing", zero old pricing tiers, zero "29 Free".
E2 Report each point fixed/not fixed with reason, files changed, build/TypeScript, function count, OFF tools.

## F. Full admin audit 27 Dec (3 parallel checks) — admin and live site must match everywhere
F1 Overview: never show preview/fake numbers before live sync; preview labelled on every widget or removed; KPIs, Recent, notifications, exports same source; test/duplicate records segregated, never shown as business.
F2 Audit Leads 0 vs Overview 1 contradiction fixed; queue loads real tickets; empty states + reset filters.
F3 Filters normalize names (Inquiries capability, Careers position) so visible records match.
F4 Add buttons open draft form, never instant publish (accidental Custom Web System 27 Dec, deleted). Draft/preview/confirm before live; unsaved warning.
F5 Legal editor: full prefill, large textarea, version history; saving never wipes policy.
F6 Service/Portfolio editors: every field prefilled from stored data, one category vocabulary, placeholders never look like values.
F7 Dead buttons wired or tabs hidden: Reviews Add/Edit, Blog Draft/Edit, Page Copy blocks.
F8 Single pricing/timeline source: plans, services, FAQ, chat, homepage, /pricing identical names/prices/ranges/timelines.
F9 API key fields password-type, masked fingerprint, test connection, revoke; save disabled when empty.
F10 Team: show emails, remove test accounts only with Samar approval, prevent self-disable/demotion, strong password, plain role names.
F11 No false admin claims: instant/verified/distinct visitors/all-29-client-side only if true; webhooks show proof or honest empty.
F12 Bulk actions: selected count, confirm, undo; disabled at zero. Section URLs/titles real. Chat widget status resolves.
F13 Careers: dates with year, contact visible to admin, status names consistent, stale profile clears at zero results, resume access protected.

## G. Checkpoints (Samar order 27 Dec)
Agent must tick every checkpoint after work, with evidence, before reporting done:
- [ ] ROI label updates, Launch Readiness all plain
- [ ] Logo sticky preview, drag resize, background remove, auto-fit, restore
- [ ] No editor wipes data; Add opens draft, nothing instant-live
- [ ] Legal prefill+textarea+history; Reviews/Blog/PageCopy work
- [ ] Admin = live site: names, prices, ranges, timelines, counts identical
- [ ] No fake/preview numbers; test records segregated; filters match
- [ ] API key hidden/masked/test/revoke; self-lockout impossible
- [ ] Lead alert, WhatsApp one-click, lead status, announcement, real counts
- [ ] Photo auto-resize, thumbnail, full-screen swipe gallery smooth
- [ ] Build+TypeScript pass, 4 functions, 3 tools OFF, 26 visible, mobile checked
Any unticked checkpoint = not done, state reason. No checkpoint skipped silently.

## H. Live site/tools/SEO 27 Dec
- Remove phantom related tools (API Request Builder, URL Encoder, Text Diff, Canonical URL Validator) or build them; no silent redirect.
- Tool hydration fast, no seconds-long skeleton; Analyzer CWV honest wording; no stale snapshot as fresh.
- Remove dozens-of-projects claim; one timeline per service; one reply-time; contact budget = pricing tiers; partner payout trigger one definition + terms section.
- Legal fixed effective date; disclose local storage; refund 40% defined. Careers form matches sales role; founder singular.
- Contact in menu/footer; guides contrast, $ icon to ₹, hero clip, pill overlap fixed.
- Real 404 noindex; /control + category pages own title/canonical or noindex; sitemap only live 26 tools, lastmod all, include real pages; robots AI groups disallow portal; trailing slash redirect; titles server=rendered.
- Brief Builder browser/server claim one truth; Launch H1 detection fixed; sample image in upload tools.
- Simplification: logo sticky drag, Spec step-by-step, roles plain, tools grouped/most-used, short form first.
