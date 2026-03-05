---
phase: 06-publishing
type: verification
verified_by: code-inspection
verification_date: "2026-03-05"
verifier: Phase 8 plan 02 execution (gap closure)
requirements_covered: [PUBL-01, PUBL-03]
requirements_out_of_scope: [PUBL-02]
---

# Phase 6 Publishing — VERIFICATION

**Verification Method:** Code inspection of source artifacts (not a live test run).
Phase 6 implementation was complete; this document formally closes the verification gate
required by the Phase 8 milestone audit.

---

## Phase Goal

Enable admins to publish and unpublish case studies from the admin app, persisting status
to Supabase and triggering ISR revalidation on the public site (cf.design) so updated
pages appear within seconds.

---

## Verification Date

2026-03-05 (Phase 8 plan 02 execution)

---

## Success Criteria

| # | Criterion | Status | Evidence |
|---|-----------|--------|----------|
| 1 | Admin can publish a case study, which saves content to Supabase and triggers ISR revalidation on cf.design | **PASS** | `actions.ts:98-121` — `publishCaseStudy` sets `status="published"` and `published_at`, then calls `triggerRevalidation(slug)`. `publish-button.tsx:84-97` surfaces `result.revalidated` to user via toast. |
| 2 | Published case studies appear as statically generated pages on cf.design with full SEO | **OUT OF SCOPE** | PUBL-02 is scoped to the public site codebase (v3.material.cf.design), not the admin app. See Notes. |
| 3 | Admin can unpublish a case study (reverts to draft, triggers revalidation) | **PASS** | `actions.ts:123-146` — `unpublishCaseStudy` sets `status="draft"` and `published_at=null`, then calls `triggerRevalidation(slug)`. `publish-button.tsx:109-127` surfaces `result.revalidated` to user via toast. |

---

## Requirement Coverage

| Requirement | Source File | Key Lines | Evidence Detail |
|-------------|-------------|-----------|-----------------|
| PUBL-01 — Publish saves to Supabase | `src/app/(dashboard)/case-studies/actions.ts` | 102-110 | `.update({ status: "published", published_at: new Date().toISOString() })` with `.eq("id", caseStudyId)` |
| PUBL-01 — Publish triggers ISR revalidation | `src/app/(dashboard)/case-studies/actions.ts` | 114-117 | `const revalidated = slug ? await triggerRevalidation(slug) : { success: false }` |
| PUBL-01 — Publish surfaces revalidation result | `src/components/case-studies/publish-button.tsx` | 92-97 | `result.revalidated ? "Published successfully!" : "Published — but the live page may take longer..."` |
| PUBL-03 — Unpublish reverts to draft | `src/app/(dashboard)/case-studies/actions.ts` | 128-134 | `.update({ status: "draft", published_at: null })` with `.eq("id", caseStudyId)` |
| PUBL-03 — Unpublish triggers ISR revalidation | `src/app/(dashboard)/case-studies/actions.ts` | 139-142 | `const revalidated = slug ? await triggerRevalidation(slug) : { success: false }` |
| PUBL-03 — Unpublish surfaces revalidation result | `src/components/case-studies/publish-button.tsx` | 114-117 | `result.revalidated ? "Unpublished — reverted to draft" : "Unpublished — but the live page may take longer..."` |

---

## Revalidation Helper

`src/lib/revalidation.ts` — `triggerRevalidation(slug)` (lines 10-49):

- Reads `PUBLIC_SITE_URL` and `REVALIDATION_SECRET` from environment
- Gracefully skips (returns `{ success: false, error: "Not configured" }`) when env vars are absent — publish/unpublish never fails due to revalidation
- POSTs to `${publicSiteUrl}/api/revalidate` with `{ secret, slug }` payload
- 10-second abort timeout prevents hanging server actions
- Returns `{ success: true }` on HTTP 200, `{ success: false, error }` on any failure
- Never throws — best-effort only

---

## Must-Haves Verification

- [x] `publishCaseStudy` updates `status` to `"published"` — `actions.ts:105`
- [x] `publishCaseStudy` sets `published_at` — `actions.ts:106`
- [x] `publishCaseStudy` calls `triggerRevalidation(slug)` — `actions.ts:116`
- [x] `publishCaseStudy` returns `{ revalidated: boolean }` to client — `actions.ts:120`
- [x] `unpublishCaseStudy` updates `status` to `"draft"` — `actions.ts:130`
- [x] `unpublishCaseStudy` sets `published_at` to `null` — `actions.ts:131`
- [x] `unpublishCaseStudy` calls `triggerRevalidation(slug)` — `actions.ts:141`
- [x] `unpublishCaseStudy` returns `{ revalidated: boolean }` to client — `actions.ts:145`
- [x] `PublishButton` shows differentiated toast on revalidation success vs failure — `publish-button.tsx:92-97`, `114-117`
- [x] `triggerRevalidation` is best-effort (never throws) — `revalidation.ts:43-48`
- [x] PUBL-02 explicitly noted as out of scope

---

## Score and Result

| Metric | Value |
|--------|-------|
| Requirements in scope | 2 (PUBL-01, PUBL-03) |
| PASS | 2 |
| FAIL | 0 |
| MANUAL | 0 |
| Out of scope | 1 (PUBL-02) |
| **Result** | **PASS** |

---

## Notes

**PUBL-02 — Out of Scope for Phase 8:**
PUBL-02 ("Published case studies appear as statically generated pages on cf.design with full SEO") is implemented in the public site codebase (`v3.material.cf.design`), not in the admin app (`app.cf.design`). The admin app's responsibility is to trigger ISR revalidation (which it does via `triggerRevalidation`). PUBL-02 verification requires inspection of the public site's `[slug]/page.tsx` for `generateStaticParams` and `generateMetadata` — this is outside the scope of Phase 8 which targets the admin app only.

**Revalidation as best-effort design:**
The `triggerRevalidation` helper is intentionally best-effort. If the public site is down or env vars are not configured, publish/unpublish still succeeds in Supabase. The admin sees a warning toast instead of a success toast, giving full transparency without blocking the operation. This is correct behavior per the Phase 6 design.

**Phase 8 plan 01 enhancement:**
The revalidation-aware toast behavior in `publish-button.tsx` was enhanced in Phase 8 plan 01 (commit `02f29f7`). Both `handlePublish` and `handleUnpublish` now correctly branch on `result.revalidated`. The Phase 6 implementation already returned the `revalidated` field from server actions — the gap was only in the client surfacing it to the user.
