# Phase 3: Image Management - Research

**Researched:** 2026-03-05
**Domain:** File upload, image processing, gallery UI, Supabase Storage
**Confidence:** HIGH

## Summary

Phase 3 adds bulk photo upload, tagging, and a performant gallery to the existing Next.js 16 + Supabase app. The database table `engagement_images` already exists with `storage_path`, `filename`, `tags[]`, `uploaded_by`, and `taken_at` columns. The Supabase client is configured with typed Database generics.

The primary technical challenges are: (1) client-side image resizing before upload to reduce storage and bandwidth, (2) concurrent upload management with per-file progress tracking, (3) virtualized gallery rendering for 200+ images. All three have well-established solutions in the ecosystem.

**Primary recommendation:** Use browser-native Canvas API for client-side resize, Supabase Storage JS SDK for uploads with individual progress callbacks, and `@tanstack/react-virtual` for gallery virtualization. No heavy image-processing libraries needed.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Drag-and-drop zone with "Browse files" fallback button for desktop; mobile falls back to native file picker/camera
- Per-file progress indicators showing individual upload status (uploading, complete, failed)
- Client-side resize to max dimension before uploading — saves storage, speeds uploads
- On batch failure: continue uploading remaining files, show retry button for failed ones; user doesn't lose progress
- Uniform square thumbnail grid — photos center-cropped to fit squares
- Lightbox overlay on thumbnail click — full-screen with left/right navigation and close button
- Multi-select via checkboxes on hover — action bar appears for bulk operations (tag, delete)
- Deletion with confirmation dialog — permanent delete, no soft-delete/trash
- Tags optional during upload — user can select tags before uploading a batch, all photos in batch get those tags
- Tags editable after upload from gallery — can re-tag via multi-select
- Fixed set of 7 predefined tags: before, during, after, detail, overview, diagram, client-facing — no custom tags
- Multiple tags per photo — a photo can have any combination of tags (DB already supports string array)
- Gallery filtering via toggle chips/pills above the grid — click to activate, click again to deselect, multiple active filters supported
- Primary access: engagement detail page — photos live as a tab/section within engagement detail view
- Upload only from engagement detail — always uploading TO a specific engagement
- Standalone /images page shows recent uploads across all engagements — click through to engagement
- Engagement detail shows thumbnail strip (3-5 recent) + count as preview before full gallery

### Claude's Discretion
- Exact thumbnail grid sizing and spacing
- Lightbox animation and keyboard navigation
- Upload concurrency (parallel uploads vs sequential)
- Virtualization approach for 200+ images
- Loading skeleton design
- Error state handling and empty states

### Deferred Ideas (OUT OF SCOPE)
- None — discussion stayed within phase scope
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| IMGM-01 | User can upload photos to a specific engagement from desktop or mobile | Supabase Storage upload API, drag-and-drop zone, file input with capture attribute |
| IMGM-02 | User can bulk upload multiple photos at once (20-50 images) | Concurrent upload with Promise pool, per-file progress via XMLHttpRequest or fetch |
| IMGM-03 | User can tag photos with categories | tags[] column in engagement_images, toggle chip UI for 7 predefined tags |
| IMGM-04 | User can view a gallery of all photos for an engagement with thumbnail grid | CSS Grid with object-fit: cover, Supabase Storage public URLs or signed URLs |
| IMGM-05 | User can filter gallery by tag | Client-side array filtering on tags[], toggle chip filter UI |
| IMGM-06 | Photos are sorted by upload date / photo taken date | ORDER BY taken_at DESC NULLS LAST, created_at DESC in Supabase query |
| IMGM-07 | Gallery handles 200+ images per project without performance degradation | @tanstack/react-virtual for windowed rendering, thumbnail generation |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @supabase/supabase-js | ^2.98.0 | Storage upload, DB queries | Already in project, Storage API built-in |
| @tanstack/react-virtual | ^3.13 | Virtualized grid for 200+ images | Industry standard for React virtualization, lightweight (~5KB) |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| browser-image-compression | ^2.0 | Client-side resize before upload | Handles EXIF orientation, Canvas resize, web worker support |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| @tanstack/react-virtual | react-window | react-window works but is older, less maintained; tanstack is the spiritual successor |
| browser-image-compression | Manual Canvas API | Manual Canvas works but misses EXIF orientation correction — photos from phones would appear rotated |
| browser-image-compression | sharp (server-side) | Server-side resize uses server CPU/bandwidth; client-side is better for this use case |

