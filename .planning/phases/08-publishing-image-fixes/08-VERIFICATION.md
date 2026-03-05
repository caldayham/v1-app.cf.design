---
phase: 08-publishing-image-fixes
verified: 2026-03-05T00:00:00Z
status: passed
score: 5/5 must-haves verified
gaps: []
human_verification:
  - test: "Publish a case study with public site offline or REVALIDATION_SECRET unset"
    expected: "Warning toast appears: 'Published — but the live page may take longer to update (revalidation did not confirm).'"
    why_human: "Requires controlling env vars and observing live toast UI behavior"
  - test: "Upload a JPEG with EXIF DateTimeOriginal in the admin app; confirm image sorts above non-EXIF images in the gallery"
    expected: "Image appears with a taken_at value and sorts before images with null taken_at"
    why_human: "Requires a real JPEG with EXIF data, a live Supabase connection, and visual inspection of sort order"
---

# Phase 8: Publishing & Image Fixes — Verification Report

**Phase Goal:** Close code-level gaps in ISR revalidation and image sorting, then formally verify Phase 6 publishing requirements
**Verified:** 2026-03-05
**Status:** PASSED
**Re-verification:** No — initial verification

---

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | PublishButton shows a warning toast when ISR revalidation fails instead of silent success | VERIFIED | `publish-button.tsx:92-97` — `result.revalidated ? "Published successfully!" : "Published — but the live page may take longer to update..."` |
| 2 | PublishButton shows success toast when ISR revalidation succeeds | VERIFIED | `publish-button.tsx:93-94` — success branch: `"Published successfully!"` wired to `result.revalidated === true` |
| 3 | Unpublish shows a warning toast when ISR revalidation fails instead of silent success | VERIFIED | `publish-button.tsx:114-117` — `result.revalidated ? "Unpublished — reverted to draft" : "Unpublished — but the live page may take longer..."` |
| 4 | Image upload extracts EXIF DateTimeOriginal and stores it as taken_at in the database | VERIFIED | `upload-zone.tsx:7-17` — `extractExifDate` reads `DateTimeOriginal`; `upload-zone.tsx:69` calls it on original file before compression; `actions.ts:21` — conditional spread writes `taken_at` to DB |
| 5 | Images without EXIF data upload normally with taken_at as null | VERIFIED | `upload-zone.tsx:13-16` — catch block silently returns null; `actions.ts:21` — `img.taken_at != null` guard means null is simply omitted from the insert (column defaults null) |

**Score:** 5/5 truths verified

