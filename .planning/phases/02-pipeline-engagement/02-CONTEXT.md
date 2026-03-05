# Phase 2: Pipeline & Engagement - Context

**Gathered:** 2026-03-04
**Status:** Ready for planning

<domain>
## Phase Boundary

Kanban board with 6-stage drag-and-drop pipeline (Interest, Consultation, Design, Build, Publication, Integration) and full engagement detail view with activity timeline, notes, and contact editing. Creating images, financials, and case studies are separate phases.

</domain>

<decisions>
## Implementation Decisions

### Kanban card design
- Compact cards: client name, project type, days-in-stage badge
- Stage color coding via colored column headers (cards stay neutral)
- Days-in-stage badge with color shift: neutral → amber (>14d) → red (>30d) for staleness signals
- Pipeline scale target: 10-25 active engagements across all stages

### Engagement creation
- Quick modal dialog overlaying the Kanban board
- Required fields: client name, contact name
- Optional fields: project type (dropdown), phone, email
- Predefined project type list (Kitchen Remodel, Bathroom Remodel, Addition, Full Renovation, New Build, Outdoor/Landscape, Commercial)
- New engagements always land in "Interest" stage
- Address field on detail page only — keep creation fast (under 30 seconds)

### Detail page layout
- Sidebar + main layout: left sidebar with contact info and stage history, main area with activity timeline and note input
- Click Kanban card to navigate directly to /pipeline/[id] detail page
- Inline-editable contact fields (click to edit, pencil icon on hover)
- Stage selector on detail page (dropdown) in addition to Kanban drag — both methods work

### Activity timeline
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

</decisions>

<specifics>
## Specific Ideas

- 6 pipeline stages are fixed: Interest, Consultation, Design, Build, Publication, Integration
- Staleness thresholds: >14 days = amber, >30 days = red
- Note input follows the "post" pattern — input at top, feed below (like social media posting)
- Contact editing is inline, not modal — matches a fast, low-friction workflow
- Stage changes should be possible from both the board (drag) and the detail page (dropdown)

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `Card` component (shadcn/ui): Base for Kanban cards and detail page sections
- `Button`, `Input`, `Label` components (shadcn/ui): Form elements for creation modal and note input
- Lucide icons (`Kanban`, `Image`, `DollarSign`, etc.): Icon library already in use
- `EngagementStage` type: 6 stages already typed in database.ts
- `database.ts` types: Full engagement, contact, engagement_notes schemas defined

### Established Patterns
- Next.js App Router with route groups: `(dashboard)` group with layout
- Dark sidebar + light content area design
- Role-based navigation filtering (adminOnly flag pattern)
- Supabase client for data access (`src/lib/supabase/`)
- Auth utilities in `src/lib/auth/`

### Integration Points
- `/pipeline` route exists as placeholder — will be replaced with Kanban board
- `/pipeline/[id]` route needed for engagement detail pages
- Sidebar nav already has "Pipeline" link pointing to `/pipeline`
- Database tables ready: engagements, contacts, engagement_notes all typed
- `created_by` field on engagements and notes links to authenticated user

</code_context>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 02-pipeline-engagement*
*Context gathered: 2026-03-04*
