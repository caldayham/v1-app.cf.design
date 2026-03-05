# Phase 5: Case Study Builder - Context

**Gathered:** 2026-03-05
**Status:** Ready for planning

<domain>
## Phase Boundary

Admin can compose a structured case study from blocks, selecting images from the linked engagement's photo library, and save it as a draft. Block types: title/heading (H1-H3), body text (bold, underline, links), image with caption, quote/blockquote, container/columns (2-column layout). Publishing workflow is Phase 6.

</domain>

<decisions>
## Implementation Decisions

### Editor experience
- Simple toolbar at top with block-type buttons and formatting options (not Notion-style slash commands)
- Moderate text formatting: bold, underline, links, italic, strikethrough, bullet/numbered lists
- Toolbar for adding block types + inline '+' button between blocks on hover
- 2-column container blocks support nested blocks of any type inside each column (text, image, quote)
- Inline editing — click directly into blocks to type, always-live content
- Contextual placeholder text per block type (e.g., "Write your story..." for body, "Add a quote..." for quotes)

### Block management
- Drag handle (grip icon) on left side of each block for reordering
- Blue drop-line indicator shows where the block will land during drag
- Three-dot hover menu next to drag handle for block actions: delete, duplicate, change type

### Image picker
- Modal gallery dialog opens when adding/editing an image block
- Reuses existing ImageGallery component with tag filtering
- Multi-select supported — selecting multiple images creates separate image blocks inserted sequentially
- Optional caption text field below each image block
- Only browse/select from photos already uploaded to the linked engagement (no upload from editor)

### Draft & preview
- Auto-save with debounce (~2 seconds of inactivity) and "Saved" indicator in toolbar
- Full-page preview mode — click "Preview" to see rendered version, "Back to editor" to return
- JSONB versioning happens automatically behind the scenes on each save (no version history UI)
- Case studies list page shows status cards: title, linked engagement, status badge (Draft), last edited date, thumbnail

### Claude's Discretion
- Rich text editor library choice (Tiptap, Slate, etc.)
- Drag-and-drop library choice (dnd-kit, @hello-pangea/dnd, etc.)
- Exact debounce timing and save indicator behavior
- Loading states and skeleton designs
- Error handling patterns
- Exact toolbar layout and icon choices
- JSONB schema structure for block content

</decisions>

<specifics>
## Specific Ideas

No specific requirements — open to standard approaches

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `ImageGallery` (src/components/images/image-gallery.tsx): Virtualized grid with tag filtering, selection, lightbox — reuse in modal picker
- `ImageThumbnail` (src/components/images/image-thumbnail.tsx): Thumbnail rendering with selection state
- `TagFilter` (src/components/images/tag-filter.tsx): Image tag filter chips
- `Card` (src/components/ui/card.tsx): Card component for case study list cards
- `Dialog` (src/components/ui/dialog.tsx): Modal dialog for image picker
- `getEngagementImages()` (src/lib/images/queries.ts): Query images by engagement ID with tag filtering

### Established Patterns
- Server components with Supabase server client for data fetching
- Client components ("use client") for interactive features
- Tailwind CSS for all styling
- `@tanstack/react-virtual` for virtualized lists (already a dependency)
- Lucide icons throughout the app

### Integration Points
- Case studies route: `src/app/(dashboard)/case-studies/page.tsx` (placeholder exists)
- Sidebar nav already includes "Case Studies" link with FileText icon
- Engagement images table: `engagement_images` with tags, taken_at, engagement_id
- Supabase JSONB storage for block content (new table needed)

</code_context>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 05-case-study-builder*
*Context gathered: 2026-03-05*