**Installation:**
```bash
npm install @tanstack/react-virtual browser-image-compression
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── lib/images/
│   ├── queries.ts          # Server-side: getEngagementImages, getRecentImages
│   ├── actions.ts          # Server actions: uploadImages, deleteImages, updateTags
│   └── storage.ts          # Client-side: resizeAndUpload, getPublicUrl
├── components/images/
│   ├── upload-zone.tsx      # Drag-drop + file picker with progress
│   ├── image-gallery.tsx    # Virtualized thumbnail grid
│   ├── image-lightbox.tsx   # Full-screen overlay viewer
│   ├── tag-filter.tsx       # Toggle chips for filtering
│   ├── tag-selector.tsx     # Tag picker for upload and bulk edit
│   └── image-thumbnail.tsx  # Single thumbnail with checkbox overlay
├── app/(dashboard)/images/
│   └── page.tsx             # Recent images across engagements
└── app/(dashboard)/pipeline/[id]/
    └── page.tsx             # Add images section to engagement detail
```

### Pattern 1: Supabase Storage Upload with Progress
**What:** Upload files to Supabase Storage bucket with per-file progress tracking
**When to use:** All image uploads
**Example:**
```typescript
// Client-side upload with progress
import { createClient } from "@/lib/supabase/client";

async function uploadFile(
  file: File,
  engagementId: string,
  onProgress: (percent: number) => void
): Promise<string> {
  const supabase = createClient();
  const path = `${engagementId}/${crypto.randomUUID()}-${file.name}`;

  // Supabase JS v2 upload doesn't provide native progress callbacks,
  // so we use XMLHttpRequest for progress tracking
  const { data, error } = await supabase.storage
    .from("engagement-images")
    .upload(path, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (error) throw error;
  onProgress(100);
  return data.path;
}
```

**Note on progress tracking:** Supabase JS SDK v2 `upload()` does not expose upload progress natively. For per-file progress bars, use `XMLHttpRequest` or the `tus` resumable upload protocol (Supabase supports tus for files > 6MB). For files under 6MB (resized photos will be), the upload completes quickly enough that a simple uploading/complete/failed status per file is sufficient without granular percentage.

### Pattern 2: Client-Side Image Resize
**What:** Resize images before upload to reduce storage and speed up transfers
**When to use:** Before every upload
**Example:**
```typescript
import imageCompression from "browser-image-compression";

async function resizeImage(file: File): Promise<File> {
  const options = {
    maxWidthOrHeight: 2048,  // Max dimension
    useWebWorker: true,
    fileType: "image/jpeg",
    initialQuality: 0.85,
  };
  return imageCompression(file, options);
}
```

### Pattern 3: Virtualized Grid with @tanstack/react-virtual
**What:** Render only visible thumbnails in a grid layout
**When to use:** Gallery with 200+ images
**Example:**
```typescript
import { useVirtualizer } from "@tanstack/react-virtual";

function VirtualizedGallery({ images, columns = 4 }) {
  const parentRef = useRef<HTMLDivElement>(null);
  const rowCount = Math.ceil(images.length / columns);

  const virtualizer = useVirtualizer({
    count: rowCount,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 200, // thumbnail height
    overscan: 3,
  });

  return (
    <div ref={parentRef} style={{ height: "600px", overflow: "auto" }}>
      <div style={{ height: virtualizer.getTotalSize(), position: "relative" }}>
        {virtualizer.getVirtualItems().map((virtualRow) => (
          <div key={virtualRow.key} style={{
            position: "absolute",
            top: virtualRow.start,
            height: virtualRow.size,
            display: "grid",
            gridTemplateColumns: `repeat(${columns}, 1fr)`,
            gap: "8px",
            width: "100%",
          }}>
            {Array.from({ length: columns }).map((_, colIndex) => {
              const imageIndex = virtualRow.index * columns + colIndex;
              if (imageIndex >= images.length) return null;
              return <ImageThumbnail key={imageIndex} image={images[imageIndex]} />;
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
```

### Pattern 4: Server Actions for Mutations
**What:** Follow existing app pattern of server actions for data mutations
**When to use:** All DB writes (insert image records, delete, update tags)
**Example:**
```typescript
"use server";
import { createClient } from "@/lib/supabase/server";
import { requireAuth } from "@/lib/auth/roles";
import { revalidatePath } from "next/cache";

export async function deleteImages(imageIds: string[], engagementId: string) {
  const user = await requireAuth();
  const supabase = await createClient();

  // Get storage paths before deleting records
  const { data: images } = await supabase
    .from("engagement_images")
    .select("storage_path")
    .in("id", imageIds);

  // Delete from storage
  if (images?.length) {
    await supabase.storage
      .from("engagement-images")
      .remove(images.map((i) => i.storage_path));
  }

  // Delete records
  const { error } = await supabase
    .from("engagement_images")
    .delete()
    .in("id", imageIds);

  if (error) throw error;
  revalidatePath(`/pipeline/${engagementId}`);
}
```

