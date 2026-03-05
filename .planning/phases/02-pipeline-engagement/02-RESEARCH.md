# Phase 2: Pipeline & Engagement - Research

**Researched:** 2026-03-04
**Domain:** Kanban board with drag-and-drop, engagement detail pages, Supabase data layer
**Confidence:** HIGH

## Summary

Phase 2 builds the primary daily workflow: a Kanban board for pipeline management and detail pages for individual engagements. The existing codebase (Next.js 16.1.6, React 19.2.3, Supabase, shadcn/ui, Tailwind v4) provides a solid foundation. The database schema is already typed with all needed tables (engagements, contacts, engagement_notes), and placeholder routes exist at `/pipeline`.

The key technical decisions are: (1) use `@dnd-kit/react` v0.3.2 for drag-and-drop — it's the new React-first package from dnd-kit with explicit React 18/19 peer dependency support, hooks-based API (useDraggable, useDroppable, useSortable), and zero legacy baggage; (2) use React 19's `useOptimistic` hook for instant stage-change feedback on drag; (3) use Server Actions for all mutations (create engagement, add note, update stage, edit contact) and Server Components for initial data fetching; (4) use Next.js dynamic route `/pipeline/[id]` for engagement detail pages.

**Primary recommendation:** Install `@dnd-kit/react` + `@dnd-kit/dom`, build all mutations as Server Actions with `useOptimistic` for instant UI, and keep the Kanban as a client component fed by a server component data layer.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Compact cards: client name, project type, days-in-stage badge
- Stage color coding via colored column headers (cards stay neutral)
- Days-in-stage badge with color shift: neutral → amber (>14d) → red (>30d) for staleness signals
- Pipeline scale target: 10-25 active engagements across all stages
- Quick modal dialog overlaying the Kanban board for engagement creation
- Required fields: client name, contact name
- Optional fields: project type (dropdown), phone, email
- Predefined project type list (Kitchen Remodel, Bathroom Remodel, Addition, Full Renovation, New Build, Outdoor/Landscape, Commercial)
- New engagements always land in "Interest" stage
- Address field on detail page only — keep creation fast (under 30 seconds)
- Sidebar + main layout: left sidebar with contact info and stage history, main area with activity timeline and note input
- Click Kanban card to navigate directly to /pipeline/[id] detail page
- Inline-editable contact fields (click to edit, pencil icon on hover)
- Stage selector on detail page (dropdown) in addition to Kanban drag — both methods work
- Icon + color per event type: Note = pencil/blue, Stage change = arrow/green, Upload = camera/purple, Transaction = dollar/amber
- Events grouped by date: "Today", "Yesterday", "Mar 1", etc.
- Add-note input at top of timeline (write at top, history flows down)
- Plain text notes only — no formatting, no markdown

### Claude's Discretion
- Exact card spacing and shadow treatment
- Column header styling and stage color palette
- Loading states and skeleton designs
- Error state handling
- Responsive behavior (Phase 7 handles mobile polish, but basic usability should work)
- Drag handle vs full-card drag gesture implementation
- Empty column placeholder text
- Timeline pagination/infinite scroll for long histories

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed within phase scope
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| PIPE-01 | User can view all engagements as a Kanban board organized by 6 stages | @dnd-kit/react DragDropProvider + useDroppable per column, Server Component data fetch |
| PIPE-02 | User can create a new engagement with client name and contact info | Server Action with modal form, shadcn Dialog + Input components |
| PIPE-03 | User can drag an engagement card between stages to advance or revert it | useSortable + useDraggable from @dnd-kit/react, useOptimistic for instant update |
| PIPE-04 | Engagement cards show client name, project type, days in stage, and last activity | Computed days-in-stage from updated_at, color-coded badge |
| PIPE-05 | User can filter engagements by stage | Client-side filter on already-loaded data (10-25 engagements) |
| ENGD-01 | User can view a detail page for any engagement with all linked data | /pipeline/[id] dynamic route, Server Component with parallel Supabase queries |
| ENGD-02 | Detail page shows auto-generated timeline of all activity | Union query across engagement_notes + stage changes, grouped by date |
| ENGD-03 | User can view and edit client information | Inline-editable fields with Server Action mutations |
| ENGD-04 | User can add timestamped notes to an engagement | Server Action + useOptimistic for instant note appearance |
| ENGD-05 | Detail page shows stage progression history with dates | Stage change events in timeline, dedicated sidebar section |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @dnd-kit/react | 0.3.2 | React drag-and-drop hooks | New React-first package, explicit React 19 peer dep support, hooks-based API |
| @dnd-kit/dom | 0.3.2 | DOM utilities for dnd-kit | Required peer of @dnd-kit/react |
| next | 16.1.6 | Framework | Already installed, App Router with Server Components + Server Actions |
| react | 19.2.3 | UI library | Already installed, useOptimistic hook for instant UI |
| @supabase/ssr | ^0.9.0 | Supabase server/client | Already installed, typed database access |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| shadcn/ui Dialog | (already available) | Modal for engagement creation | Quick-add engagement overlay |
| shadcn/ui Select | (add if needed) | Dropdown for project type, stage selector | Form inputs on creation modal and detail page |
| shadcn/ui Textarea | (add if needed) | Note input | Timeline note entry |
| lucide-react | ^0.577.0 | Icons | Already installed — Pencil, ArrowRight, Camera, DollarSign for timeline events |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| @dnd-kit/react | @dnd-kit/core + @dnd-kit/sortable | Legacy packages, still work with React 19 but older API patterns |
| @dnd-kit/react | @hello-pangea/dnd | Fork of react-beautiful-dnd, React 19 support unclear, render-props API |
| @dnd-kit/react | pragmatic-drag-and-drop | Atlassian's new lib, headless but more boilerplate |
| useOptimistic | React Query / SWR | Overkill for 10-25 item dataset, adds dependency |