---

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/components/case-studies/publish-button.tsx` | Revalidation-aware publish/unpublish toasts | VERIFIED | Contains `result.revalidated` in both `handlePublish` (line 93) and `handleUnpublish` (line 115). Fully substantive — 203 lines with complete Dialog UI, toast state, and error handling. |
| `src/components/images/upload-zone.tsx` | EXIF extraction before compression | VERIFIED | Imports `exifr` (line 5), defines `extractExifDate` (lines 7-17), calls it on `item.file` before `imageCompression` (line 69). `takenAt` threaded through `processFile` return and both `handleUpload` and `handleRetry` paths. |
| `src/lib/images/actions.ts` | taken_at column in insertImageRecords | VERIFIED | `insertImageRecords` signature accepts `taken_at?: string | null` (line 10). Conditional spread `img.taken_at != null ? { taken_at: img.taken_at } : {}` at line 21. |
| `.planning/phases/06-publishing/06-VERIFICATION.md` | Formal Phase 6 verification document containing PUBL-01 and PUBL-03 | VERIFIED | File exists with structured verification table, requirement coverage table, line-level evidence for all PUBL-01 and PUBL-03 elements, PUBL-02 explicitly noted as out of scope, result PASS. |
| `package.json` | exifr listed as dependency | VERIFIED | `"exifr": "^7.1.3"` at line 27 of package.json. |

---

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `publish-button.tsx` | `actions.ts (publishCaseStudy/unpublishCaseStudy)` | `result.revalidated` return value | WIRED | `publish-button.tsx:84` — `const result = await publishCaseStudy(caseStudyId)`. `publish-button.tsx:112` — `const result = await unpublishCaseStudy(caseStudyId)`. Both capture return and branch on `result.revalidated`. |
| `upload-zone.tsx` | `src/lib/images/actions.ts (insertImageRecords)` | `taken_at: s.takenAt` in call | WIRED | `upload-zone.tsx:121-129` — `insertImageRecords` called with `taken_at: s.takenAt` for each successful upload. `handleRetry` path at line 149-154 also passes `taken_at: result.takenAt`. |
| `.planning/phases/06-publishing/06-VERIFICATION.md` | `src/app/(dashboard)/case-studies/actions.ts` | Code inspection evidence | WIRED | Phase 6 VERIFICATION.md cites `actions.ts` at lines 102-110 (publish DB update), 114-117 (triggerRevalidation call), 128-134 (unpublish DB update), 139-142 (triggerRevalidation call). All cited lines confirmed present in the actual file. |

---

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| PUBL-01 | 08-01, 08-02 | Admin can publish a case study, which saves content to Supabase and triggers ISR revalidation on cf.design | SATISFIED | `actions.ts:102-120` — DB update + `triggerRevalidation` call + `revalidated` return. `publish-button.tsx:84-97` — toast branches on `result.revalidated`. Phase 6 VERIFICATION.md confirms PASS. |
| PUBL-03 | 08-01, 08-02 | Admin can unpublish a case study (reverts to draft, triggers revalidation) | SATISFIED | `actions.ts:123-145` — `status: "draft"`, `published_at: null`, `triggerRevalidation` call + `revalidated` return. `publish-button.tsx:109-127` — toast branches on `result.revalidated`. Phase 6 VERIFICATION.md confirms PASS. |
| IMGM-06 | 08-01 | Photos are sorted by upload date / photo taken date | SATISFIED | `upload-zone.tsx:69` — EXIF extracted from original file. `actions.ts:21` — `taken_at` conditionally written to DB. Sort query (pre-existing in `src/lib/images/queries.ts`) already uses `.order("taken_at", { ascending: false, nullsFirst: false })`. |

No orphaned requirements — all three requirement IDs declared in plan frontmatter are accounted for and satisfied.

---

### Anti-Patterns Found

No anti-patterns detected in modified files. TypeScript compilation passes with zero errors (`npx tsc --noEmit` produced no output).

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| — | — | None found | — | — |

---

### Human Verification Required

#### 1. Revalidation Failure Warning Toast

**Test:** Set `REVALIDATION_SECRET` to an incorrect value (or bring the public site offline), then publish a case study from the admin app.
**Expected:** The PublishButton shows a warning-style toast: "Published — but the live page may take longer to update (revalidation did not confirm)." The case study IS marked published in Supabase despite the revalidation failure.
**Why human:** Requires controlling environment variables and observing live toast rendering in browser. Cannot verify the conditional branch executes correctly via static analysis alone.

#### 2. EXIF Date Extraction — End-to-End Sort Order

**Test:** Upload a JPEG that contains `DateTimeOriginal` EXIF metadata (e.g., a photo taken with a camera or phone), then upload a PNG screenshot. Observe the image gallery sort order.
**Expected:** The JPEG appears above the PNG (older capture date notwithstanding) because `taken_at` is populated for the JPEG and null for the PNG, and the sort is `taken_at DESC NULLS LAST`.
**Why human:** Requires a real image file with EXIF, a live Supabase connection, and visual inspection of gallery order. The code path is verified to wire correctly but runtime EXIF parsing behavior can only be confirmed with a real file.

---

### Gaps Summary

No gaps found. All five observable truths are fully verified at all three levels (exists, substantive, wired). All three requirement IDs (PUBL-01, PUBL-03, IMGM-06) are satisfied with implementation evidence. Phase 6 VERIFICATION.md exists with complete line-level evidence for both publishing requirements.

Two items are flagged for human verification — both are confirmatory (the automated checks are convincing) rather than gap-closing.

---

_Verified: 2026-03-05_
_Verifier: Claude (gsd-verifier)_
