# Phase 5: Case Study Builder - Research

**Researched:** 2026-03-05
**Domain:** Rich text block editor, drag-and-drop reordering, image picker, JSONB persistence
**Confidence:** HIGH

## Summary

Phase 5 builds a block-based case study editor where admins compose content from typed blocks (heading, body, image, quote, columns), reorder them via drag-and-drop, pick images from the linked engagement's photo library, auto-save drafts, and preview before publishing. The project already has `@dnd-kit/react` v0.3.2 installed and used in the Kanban board, and the `case_studies` table exists with JSONB `content` column.

Tiptap v2.10+ is the recommended rich text editor library. It supports React 19 in its core packages, provides built-in extensions for all needed block types (heading, image, blockquote), native JSON serialization for JSONB storage, and React node views for custom block rendering. The columns/container block type requires a custom Tiptap node or a simpler approach of managing blocks at the application level rather than inside Tiptap.

**Primary recommendation:** Use Tiptap for inline rich text editing within body/quote blocks, but manage the top-level block list (add, reorder, delete) at the React component level with @dnd-kit. This hybrid approach avoids fighting Tiptap's document model for drag-and-drop reordering and column layouts while leveraging Tiptap's excellent inline editing capabilities.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Simple toolbar at top with block-type buttons and formatting options (not Notion-style slash commands)
- Moderate text formatting: bold, underline, links, italic, strikethrough, bullet/numbered lists
- Toolbar for adding block types + inline '+' button between blocks on hover
- 2-column container blocks support nested blocks of any type inside each column (text, image, quote)
- Inline editing — click directly into blocks to type, always-live content
- Contextual placeholder text per block type (e.g., "Write your story..." for body, "Add a quote..." for quotes)
- Drag handle (grip icon) on left side of each block for reordering
- Blue drop-line indicator shows where the block will land during drag
- Three-dot hover menu next to drag handle for block actions: delete, duplicate, change type
- Modal gallery dialog opens when adding/editing an image block
- Reuses existing ImageGallery component with tag filtering
- Multi-select supported — selecting multiple images creates separate image blocks inserted sequentially
- Optional caption text field below each image block
- Only browse/select from photos already uploaded to the linked engagement (no upload from editor)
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

### Deferred Ideas (OUT OF SCOPE)
- None — discussion stayed within phase scope
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| CSED-01 | Admin can create a new case study linked to an engagement | Existing `case_studies` table with `engagement_id` FK; Server Action for creation |
| CSED-02 | Editor supports block types: title/heading (H1-H3), body text (bold, underline, links), image with caption, quote/blockquote, container/columns (2-column layout) | Tiptap extensions for Heading, Image, Blockquote; StarterKit for body text; custom ColumnBlock React component |
| CSED-03 | Admin can drag-and-drop to reorder blocks | @dnd-kit/react v0.3.2 already installed; use Sortable from @dnd-kit/dom |
| CSED-04 | Image blocks suggest photos from the linked engagement's uploaded images | Existing `getEngagementImages()` query and `ImageGallery` component; wrap in Dialog for modal picker |
| CSED-05 | Admin can save a case study as draft | Auto-save with debounce via Server Action; JSONB content column in `case_studies` table |
| CSED-06 | Admin can preview the case study before publishing | Full-page preview route or modal rendering JSONB blocks to styled HTML |
| CSED-07 | Block content stored as versioned JSONB in Supabase | `content JSONB` column exists; version number incremented on each save |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @tiptap/react | ^2.10 | Rich text editing within blocks | React 19 compatible, native JSON output, extensive extension ecosystem |
| @tiptap/starter-kit | ^2.10 | Base extensions (bold, italic, lists, etc.) | Bundles all common formatting extensions |
| @tiptap/pm | ^2.10 | ProseMirror dependencies | Required peer dependency for Tiptap |
| @dnd-kit/react | 0.3.2 | Drag-and-drop block reordering | Already installed, used in Kanban board |
| @dnd-kit/dom | 0.3.2 | Sortable primitives | Already installed as dependency of @dnd-kit/react |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @tiptap/extension-image | ^2.10 | Image node in editor | For image blocks with captions |
| @tiptap/extension-link | ^2.10 | Link formatting | For inline links in body text |
| @tiptap/extension-placeholder | ^2.10 | Placeholder text per block | "Write your story..." contextual hints |
| @tiptap/extension-underline | ^2.10 | Underline formatting | User requested underline support |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Tiptap | Slate.js | Slate is lower-level, more flexible but requires more boilerplate; Tiptap has better extension ecosystem |
| Tiptap | BlockNote | BlockNote has React 19 peer dep conflicts (noted in STATE.md as risk); Tiptap core is compatible |
| @dnd-kit | @hello-pangea/dnd | Already have @dnd-kit installed and patterns established in Kanban |

