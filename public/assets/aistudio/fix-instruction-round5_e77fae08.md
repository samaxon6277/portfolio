# SamaXon Round 5 — Fix Only The Remaining Preview Failures

Round 4 preview was checked live in AI Studio. Fix ONLY these verified failures. Do not redo working parts. Do not deploy or push. Navbar design untouched. Exactly 4 serverless functions. Background Remover, Image Upscaler, SVG Vectorizer stay OFF; 26 tools visible.

## Verified failures to fix

1. **ROI label stuck.** Scenario buttons change the qualifier, but moving the slider manually does not: at 5% and 450% it stayed "(Moderate)"; after Optimistic, slider at 5% still showed "(Optimistic) 5%". Optimistic effective +675% also mismatched the left label "(Optimistic) 450%". Make the qualifier always derive from the current effective value, in every path: slider drag, scenario buttons, typed input. Label and percentage must always agree.
2. **Legal editors empty.** Privacy and Terms editors prefill title/date only; the policy content textarea is EMPTY. Prefill the full stored policy text. Saving without edits must never wipe policy text. Same for Refund.
3. **Admin fake/stale numbers remain.** Dashboard KPIs are correct (0 / ₹0, preview off), but Tool Engagement still shows 475/80/68/43/36 runs and "29 Live Free Tools" (must be 26, dynamic). Notifications badge 5 must reflect real unread items only. Recent Inquiries still lists duplicate test records; segregate test/duplicate records out of Recent Inquiries like the main list. Admin services list still says "Graphic Designing" — must be "Graphic Design" everywhere, matching the live site.
4. **Logo preview not sticky.** "Sticky Live Preview" scrolls away at common widths (xl:sticky only). Make the preview stay visible while scrolling controls at desktop AND narrower widths, without breaking layout. Drag-resize already works — keep it.
5. **Sitemap count mismatch.** Agent claimed 40 URLs; preview sitemap has 38 (9 main + 26 tools + 3 legal). Reconcile: every real public page that should be indexed is present, no paused tools, lastmod on all, and the reported count matches the actual file.
6. **Add modal wording.** Add Service opens a modal titled "Update Service Discipline" with "Publish Service Live". Rename to clear draft wording: title "New Service (Draft)" and button that says it will publish, so nobody thinks it is already live. Behaviour (nothing live until publish) is correct — keep it.

## Also from Round 4 unchecked checkpoints

7. D4 was deferred: admin-editable ROI / Launch Readiness copy. Either build it backed by existing config (no schema drift, single source) or state clearly in the reply why it cannot be done safely now. Do not silently skip.
8. Sample-image presets for upload-only tools and host-level trailing-slash redirect were unchanged. Fix what is safely fixable in code; report the rest with reasons.

## Checkpoints — tick each with evidence before reporting done

- [ ] ROI qualifier correct at 5%, 25%, 450% by slider AND by scenario buttons; label matches percentage.
- [ ] Privacy, Terms, Refund editors open with full policy text prefilled.
- [ ] Admin: no 475/80/68/43/36, tool count 26 dynamic, notifications real, Recent Inquiries free of test duplicates, "Graphic Design" in admin too.
- [ ] Logo preview stays visible while scrolling at desktop and narrow widths; drag-resize still synced.
- [ ] Sitemap actual URL count stated and matches file; 26 tools, 3 paused absent, lastmod everywhere.
- [ ] Add modal says draft clearly; nothing goes live until publish.
- [ ] D4 built or honestly explained; sample presets / trailing slash fixed or explained.
- [ ] Build + TypeScript pass; exactly 4 functions; 3 tools OFF; 26 visible; navbar design untouched; nothing deployed/pushed.

Unticked checkpoint = not done; give the reason. Report every point fixed / not fixed.
