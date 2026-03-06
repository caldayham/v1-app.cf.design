# Phase 3: Image Management - Context

**Gathered:** 2026-03-05
**Status:** Ready for planning

<domain>
## Phase Boundary

Bulk photo upload, tagging, and performant gallery for engagement photos. Users can capture and organize job site photos from desktop or mobile, tag them with predefined categories, and browse 200+ images per project without performance degradation. Photo editing, AI tagging, and cross-engagement search are out of scope.

</domain>

<decisions>
## Implementation Decisions

### Upload experience
- Drag-and-drop zone with "Browse files" fallback button for desktop; mobile falls back to native file picker/camera
- Per-file progress indicators showing individual upload status (uploading, complete, failed)
- Client-side resize to max dimension before uploading — saves storage, speeds uploads
- On batch failure: continue uploading remaining files, show retry button for failed ones; user doesn't lose progress

### Gallery layout & viewing
- Uniform square thumbnail grid — photos center-cropped to fit squares
- Lightbox overlay on thumbnail click — full-screen with left/right navigation and close button
- Multi-select via checkboxes on hover — action bar appears for bulk operations (tag, delete)
- Deletion with confirmation dialog — permanent delete, no soft-delete/trash

### Tagging workflow
- Tags optional during upload — user can select tags before uploading a batch, all photos in batch get those tags
- Tags editable after upload from gallery — can re-tag via multi-select
- Fixed set of 7 predefined tags: before, during, after, detail, overview, diagram, client-facing — no custom tags
- Multiple tags per photo — a photo can have any combination of tags (DB already supports string array)
- Gallery filtering via toggle chips/pills above the grid — click to activate, click again to deselect, multiple active filters supported

### Navigation & entry points
- Primary access: engagement detail page — photos live as a tab/section within engagement detail view
- Upload only from engagement detail — always uploading TO a specific engagement
- Standalone /images page shows recent uploads across all engagements — click through to engagement
- Engagement detail shows thumbnail strip (3-5 recent) + count (e.g., "24 photos") as preview before full gallery

### Claude's Discretion
- Exact thumbnail grid sizing and spacing
- Lightbox animation and keyboard navigation
- Upload concurrency (parallel uploads vs sequential)
- Virtualization approach for 200+ images
- Loading skeleton design
- Error state handling and empty states

</decisions>

<specifics>
## Specific Ideas

No specific requirements — open to standard approaches

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `Card` component (src/components/ui/card.tsx): Can wrap upload zone and gallery sections
- `Dialog` component (src/components/ui/dialog.tsx): For confirmation dialogs (delete, upload)
- `Button`, `Input`, `Label`, `Select`, `Textarea`: Standard form elements available
- Supabase client already configured (src/lib/supabase/): Storage uploads can use existing client

### Established Patterns
- Next.js App Router with (dashboard) layout group and server/client component split
- Supabase for auth, database, and storage — all data flows through Supabase
- Pipeline queries pattern (src/lib/pipeline/queries.ts): Server-side data fetching pattern to follow
- Activity timeline component (src/components/pipeline/activity-timeline.tsx): Pattern for engagement-scoped data display

### Integration Points
- Engagement detail page: Add images tab/section alongside existing notes and activity
- Standalone /images page: Replace placeholder at src/app/(dashboard)/images/page.tsx
- Database: `engagement_images` table already exists with storage_path, filename, tags[], uploaded_by, taken_at
- Sidebar nav (src/components/sidebar-nav.tsx): /images route already in navigation

</code_context>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 03-image-management*
*Context gathered: 2026-03-05*
