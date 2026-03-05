---
phase: 08-publishing-image-fixes
plan: "01"
subsystem: publishing, images
tags: [publish-button, exif, isr-revalidation, image-upload, taken_at]
dependency_graph:
  requires: []
  provides: [revalidation-aware-toasts, exif-date-extraction]
  affects: [src/components/case-studies/publish-button.tsx, src/components/images/upload-zone.tsx, src/lib/images/actions.ts]
tech_stack:
  added: [exifr@7.1.3]
  patterns: [conditional-toast-on-server-result, exif-extraction-before-compression, optional-spread-pattern]
key_files:
  created: []
  modified:
    - src/components/case-studies/publish-button.tsx
    - src/components/images/upload-zone.tsx
    - src/lib/images/actions.ts
    - package.json
decisions:
  - "Extract EXIF from original File before imageCompression call — compression strips EXIF metadata"
  - "Use img.taken_at != null (not truthy check) in spread to correctly handle edge cases"
  - "exifr chosen for EXIF parsing — lightweight, browser-compatible, already handles malformed EXIF gracefully"
metrics:
  duration: "~2 minutes"
  completed: "2026-03-05"
  tasks_completed: 2
  files_modified: 4
---

# Phase 8 Plan 01: Publishing & Image Fixes Summary

**One-liner:** ISR revalidation-aware toasts in PublishButton and EXIF DateTimeOriginal extraction before compression to populate taken_at.

## What Was Built

Two surgical fixes closing gaps identified in the v1.0 milestone audit:

**Fix 1 — Revalidation-aware toasts (PUBL-01, PUBL-03):**
The `PublishButton` component previously ignored the `revalidated` boolean returned by both `publishCaseStudy` and `unpublishCaseStudy` server actions, always showing the same success toast. Both `handlePublish` and `handleUnpublish` now read `result.revalidated` and show a warning toast when `false` ("live page may take longer to update") vs a success toast when `true`.

**Fix 2 — EXIF taken_at extraction (IMGM-06):**
Images sort by `taken_at` in the database, but the column was always null because upload-zone never extracted EXIF. Added `exifr` library and an `extractExifDate` helper that reads `DateTimeOriginal` from the original File object before `imageCompression` strips EXIF metadata. The date is threaded through `processFile` → `handleUpload`/`handleRetry` → `insertImageRecords`. Non-EXIF images (screenshots, PNGs, diagrams) silently return null and upload normally.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Surface ISR revalidation status in PublishButton | 02f29f7 | publish-button.tsx |
| 2 | Extract EXIF taken_at during image upload | 15f6df8 | upload-zone.tsx, actions.ts, package.json |

## Decisions Made

1. **EXIF before compression** — `extractExifDate` must run on `item.file` (original) before `imageCompression()` is called. The compression library strips all EXIF from its output blob, so calling after would always return null.

2. **`!= null` not truthy check** — `img.taken_at != null` in the spread catches both `null` and `undefined` without incorrectly excluding falsy-but-valid strings. Plan explicitly required this pattern.

3. **exifr for EXIF parsing** — Lightweight, browser-compatible, gracefully handles malformed EXIF and non-EXIF files (returns undefined rather than throwing). The catch block handles any remaining edge cases.

## Verification

- [x] `npx tsc --noEmit` passes with zero errors
- [x] `publish-button.tsx` contains `result.revalidated` in both `handlePublish` and `handleUnpublish`
- [x] `upload-zone.tsx` imports `exifr` and calls `extractExifDate` before `imageCompression`
- [x] `actions.ts` `insertImageRecords` accepts `taken_at` and uses `!= null` conditional spread
- [x] `package.json` includes `exifr` as a dependency

## Deviations from Plan

None — plan executed exactly as written.

## Self-Check: PASSED

- publish-button.tsx: FOUND
- upload-zone.tsx: FOUND
- actions.ts: FOUND
- Commit 02f29f7: FOUND
- Commit 15f6df8: FOUND