**Installation:**
```bash
npm install @tiptap/react @tiptap/pm @tiptap/starter-kit @tiptap/extension-image @tiptap/extension-link @tiptap/extension-placeholder @tiptap/extension-underline
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── app/(dashboard)/case-studies/
│   ├── page.tsx                    # Case studies list (server component)
│   ├── new/page.tsx                # Create new case study
│   ├── [id]/
│   │   ├── page.tsx                # Editor page (server component wrapper)
│   │   └── preview/page.tsx        # Full-page preview
│   └── actions.ts                  # Server Actions for CRUD + auto-save
├── components/case-studies/
│   ├── case-study-editor.tsx       # Main editor client component
│   ├── block-list.tsx              # Sortable block list with dnd-kit
│   ├── block-wrapper.tsx           # Drag handle + menu wrapper per block
│   ├── blocks/
│   │   ├── heading-block.tsx       # H1-H3 heading block
│   │   ├── body-block.tsx          # Rich text body (Tiptap instance)
│   │   ├── image-block.tsx         # Image with caption
│   │   ├── quote-block.tsx         # Blockquote block
│   │   └── column-block.tsx        # 2-column container with nested blocks
│   ├── editor-toolbar.tsx          # Top toolbar (block types + formatting)
│   ├── image-picker-dialog.tsx     # Modal wrapping ImageGallery
│   ├── case-study-card.tsx         # List page card
│   ├── case-study-preview.tsx      # Preview renderer
│   └── block-add-button.tsx        # Inline '+' button between blocks
├── lib/case-studies/
│   ├── queries.ts                  # Server-side queries
│   ├── types.ts                    # Block types, JSONB schema
│   └── block-utils.ts             # Block manipulation helpers
└── types/
    └── case-studies.ts             # Shared types
```

### Pattern 1: Hybrid Editor Architecture (Application-level blocks + Tiptap inline editing)
**What:** Manage the block list (add, reorder, delete, type) at the React component level. Each text-based block (body, quote) contains its own Tiptap editor instance for inline rich text editing. Image and column blocks are pure React components.
**When to use:** When you need block-level drag-and-drop reordering combined with rich text editing inside blocks.
**Example:**
```typescript
// Block type definition
type BlockType = 'heading' | 'body' | 'image' | 'quote' | 'columns';

interface Block {
  id: string;
  type: BlockType;
  content: Record<string, unknown>; // Type-specific content
  order: number;
}

// Each body block gets its own Tiptap instance
function BodyBlock({ block, onChange }: BlockProps) {
  const editor = useEditor({
    extensions: [StarterKit, Underline, Link, Placeholder.configure({
      placeholder: 'Write your story...',
    })],
    content: block.content.richText,
    onUpdate: ({ editor }) => {
      onChange({ ...block, content: { richText: editor.getJSON() } });
    },
  });
  return <EditorContent editor={editor} />;
}
```

### Pattern 2: JSONB Content Schema with Version Tracking
**What:** Store blocks as a versioned JSONB document. Increment version on each save. No separate version table needed since the requirement is just behind-the-scenes versioning, not version history UI.
**When to use:** Every auto-save and manual save operation.
**Example:**
```typescript
interface CaseStudyContent {
  version: number;
  blocks: Block[];
}

// On save, increment version
const updatedContent: CaseStudyContent = {
  version: currentContent.version + 1,
  blocks: currentBlocks,
};
```

### Pattern 3: Auto-save with Debounce
**What:** Debounce content changes and auto-save via Server Action. Show save indicator in toolbar.
**When to use:** Any block content change (text edit, block add/remove/reorder).
**Example:**
```typescript
// Debounced save with status tracking
const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');
const saveTimeoutRef = useRef<NodeJS.Timeout>();

function handleBlockChange(updatedBlocks: Block[]) {
  setBlocks(updatedBlocks);
  setSaveStatus('unsaved');

  clearTimeout(saveTimeoutRef.current);
  saveTimeoutRef.current = setTimeout(async () => {
    setSaveStatus('saving');
    await saveCaseStudy(caseStudyId, { version: version + 1, blocks: updatedBlocks });
    setSaveStatus('saved');
  }, 2000);
}
```