**Installation:**
```bash
npm install @dnd-kit/react @dnd-kit/dom
npx shadcn@latest add dialog select textarea
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── app/(dashboard)/pipeline/
│   ├── page.tsx              # Server Component: fetch engagements, render KanbanBoard
│   ├── [id]/
│   │   └── page.tsx          # Server Component: fetch engagement detail + timeline
│   └── actions.ts            # Server Actions: createEngagement, updateStage, addNote, updateContact
├── components/pipeline/
│   ├── kanban-board.tsx       # Client Component: DragDropProvider, columns, drag logic
│   ├── kanban-column.tsx      # Client Component: useDroppable column
│   ├── kanban-card.tsx        # Client Component: useDraggable card
│   ├── create-engagement-dialog.tsx  # Client Component: modal form
│   ├── engagement-detail.tsx  # Client Component: sidebar + timeline layout
│   ├── activity-timeline.tsx  # Client Component: grouped events display
│   ├── note-input.tsx         # Client Component: add-note form
│   ├── contact-editor.tsx     # Client Component: inline-editable contact fields
│   └── stage-selector.tsx     # Client Component: dropdown stage changer
└── lib/
    └── pipeline/
        └── queries.ts         # Server-only: Supabase query functions
```

### Pattern 1: Server Component Data Fetch → Client Kanban
**What:** Server Component fetches all engagements, passes as props to Client Component Kanban board
**When to use:** Page-level data loading (pipeline page, detail page)
**Example:**
```typescript
// app/(dashboard)/pipeline/page.tsx (Server Component)
import { createClient } from "@/lib/supabase/server";
import { KanbanBoard } from "@/components/pipeline/kanban-board";

export default async function PipelinePage() {
  const supabase = await createClient();
  const { data: engagements } = await supabase
    .from("engagements")
    .select("*, contacts(*)")
    .order("updated_at", { ascending: false });

  return <KanbanBoard engagements={engagements ?? []} />;
}
```

### Pattern 2: useOptimistic for Instant Drag Updates
**What:** React 19's useOptimistic hook to immediately update UI on drag, then persist via Server Action
**When to use:** Any mutation that should feel instant (stage change, note add)
**Example:**
```typescript
// Inside KanbanBoard client component
const [optimisticEngagements, setOptimistic] = useOptimistic(
  engagements,
  (current, update: { id: string; stage: EngagementStage }) =>
    current.map(e => e.id === update.id ? { ...e, stage: update.stage } : e)
);

async function handleDragEnd(engagementId: string, newStage: EngagementStage) {
  startTransition(() => {
    setOptimistic({ id: engagementId, stage: newStage });
  });
  await updateEngagementStage(engagementId, newStage);
}
```

### Pattern 3: Server Actions for All Mutations
**What:** Define mutations in a `actions.ts` file with `"use server"` directive
**When to use:** Create engagement, update stage, add note, edit contact
**Example:**
```typescript
// app/(dashboard)/pipeline/actions.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function updateEngagementStage(id: string, stage: EngagementStage) {
  const supabase = await createClient();
  await supabase
    .from("engagements")
    .update({ stage, updated_at: new Date().toISOString() })
    .eq("id", id);
  revalidatePath("/pipeline");
}
```

### Pattern 4: Days-in-Stage Computation
**What:** Calculate days since last stage change from `updated_at` field
**When to use:** Card badge display, staleness coloring
**Example:**
```typescript
function getDaysInStage(updatedAt: string): number {
  const now = new Date();
  const updated = new Date(updatedAt);
  return Math.floor((now.getTime() - updated.getTime()) / (1000 * 60 * 60 * 24));
}

function getStalenessColor(days: number): string {
  if (days > 30) return "text-red-500 bg-red-50";
  if (days > 14) return "text-amber-500 bg-amber-50";
  return "text-gray-500 bg-gray-50";
}
```

