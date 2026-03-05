# Phase 8: Publishing & Image Fixes - Research

**Researched:** 2026-03-05
**Domain:** EXIF metadata extraction, ISR error surfacing, formal phase verification
**Confidence:** HIGH

## Summary

Phase 8 is a gap-closure phase with three distinct tasks: (1) fix silent ISR revalidation failure in PublishButton, (2) implement EXIF `DateTimeOriginal` extraction during image upload to populate `taken_at`, and (3) produce a formal Phase 6 VERIFICATION.md for PUBL-01 and PUBL-03.

The audit (`.planning/v1.0-MILESTONE-AUDIT.md`) precisely identifies both code-level gaps. The ISR fix is purely a UI concern — the server action already returns `revalidated: boolean`, but PublishButton ignores it and always shows a success toast. The EXIF fix requires adding one new dependency (`exifr`) and extracting `DateTimeOriginal` in the upload path before or after image compression. The verification document is not a code change — it is a structured artifact that inspects existing code and confirms PUBL-01 and PUBL-03 criteria are met.

Phase 6 code is fully functional (confirmed by integration checker). Phase 3 `taken_at` column exists in both the database schema and TypeScript types, but the upload path never writes to it. These are targeted, surgical fixes — no architectural changes required.

**Primary recommendation:** Add `exifr` for EXIF extraction; thread revalidation result through PublishButton to conditionally show a warning toast; write VERIFICATION.md by code inspection of Phase 6 artifacts.

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| PUBL-01 | Admin can publish a case study, saves to Supabase, triggers ISR revalidation | Fix: surface revalidation failure in PublishButton UI (server action already returns `revalidated` boolean) |
| PUBL-03 | Admin can unpublish (revert to draft, trigger revalidation) | Same fix path as PUBL-01; same server action pattern |
| IMGM-06 | Photos sorted by upload date / photo taken date | Fix: extract EXIF `DateTimeOriginal` during upload and pass `taken_at` to `insertImageRecords`; sort query already orders by `taken_at DESC NULLS LAST, created_at DESC` |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| exifr | 7.1.3 | EXIF metadata extraction from browser File objects | 770K+ weekly downloads, 12KB lite bundle, returns `Date` instances directly, accepts `File` objects natively |
| Next.js | 16.1.6 (already installed) | Server actions, ISR revalidation | Already in project |
| Supabase JS | 2.98.0 (already installed) | Database writes | Already in project |
| browser-image-compression | 2.0.2 (already installed) | Image resizing before upload | Already in project |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| exifr/dist/lite | 7.1.3 | Smaller build targeting specific tags | Use lite build + tag filter to minimize bundle impact |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| exifr | exif-js | exif-js is legacy/unmaintained; exifr is actively maintained with better browser support |
| exifr | ExifReader | ExifReader is fine but larger; exifr has cleaner API with automatic Date parsing |
| exifr | Manual JPEG parsing | Never hand-roll binary JPEG/TIFF parsing; exifr handles edge cases and codec variants |

**Installation:**
```bash
npm install exifr
```

## Architecture Patterns

### Recommended Change Surface

Only three files need modification across two distinct fixes:

```
src/
├── components/images/upload-zone.tsx     # Fix 2: call extractExifDate before upload
├── lib/images/actions.ts                 # Fix 2: accept taken_at in insertImageRecords
├── components/case-studies/publish-button.tsx  # Fix 1: read revalidated result, show warning
└── .planning/phases/06-publishing/
    └── 06-VERIFICATION.md               # Fix 3: new file — code inspection document
```

No new server routes, no schema changes, no new components beyond targeted edits.

### Pattern 1: EXIF Extraction Before Upload
**What:** Extract `DateTimeOriginal` from the File object before (or alongside) compression; pass result into `insertImageRecords`
**When to use:** In `processFile` inside `upload-zone.tsx`, before or after compression step

```typescript
// Source: exifr GitHub docs — works with browser File objects
import exifr from "exifr";

async function extractExifDate(file: File): Promise<string | null> {
  try {
    // Lite parse: only fetch DateTimeOriginal tag for efficiency
    const exif = await exifr.parse(file, ["DateTimeOriginal"]);
    if (exif?.DateTimeOriginal instanceof Date) {
      return exif.DateTimeOriginal.toISOString();
    }
  } catch {
    // EXIF parse failure is non-fatal — not all images have EXIF data
    // (screenshots, diagrams, PNGs typically lack EXIF)
  }
  return null;
}
```

**Key constraint:** EXIF must be read from the **original** `File` object, before `browser-image-compression` processes it. The compression library strips EXIF from the output blob. Extract date first, then compress.