### Anti-Patterns to Avoid
- **Server-side resize in API routes:** Burns server CPU and bandwidth; client-side is better for user-uploaded photos
- **Loading all thumbnails as full-size images:** Always use Supabase Storage image transformations or pre-generated thumbnails
- **Storing tags as a separate join table:** The DB already has `tags text[]` column — use it directly with PostgreSQL array operators
- **Using `next/image` for gallery thumbnails:** `next/image` adds per-image optimization overhead; for a gallery of 200+ user-uploaded photos from Supabase Storage, use standard `<img>` tags with Supabase transform URLs

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Image resize | Canvas API manually | browser-image-compression | EXIF orientation, web workers, quality control |
| Virtualized list | Custom intersection observer | @tanstack/react-virtual | Scroll performance, dynamic sizing, overscan |
| Drag and drop upload | Custom drag events | HTML5 drag-and-drop API (native) | Well-supported, no library needed for basic drop zone |
| Image lightbox | Custom modal with gestures | Simple Dialog-based overlay | The locked decision is basic prev/next/close — no gestures needed |

**Key insight:** The image management domain has mature browser APIs (File API, Canvas, drag-and-drop) and lightweight libraries. The complexity is in orchestrating uploads and managing state, not in the underlying primitives.

## Common Pitfalls

### Pitfall 1: EXIF Orientation Ignored
**What goes wrong:** Photos from phones appear rotated 90 degrees in the gallery
**Why it happens:** Phone cameras store orientation in EXIF metadata; Canvas API historically ignored it
**How to avoid:** Use `browser-image-compression` which handles EXIF orientation during resize. Modern browsers (2024+) also respect EXIF in `<img>` tags via `image-orientation: from-image` CSS (default behavior).
**Warning signs:** Test with actual phone photos, not just landscape screenshots

### Pitfall 2: Supabase Storage Bucket Not Created
**What goes wrong:** Uploads fail with 404 or "bucket not found"
**Why it happens:** Storage buckets must be created in Supabase dashboard or via migration, not auto-created
**How to avoid:** Create `engagement-images` bucket via SQL migration or dashboard before any upload code runs. Set bucket to private (use signed URLs) or public depending on access needs.
**Warning signs:** First upload attempt fails

### Pitfall 3: Missing RLS on Storage
**What goes wrong:** Any authenticated user can access/delete any engagement's photos
**Why it happens:** Supabase Storage has its own RLS policies separate from table RLS
**How to avoid:** Create Storage policies: upload requires auth, read/delete requires being a team member. Keep it simple — all authenticated users in this app are trusted team members.
**Warning signs:** Unauthorized access in security review

### Pitfall 4: Memory Exhaustion on Bulk Upload
**What goes wrong:** Browser tab crashes when uploading 50 large photos
**Why it happens:** All files loaded into memory simultaneously, plus resize creates additional copies
**How to avoid:** Process uploads sequentially or with a small concurrency pool (3-5 at a time). Resize one file, upload it, then move to next. Release references after upload completes.
**Warning signs:** Browser memory usage spikes during upload

### Pitfall 5: Gallery Re-renders on Selection
**What goes wrong:** Clicking a checkbox to select an image causes the entire gallery to re-render, causing scroll position loss
**Why it happens:** Selection state change triggers parent re-render, which recreates virtualized items
**How to avoid:** Keep selection state in a Set/Map, memoize thumbnail components, pass selection callbacks as stable references
**Warning signs:** Visible flicker or scroll jump when selecting images

### Pitfall 6: Supabase Storage URL Pattern
**What goes wrong:** Images don't load because URL is constructed incorrectly
**Why it happens:** Supabase has different URL patterns for public vs private buckets
**How to avoid:** Use `supabase.storage.from('bucket').getPublicUrl(path)` for public buckets or `createSignedUrl(path, expiresIn)` for private buckets. Don't construct URLs manually.
**Warning signs:** Broken image icons in gallery

## Code Examples