### Pattern 4: Block Reordering with @dnd-kit
**What:** Use @dnd-kit/react Sortable for vertical block list reordering.
**When to use:** Drag handle on each block enables reordering.
**Example:**
```typescript
import { DragDropProvider } from '@dnd-kit/react';
import { useSortable } from '@dnd-kit/react/sortable';

function SortableBlock({ block, index }: { block: Block; index: number }) {
  const { ref, isDragSource } = useSortable({ id: block.id, index });
  return (
    <div ref={ref} style={{ opacity: isDragSource ? 0.5 : 1 }}>
      <BlockWrapper block={block} />
    </div>
  );
}
```

### Anti-Patterns to Avoid
- **Single Tiptap instance for entire document:** Fighting Tiptap's document model for custom block reordering and column layouts. Keep Tiptap contained to text blocks.
- **Storing HTML instead of JSON:** Tiptap's `getJSON()` output is the canonical format. Never store `getHTML()` — it loses semantic structure.
- **Uncontrolled Tiptap state:** Always sync Tiptap content back to React state via `onUpdate`. The React block array is the source of truth.
- **Creating many editor instances on mount:** Lazy-initialize Tiptap editors. Only create instances for blocks currently visible or being edited.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Rich text editing | Custom contentEditable wrapper | Tiptap + StarterKit | Selection, undo/redo, paste handling, IME support |
| Drag-and-drop sorting | Custom drag event handlers | @dnd-kit Sortable | Accessibility, touch support, keyboard navigation |
| Image optimization | Manual resize/compression | Existing `browser-image-compression` (already installed) | Already solved in image upload pipeline |
| Debounce | Custom setTimeout wrapper | Simple setTimeout with ref (pattern above) | Lightweight, no additional dependency needed |
| Slug generation | Custom string manipulation | Simple regex-based slugify function | Low complexity, no library needed |

**Key insight:** The complexity in this phase is in the orchestration (block management, save flow, preview rendering) not in individual primitives. Use Tiptap for text editing and @dnd-kit for reordering — focus effort on the block management layer that connects them.

## Common Pitfalls

### Pitfall 1: Multiple Tiptap Editor Instance Performance
**What goes wrong:** Creating a Tiptap editor for every block on mount causes slow initial load with many blocks.
**Why it happens:** Each Tiptap instance initializes ProseMirror, which has measurable overhead.
**How to avoid:** Lazy-initialize editors only when a block is focused/clicked. Use a simple text renderer for unfocused body/quote blocks, swap to Tiptap editor on focus.
**Warning signs:** Noticeable delay when loading a case study with 20+ blocks.

### Pitfall 2: Tiptap Pro Extension React 19 Incompatibility
**What goes wrong:** Some Tiptap Pro extensions (e.g., drag-handle) depend on archived tippyjs-react which is not React 19 compatible.
**Why it happens:** tippyjs-react was archived without React 19 update.
**How to avoid:** Only use open-source Tiptap extensions. The project manages drag-and-drop at the application level with @dnd-kit, so Tiptap's drag-handle extension is not needed.
**Warning signs:** "Accessing element.ref was removed in React 19" errors.

### Pitfall 3: Lost Content on Block Type Change
**What goes wrong:** Changing a block's type (e.g., body -> quote) loses the text content.
**Why it happens:** Different block types may store content in different formats.
**How to avoid:** When changing between text-based types (body, quote, heading), preserve the text content. Extract plain text from Tiptap JSON and re-wrap in new block format.
**Warning signs:** User changes block type and text disappears.

### Pitfall 4: Auto-save Race Conditions
**What goes wrong:** Multiple rapid saves create race conditions where an older save overwrites a newer one.
**Why it happens:** Debounced saves fire asynchronously; network latency varies.
**How to avoid:** Use the version number as an optimistic lock. Each save increments version; server rejects saves with stale versions. Or simply ensure only one save is in-flight at a time.
**Warning signs:** Content appears to "revert" after rapid editing.

### Pitfall 5: @dnd-kit onDragEnd Source/Target Confusion
**What goes wrong:** In older versions of @dnd-kit/react, onDragEnd reports same source and target.
**Why it happens:** Known issue in early versions, resolved by v0.3.x.
**How to avoid:** Use `source.sortable.initialIndex` and `source.sortable.index` to detect position changes. Use `isSortable` type guard from `@dnd-kit/react/sortable`.
**Warning signs:** Blocks don't visually reorder after drop.