### Pattern 2: Pass taken_at Through Upload Flow
**What:** Thread the extracted `taken_at` ISO string through `processFile` return value and into `insertImageRecords`

Current `processFile` returns `{ path: string; filename: string } | null`.
Change to `{ path: string; filename: string; takenAt: string | null } | null`.

`insertImageRecords` current signature:
```typescript
images: { storage_path: string; filename: string; tags: ImageTag[] }[]
```
Change to:
```typescript
images: { storage_path: string; filename: string; tags: ImageTag[]; taken_at?: string | null }[]
```

And in the insert record:
```typescript
const records = images.map((img) => ({
  engagement_id: engagementId,
  storage_path: img.storage_path,
  filename: img.filename,
  tags: img.tags,
  uploaded_by: user.id,
  // Only include taken_at if non-null (avoid overwriting DB default)
  ...(img.taken_at ? { taken_at: img.taken_at } : {}),
}));
```

### Pattern 3: Surface Revalidation Failure in PublishButton
**What:** Read the `revalidated` boolean returned by `publishCaseStudy`/`unpublishCaseStudy` and show a conditional warning toast when ISR fails

Current code in `publish-button.tsx`:
```typescript
const result = await publishCaseStudy(caseStudyId);
setIsOpen(false);
setToast({ message: "Published successfully!", link: liveLink });
```

Both `publishCaseStudy` and `unpublishCaseStudy` already return `{ success, slug, revalidated }`. The fix is:

```typescript
const result = await publishCaseStudy(caseStudyId);
setIsOpen(false);

const publicUrl = process.env.NEXT_PUBLIC_PUBLIC_SITE_URL;
const liveLink = publicUrl && result.slug
  ? `${publicUrl}/case-studies/${result.slug}`
  : undefined;

if (!result.revalidated) {
  setToast({
    message: "Published — but ISR revalidation failed. The live page may take longer to update.",
    link: liveLink,
  });
} else {
  setToast({
    message: "Published successfully!",
    link: liveLink,
  });
}
```

Same pattern applies to `handleUnpublish`.

### Pattern 4: Phase 6 VERIFICATION.md
**What:** A code-inspection document (not a test run) that confirms PUBL-01 and PUBL-03 pass by citing specific code artifacts