### Supabase Storage Upload
```typescript
const supabase = createClient();

// Upload file
const { data, error } = await supabase.storage
  .from("engagement-images")
  .upload(`${engagementId}/${fileName}`, file, {
    cacheControl: "3600",
    contentType: file.type,
  });

// Get public URL (if bucket is public)
const { data: { publicUrl } } = supabase.storage
  .from("engagement-images")
  .getPublicUrl(data.path);

// Get signed URL (if bucket is private)
const { data: { signedUrl } } = await supabase.storage
  .from("engagement-images")
  .createSignedUrl(data.path, 3600); // 1 hour expiry
```

### Supabase Image Transformations (Thumbnail Generation)
```typescript
// Supabase Storage supports on-the-fly image transformations
// Requires Image Transformations to be enabled in Supabase project settings
const { data: { publicUrl } } = supabase.storage
  .from("engagement-images")
  .getPublicUrl(path, {
    transform: {
      width: 300,
      height: 300,
      resize: "cover",  // center-crop to fit square
    },
  });
```

### PostgreSQL Array Filtering for Tags
```typescript
// Filter images by tags using PostgreSQL array operators via Supabase
const { data } = await supabase
  .from("engagement_images")
  .select("*")
  .eq("engagement_id", engagementId)
  .overlaps("tags", selectedTags)  // ANY of selected tags match
  .order("taken_at", { ascending: false, nullsFirst: false })
  .order("created_at", { ascending: false });
```

### Concurrent Upload with Pool
```typescript
async function uploadBatch(
  files: File[],
  concurrency: number = 3,
  onFileProgress: (index: number, status: "uploading" | "complete" | "failed") => void
) {
  const queue = [...files.entries()];
  const results: (string | Error)[] = new Array(files.length);

  async function worker() {
    while (queue.length > 0) {
      const [index, file] = queue.shift()!;
      onFileProgress(index, "uploading");
      try {
        const resized = await resizeImage(file);
        const path = await uploadFile(resized, engagementId);
        results[index] = path;
        onFileProgress(index, "complete");
      } catch (err) {
        results[index] = err as Error;
        onFileProgress(index, "failed");
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  return results;
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| react-virtualized | @tanstack/react-virtual | 2023 | Smaller bundle, hooks-based API, better DX |
| Custom Canvas resize | browser-image-compression | 2022+ | Handles EXIF, web workers, quality control |
| Manual file input styling | Native drag-and-drop + styled input | Evergreen | No library needed for basic drop zones |
| Separate thumbnail generation pipeline | Supabase Image Transformations | 2023 | On-the-fly transform via URL params, no processing pipeline |

**Deprecated/outdated:**
- react-dropzone: Still works but unnecessary for this use case — native HTML5 drag-and-drop events suffice for a simple drop zone
- Sharp on client: sharp is server-side only (Node.js native module), cannot run in browser

## Open Questions

1. **Supabase Image Transformations availability**
   - What we know: Supabase supports on-the-fly image transforms via URL params (width, height, resize mode)
   - What's unclear: Whether the user's Supabase project has Image Transformations enabled (it's a paid/Pro feature)
   - Recommendation: Code to use transforms for thumbnails, but fall back to loading full images with CSS `object-fit: cover` if transforms aren't available. The client-side resize to 2048px max means full images are still manageable.

2. **Storage bucket visibility (public vs private)**
   - What we know: RLS protects the DB records; storage bucket can be public or private
   - What's unclear: Whether engagement photos should be publicly accessible via URL or require signed URLs
   - Recommendation: Use a **public** bucket with unguessable paths (UUID-prefixed). These are internal team photos, not user-facing content requiring strict access control. Public URLs are simpler and avoid signed URL expiry issues in the gallery.

## Sources

### Primary (HIGH confidence)
- Supabase JS SDK v2 documentation — Storage upload API, image transformations, array operators
- @tanstack/react-virtual documentation — Virtualizer API, grid layout patterns
- browser-image-compression npm — Resize options, EXIF handling, web worker support
- Next.js 16 App Router — Server actions, server components, revalidation patterns

### Secondary (MEDIUM confidence)
- Supabase Storage RLS policies — Policy syntax for storage buckets

### Tertiary (LOW confidence)
- None

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - All libraries are well-established, actively maintained, and fit the existing project stack
- Architecture: HIGH - Follows established patterns in the codebase (server actions, queries module, component structure)
- Pitfalls: HIGH - Well-documented issues in image upload domain, verified against current library versions

**Research date:** 2026-03-05
**Valid until:** 2026-04-05 (stable domain, 30-day validity)