### Pattern 5: Date-Grouped Timeline
**What:** Group activity events by relative date labels
**When to use:** Detail page activity timeline
**Example:**
```typescript
function getDateLabel(date: Date): string {
  const now = new Date();
  const diff = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
```

### Anti-Patterns to Avoid
- **Client-side data fetching for initial load:** Use Server Components for SSR, not useEffect + fetch
- **Storing stage history only in `updated_at`:** Need a separate stage_changes tracking mechanism (engagement_notes table or dedicated column) so timeline shows full history
- **Custom drag implementation:** Use @dnd-kit/react — custom pointer event handling is a rewrite-causing trap
- **Optimistic state without rollback:** Always handle Server Action failure by reverting useOptimistic state

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Drag and drop | Custom pointer event listeners | @dnd-kit/react | Accessibility (keyboard DnD), touch support, collision detection, animation |
| Optimistic updates | Custom state diffing | React 19 useOptimistic | Built-in rollback, transition integration, proven pattern |
| Modal dialogs | Custom overlay/portal | shadcn/ui Dialog | Focus trap, ESC handling, overlay click, accessibility |
| Dropdown selects | Custom select menu | shadcn/ui Select | Keyboard navigation, accessibility, consistent styling |
| Date formatting | Manual date math | Native Intl.RelativeTimeFormat or simple helper | Edge cases with timezones, locale |

**Key insight:** At 10-25 engagements, the dataset is small enough that client-side filtering and sorting is fine — no need for server-side pagination, virtual scrolling, or complex caching.

## Common Pitfalls

### Pitfall 1: Stage Change Without History Tracking
**What goes wrong:** Updating `engagements.stage` without recording the change means timeline can't show stage progression history (ENGD-05)
**Why it happens:** Temptation to just update the stage column
**How to avoid:** On every stage change, also insert a row in engagement_notes with a `type` field (or use a convention like content starting with `[STAGE_CHANGE]`) to track old_stage → new_stage with timestamp
**Warning signs:** Timeline is empty when it should show stage changes

### Pitfall 2: DnD Library Renders on Server
**What goes wrong:** @dnd-kit/react uses browser APIs and must run client-side only
**Why it happens:** Next.js App Router renders Server Components by default
**How to avoid:** Mark all DnD components with `"use client"` directive. Keep the page.tsx as Server Component for data fetching, pass data as props to client Kanban component
**Warning signs:** hydration mismatch errors, "window is not defined"

### Pitfall 3: Optimistic State Drift
**What goes wrong:** Multiple rapid drag operations cause optimistic state to diverge from server state
**Why it happens:** useOptimistic state resets on revalidation, but if user drags again before revalidation completes, the base state is stale
**How to avoid:** Use `startTransition` to batch optimistic updates. The useOptimistic hook handles this correctly when used with transitions — each optimistic update layers on top
**Warning signs:** Cards "jumping back" to previous position momentarily

### Pitfall 4: Missing Contact on Engagement Creation
**What goes wrong:** Creating an engagement without also creating a contact row breaks the detail page join
**Why it happens:** Engagements and contacts are separate tables
**How to avoid:** Use a single Server Action that creates both engagement and contact in a transaction-like flow (insert engagement, get ID, insert contact with engagement_id)
**Warning signs:** Detail page shows "No contact" for newly created engagements

### Pitfall 5: N+1 Queries on Kanban Board
**What goes wrong:** Fetching engagements, then fetching contacts for each one individually
**Why it happens:** Naive data fetching without joins
**How to avoid:** Use Supabase's `select("*, contacts(*)")` to join in a single query
**Warning signs:** Slow initial page load, many network requests

### Pitfall 6: Stage Change Log Schema Gap
**What goes wrong:** The existing `engagement_notes` table only has `content` (text) — no structured `type` field to distinguish notes from stage changes
**Why it happens:** Phase 1 schema was designed for text notes only
**How to avoid:** Either: (a) add a `type` column to engagement_notes, or (b) create a dedicated `engagement_events` table, or (c) use a JSON-encoded convention in the content field. Option (a) is simplest — add a migration with `ALTER TABLE engagement_notes ADD COLUMN type TEXT DEFAULT 'note'`
**Warning signs:** Can't filter timeline by event type

## Code Examples