Structure mirrors existing VERIFICATION.md files (e.g., Phase 3's):
- Phase Goal
- Success Criteria table with PASS/FAIL/MANUAL status and evidence
- Requirement Coverage table
- Must-Haves Verification checklist
- Score and Result

**Evidence sources for Phase 6:**
- PUBL-01: `src/lib/revalidation.ts` + `publishCaseStudy` in `actions.ts` + `PublishButton` component
- PUBL-03: `unpublishCaseStudy` in `actions.ts` + same revalidation helper
- PUBL-02 is NOT in scope for Phase 8 (it's on the public site, requires separate audit)

### Anti-Patterns to Avoid
- **Extracting EXIF after compression:** `browser-image-compression` strips EXIF metadata. Always read EXIF from the original `File`, then compress.
- **Throwing on EXIF failure:** Not all images have EXIF data (PNG, screenshots, diagrams). EXIF extraction must be `try/catch` with null fallback — never throw.
- **Blocking upload on EXIF failure:** EXIF extraction is best-effort; failed extraction means `taken_at` is null, which falls through to `created_at` sort (already the default behavior).
- **Changing the success criteria for PUBL-02 in Phase 8:** PUBL-02 is scoped to Phase 6's public site; Phase 8 only verifies PUBL-01 and PUBL-03.
- **Showing a permanent error for revalidation failure:** Revalidation failure is non-blocking — the case study is published in the database. Use a warning toast, not an error state. The publish did succeed.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| JPEG/TIFF EXIF parsing | Custom binary parser | `exifr` | EXIF spans JPEG, HEIF, PNG (newer), TIFF — multiple codec variants; `exifr` handles all |
| Date timezone handling | Manual offset math | `exifr` returns JS `Date` instances | EXIF `DateTimeOriginal` has no timezone; `exifr` parses and provides a UTC-based `Date`; call `.toISOString()` directly |

**Key insight:** EXIF parsing from binary JPEG segments is a well-known rabbit hole (offset tables, Motorola vs Intel byte order, nested IFD structures). Use `exifr` — it has 770K weekly downloads and handles all variants correctly.

## Common Pitfalls

### Pitfall 1: EXIF Stripped by Compression
**What goes wrong:** `DateTimeOriginal` is always null even after EXIF extraction is added
**Why it happens:** `browser-image-compression` processes the `File` object and returns a new `Blob/File` that strips all metadata including EXIF
**How to avoid:** Call `exifr.parse(item.file, ...)` on the **original** `item.file`, before the `imageCompression()` call in `processFile`. Store the extracted date, then compress, then upload.
**Warning signs:** `exif.DateTimeOriginal` is `undefined` when parsing the compressed output

### Pitfall 2: EXIF Absent for Non-Photo Files
**What goes wrong:** `exifr.parse()` throws or returns null for screenshots, PNG diagrams, web-downloaded images
**Why it happens:** These files have no EXIF segment; `exifr` throws or returns `undefined`/`null`
**How to avoid:** Always wrap in `try/catch`; treat any exception or missing `DateTimeOriginal` as `taken_at = null`
**Warning signs:** Upload fails entirely when a non-JPEG image is selected

### Pitfall 3: Silent ISR Failure Persists
**What goes wrong:** After fix, test shows success toast but no revalidation warning — but env vars are missing
**Why it happens:** `triggerRevalidation()` silently returns `{ success: false, error: "Not configured" }` when `PUBLIC_SITE_URL` or `REVALIDATION_SECRET` are missing; `revalidated: false` is returned but swallowed
**How to avoid:** After fix, verify with dev environment that has no env vars set — should see the warning toast, not a clean success
**Warning signs:** `revalidated` is always `false` in dev, always `true` in production

### Pitfall 4: TypeScript Signature Mismatch
**What goes wrong:** TypeScript error when passing `taken_at` to `insertImageRecords`
**Why it happens:** Current function signature doesn't include `taken_at` in the image object type
**How to avoid:** Update both the function signature in `actions.ts` and the call site in `upload-zone.tsx` in the same commit; run `npx tsc --noEmit` to verify
**Warning signs:** TS error: "Object literal may only specify known properties"

## Code Examples

Verified patterns from official sources and existing codebase:

### EXIF Extraction (exifr — verified from GitHub docs)
```typescript
// Source: https://github.com/MikeKovarik/exifr
import exifr from "exifr";

async function extractExifDate(file: File): Promise<string | null> {
  try {
    const exif = await exifr.parse(file, ["DateTimeOriginal"]);
    if (exif?.DateTimeOriginal instanceof Date) {
      return exif.DateTimeOriginal.toISOString();
    }
  } catch {
    // Non-fatal: image has no EXIF or EXIF is malformed
  }
  return null;
}
```

### Updated processFile in upload-zone.tsx
```typescript
const processFile = useCallback(
  async (item: UploadItem): Promise<{ path: string; filename: string; takenAt: string | null } | null> => {
    // Extract EXIF BEFORE compression (compression strips EXIF)
    const takenAt = await extractExifDate(item.file);

    updateItemStatus(item.id, "resizing");
    try {
      const resized = await imageCompression(item.file, {
        maxWidthOrHeight: 2048,
        useWebWorker: true,
        initialQuality: 0.85,
      });
      updateItemStatus(item.id, "uploading");
      const path = await uploadImageToStorage(resized, engagementId);
      updateItemStatus(item.id, "complete");
      return { path, filename: item.file.name, takenAt };
    } catch (err) {
      updateItemStatus(item.id, "failed", err instanceof Error ? err.message : "Upload failed");
      return null;
    }
  },
  [engagementId, updateItemStatus]
);
```

### Updated insertImageRecords call site
```typescript
// In handleUpload after successful uploads:
await insertImageRecords(
  engagementId,
  successful.map((s) => ({
    storage_path: s.path,
    filename: s.filename,
    tags: selectedTags,
    taken_at: s.takenAt,  // null if no EXIF
  }))
);
```

### Updated insertImageRecords signature (actions.ts)
```typescript
export async function insertImageRecords(
  engagementId: string,
  images: { storage_path: string; filename: string; tags: ImageTag[]; taken_at?: string | null }[]
) {
  const user = await requireAuth();
  const supabase = await createClient();

  const records = images.map((img) => ({
    engagement_id: engagementId,
    storage_path: img.storage_path,
    filename: img.filename,
    tags: img.tags,
    uploaded_by: user.id,
    ...(img.taken_at != null ? { taken_at: img.taken_at } : {}),
  }));

  const { error } = await supabase.from("engagement_images").insert(records);
  if (error) throw error;

  revalidatePath(`/pipeline/${engagementId}`);
  revalidatePath("/images");
}
```

### Revalidation Warning in PublishButton
```typescript
// After: const result = await publishCaseStudy(caseStudyId);
setIsOpen(false);

const publicUrl = process.env.NEXT_PUBLIC_PUBLIC_SITE_URL;
const liveLink = publicUrl && result.slug
  ? `${publicUrl}/case-studies/${result.slug}`
  : undefined;

if (!result.revalidated) {
  setToast({
    message: "Published — ISR revalidation did not confirm. The live page may take longer to update.",
    link: liveLink,
  });
} else {
  setToast({ message: "Published successfully!", link: liveLink });
}
```

## Existing Codebase Facts (HIGH confidence — verified by direct inspection)

| Fact | Location | Detail |
|------|----------|--------|
| `taken_at` column exists | `supabase/migrations/00001_core_schema.sql:71` | `taken_at TIMESTAMPTZ` — nullable |
| `taken_at` in TypeScript type | `src/types/images.ts:30` | `taken_at: string \| null` |
| Sort uses `taken_at` | `src/lib/images/queries.ts:19-20` | `.order("taken_at", { ascending: false, nullsFirst: false }).order("created_at", { ascending: false })` |
| Upload never sets `taken_at` | `src/lib/images/actions.ts:15-21` | `insertImageRecords` has no `taken_at` in record object |
| EXIF never extracted | `src/components/images/upload-zone.tsx` | No exifr import anywhere in codebase |
| `publishCaseStudy` returns `revalidated` | `src/app/(dashboard)/case-studies/actions.ts:120` | `return { success: true, slug, revalidated: revalidated.success }` |
| `unpublishCaseStudy` returns `revalidated` | `src/app/(dashboard)/case-studies/actions.ts:145` | Same pattern |
| PublishButton ignores `revalidated` | `src/components/case-studies/publish-button.tsx:92-95` | Toast always says "Published successfully!" |
| `triggerRevalidation` returns `{ success, error? }` | `src/lib/revalidation.ts` | Best-effort, never throws |

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| exif-js (legacy, unmaintained) | exifr (active, 770K/wk downloads) | ~2019 | exifr handles modern formats, tree-shakeable |
| Read EXIF after compression | Read EXIF before compression (required) | N/A | Compression strips EXIF — order matters |

## Open Questions

1. **HEIC/HEIF from iPhone uploads**
   - What we know: iOS camera defaults to HEIC format; exifr supports HEIC EXIF reading
   - What's unclear: Whether `browser-image-compression` can process HEIC files (it may fail silently)
   - Recommendation: Focus on JPEG for now; HEIC is a separate concern and outside Phase 8 scope. The `taken_at` will be null for HEIC images, which falls through to `created_at` sort — acceptable behavior.

2. **EXIF timezone handling**
   - What we know: EXIF `DateTimeOriginal` stores local time without timezone info. `exifr` converts it to a JS `Date` using the local machine's timezone at parse time.
   - What's unclear: Photos taken in a different timezone than the admin app user's browser will have incorrect UTC timestamps
   - Recommendation: Accept this limitation for a 2-4 person team app. The sort order will be approximately correct. Document it in the VERIFICATION.md. True fix would require GPS-based timezone lookup — out of scope.

## Sources

### Primary (HIGH confidence)
- Direct codebase inspection: `src/lib/images/actions.ts`, `src/lib/images/queries.ts`, `src/lib/images/storage.ts`, `src/types/images.ts`, `src/components/images/upload-zone.tsx`
- Direct codebase inspection: `src/lib/revalidation.ts`, `src/components/case-studies/publish-button.tsx`, `src/app/(dashboard)/case-studies/actions.ts`
- `.planning/v1.0-MILESTONE-AUDIT.md` — audit findings that define this phase's scope
- `supabase/migrations/00001_core_schema.sql` — confirms `taken_at TIMESTAMPTZ` column exists
- Phase 6 SUMMARY files — confirm what was built and what the server actions return

### Secondary (MEDIUM confidence)
- [exifr GitHub](https://github.com/MikeKovarik/exifr) — API patterns for `File` input, `DateTimeOriginal` extraction, Date instance output
- WebSearch: exifr 770K weekly downloads (npm trends), version 7.1.3 (libraries.io)

### Tertiary (LOW confidence)
- HEIC browser support behavior — not directly verified; marked as open question

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — exifr is the clear ecosystem choice; all other stack is already in project
- Architecture: HIGH — changes are surgical and well-defined; existing codebase patterns verified by direct inspection
- Pitfalls: HIGH — EXIF-before-compression ordering is a well-known constraint; TypeScript signature changes are deterministic

**Research date:** 2026-03-05
**Valid until:** 2026-04-05 (stable patterns; exifr API is stable at 7.x)