## Code Examples

### Creating a New Case Study (Server Action)
```typescript
// src/app/(dashboard)/case-studies/actions.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export async function createCaseStudy(engagementId: string, title: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  // Get user profile for created_by
  const { data: profile } = await supabase
    .from('users')
    .select('id')
    .eq('auth_id', user.id)
    .single();

  const { data, error } = await supabase
    .from('case_studies')
    .insert({
      engagement_id: engagementId,
      title,
      content: { version: 1, blocks: [] },
      status: 'draft',
      created_by: profile!.id,
    })
    .select('id')
    .single();

  if (error) throw error;
  redirect(`/case-studies/${data.id}`);
}
```

### Auto-Save Server Action
```typescript
export async function saveCaseStudyContent(
  caseStudyId: string,
  content: { version: number; blocks: Block[] }
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from('case_studies')
    .update({ content, updated_at: new Date().toISOString() })
    .eq('id', caseStudyId);

  if (error) throw error;
  return { success: true };
}
```

### Image Picker Dialog (reusing ImageGallery)
```typescript
// src/components/case-studies/image-picker-dialog.tsx
'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ImageGallery } from '@/components/images/image-gallery';
import type { EngagementImage } from '@/types/images';

interface ImagePickerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  engagementId: string;
  images: EngagementImage[];
  onSelect: (images: EngagementImage[]) => void;
}

export function ImagePickerDialog({
  open, onOpenChange, engagementId, images, onSelect,
}: ImagePickerDialogProps) {
  // Leverage existing ImageGallery with selection mode
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>Select Images</DialogTitle>
        </DialogHeader>
        <ImageGallery
          images={images}
          selectionMode
          onSelectionConfirm={(selected) => {
            onSelect(selected);
            onOpenChange(false);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Draft.js for React rich text | Tiptap/ProseMirror | 2022-2023 | Draft.js is archived; Tiptap is the standard |
| react-beautiful-dnd | @dnd-kit | 2023 | react-beautiful-dnd deprecated; @dnd-kit is successor |
| HTML string storage | JSONB document storage | Ongoing | JSONB preserves structure, enables queries, versioning |
| @dnd-kit core (v1.x) | @dnd-kit/react (v0.3.x) | 2024-2025 | New API with DragDropProvider, simpler hook-based approach |

**Deprecated/outdated:**
- Draft.js: Archived by Meta, no React 19 support
- react-beautiful-dnd: Deprecated, replaced by @hello-pangea/dnd fork
- BlockNote: Has React 19 peer dependency conflicts (as noted in STATE.md)

## Open Questions

1. **Column block nesting depth**
   - What we know: User wants 2-column containers that can hold any block type inside each column
   - What's unclear: Whether columns can be nested inside columns (columns within columns)
   - Recommendation: Limit to single-level nesting — columns cannot contain other column blocks. This avoids recursive complexity while meeting the stated requirement.

2. **ImageGallery selection mode**
   - What we know: Existing ImageGallery component has selection state via ImageThumbnail
   - What's unclear: Whether it has a "confirm selection" button or just individual toggle
   - Recommendation: Check existing ImageGallery props; may need to add a "Done" button for multi-select confirmation in modal context.

## Sources

### Primary (HIGH confidence)
- Tiptap official docs (tiptap.dev/docs) - React setup, extensions, persistence, node views
- @dnd-kit GitHub (github.com/clauderic/dnd-kit) - Issue #1564, #1664 confirming sortable API for v0.3.x
- Project codebase - existing dnd-kit usage in kanban-board.tsx, ImageGallery component, case_studies schema

### Secondary (MEDIUM confidence)
- Tiptap GitHub discussions #5816, #5876 - React 19 compatibility status
- npm @tiptap/react - version and peer dependency information

### Tertiary (LOW confidence)
- Community column extensions for Tiptap (topo-io/tiptap-extensions) - may not be maintained; custom approach recommended

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Tiptap is well-documented, @dnd-kit already in project
- Architecture: HIGH - hybrid approach (React blocks + Tiptap inline) is well-established pattern
- Pitfalls: HIGH - based on documented GitHub issues and known React 19 constraints

**Research date:** 2026-03-05
**Valid until:** 2026-04-05 (30 days — stable ecosystem)