### @dnd-kit/react Kanban Setup
```typescript
// Source: dndkit.com React docs
"use client";

import { DragDropProvider } from "@dnd-kit/react";
import { useSortable } from "@dnd-kit/react/sortable";

function KanbanCard({ engagement }: { engagement: Engagement }) {
  const { ref } = useSortable({
    id: engagement.id,
    data: { stage: engagement.stage },
  });

  return (
    <div ref={ref}>
      {/* Card content */}
    </div>
  );
}
```

### Server Action with Revalidation
```typescript
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth/roles";

export async function createEngagement(formData: FormData) {
  const user = await requireAuth();
  const supabase = await createClient();

  const clientName = formData.get("clientName") as string;
  const contactName = formData.get("contactName") as string;

  // Create engagement
  const { data: engagement } = await supabase
    .from("engagements")
    .insert({
      client_name: clientName,
      stage: "interest",
      created_by: user.id,
    })
    .select()
    .single();

  // Create linked contact
  if (engagement) {
    await supabase.from("contacts").insert({
      engagement_id: engagement.id,
      name: contactName,
      email: formData.get("email") as string | null,
      phone: formData.get("phone") as string | null,
    });
  }

  revalidatePath("/pipeline");
}
```

### Inline-Editable Field Pattern
```typescript
"use client";

import { useState, useRef } from "react";
import { Pencil } from "lucide-react";

function InlineEdit({ value, onSave }: { value: string; onSave: (v: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  if (!editing) {
    return (
      <span className="group cursor-pointer" onClick={() => setEditing(true)}>
        {value}
        <Pencil className="ml-1 h-3 w-3 opacity-0 group-hover:opacity-100" />
      </span>
    );
  }

  return (
    <input
      ref={inputRef}
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => { onSave(draft); setEditing(false); }}
      onKeyDown={(e) => { if (e.key === "Enter") { onSave(draft); setEditing(false); } }}
      autoFocus
    />
  );
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| react-beautiful-dnd | @dnd-kit/react | 2024-2025 | react-beautiful-dnd deprecated by Atlassian, dnd-kit is the modern standard |
| @dnd-kit/core + @dnd-kit/sortable | @dnd-kit/react + @dnd-kit/dom | 2025 | New React-specific package, cleaner hooks API, explicit React 19 support |
| useEffect + fetch for data | Server Components + Server Actions | Next.js 13+ | SSR by default, no client-side waterfalls, built-in caching |
| React Query for mutations | useOptimistic + Server Actions | React 19 | Native optimistic UI without extra dependencies for small datasets |
| Custom state management | useOptimistic + startTransition | React 19 | Built-in transition batching, automatic rollback on failure |

**Deprecated/outdated:**
- react-beautiful-dnd: Deprecated by Atlassian, no React 19 support
- Client-side data fetching with useEffect: Use Server Components for initial loads
- getSession() for auth: Project standard is getUser() / getClaims()

## Open Questions

1. **Stage change tracking schema**
   - What we know: engagement_notes table exists but has no `type` column to distinguish notes from stage changes
   - What's unclear: Whether to add a `type` column to engagement_notes or create a separate events table
   - Recommendation: Add `type TEXT DEFAULT 'note'` column to engagement_notes — simplest approach, single table for timeline, filter by type for display. Add a migration in the first plan.

2. **@dnd-kit/react v0.3.2 maturity**
   - What we know: It's version 0.x, relatively new (published within last months), but dnd-kit ecosystem is well-established
   - What's unclear: Edge cases in the new API vs battle-tested @dnd-kit/core
   - Recommendation: Use @dnd-kit/react — the API is simpler, React 19 support is explicit, and if issues arise, fallback to @dnd-kit/core (same ecosystem, same author) is straightforward

## Sources

### Primary (HIGH confidence)
- npm registry — @dnd-kit/react v0.3.2 peerDependencies verified: `react@^18.0.0 || ^19.0.0`
- dndkit.com — Official docs: useDraggable, useDroppable, useSortable, DragDropProvider hooks API
- react.dev — useOptimistic hook documentation
- nextjs.org — Server Actions and Mutations documentation

### Secondary (MEDIUM confidence)
- GitHub clauderic/dnd-kit — Active maintenance, issues/discussions show React 19 compatibility work
- Various blog posts — Kanban board implementations with dnd-kit + React + shadcn/ui confirmed working pattern

### Tertiary (LOW confidence)
- @dnd-kit/react v0.3.2 is relatively new (0.x version) — API stability not fully proven at scale

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - @dnd-kit/react has explicit React 19 peer dep, all other packages already installed
- Architecture: HIGH - Server Components + Server Actions + useOptimistic is the documented Next.js pattern
- Pitfalls: HIGH - Well-known DnD and SSR pitfalls, schema gap identified from codebase analysis

**Research date:** 2026-03-04
**Valid until:** 2026-04-04 (stable ecosystem, low churn risk)
