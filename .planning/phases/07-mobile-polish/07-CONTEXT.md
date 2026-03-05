# Phase 7: Mobile Polish - Context

**Gathered:** 2026-03-05
**Status:** Ready for planning

<domain>
## Phase Boundary

Every primary workflow (logging photos, notes, and transactions from a job site) is frictionless on a mobile phone. This is a hardening pass across all existing features — no new capabilities, just mobile UX improvements to what's already built.

</domain>

<decisions>
## Implementation Decisions

### Kanban board on mobile
- Replace kanban columns with a filterable list view on mobile (grouped by stage, tap to expand/collapse)
- No drag-and-drop on mobile — use an alternative move mechanism (Claude's discretion on exact interaction)
- Stage filter pills and card tap behavior are Claude's discretion

### Engagement detail layout
- Layout stacking approach on mobile is Claude's discretion — prioritize the workflow of quickly adding a note or photo from a job site
- Stage selector format on mobile is Claude's discretion
- Note input should be a sticky bottom bar on mobile — always accessible without scrolling, like a chat input
- Stage history visibility on mobile is Claude's discretion

### Photo capture from phone
- Mobile upload experience should work with phone camera and photo library (Claude's discretion on button arrangement)
- Drag-and-drop zone adaptation for mobile is Claude's discretion
- Tag selection and upload progress display on mobile are Claude's discretion

### Forms & touch targets
- Dialog/form format on mobile is Claude's discretion (full-screen sheet vs dialog)
- Touch target minimum sizing is Claude's discretion
- Create engagement form simplification for mobile is Claude's discretion
- Navigation pattern (hamburger vs bottom nav) is Claude's discretion

### Claude's Discretion
Claude has broad flexibility on this phase. The user trusts Claude to make mobile UX decisions based on:
- Apple HIG and Material Design touch target guidelines
- Existing component patterns in the codebase
- Common mobile CRM/field-worker app patterns
- The primary use case: construction workers logging photos, notes, and transactions on-site from their phones

Key locked decision: Note input on engagement detail must be a sticky bottom bar on mobile.
Key locked decision: Kanban must use a list fallback on mobile (not columns).

</decisions>

<specifics>
## Specific Ideas

- Note input should feel like a chat input bar — always visible at the bottom, tap to expand
- Kanban list view should be filterable by stage with expandable/collapsible groups
- The primary mobile persona is a construction worker on a job site — speed and simplicity matter more than information density

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `sidebar.tsx`: Already has mobile hamburger toggle with overlay — functional but could be enhanced
- `sidebar-nav.tsx`: Has `onNavigate` callback that closes mobile menu on navigation
- `ui/dialog.tsx`: Used for transaction form and create engagement — already has `sm:max-w-md` responsive class
- `ui/button.tsx`, `ui/input.tsx`, `ui/select.tsx`: Base components that need mobile touch target review
- `upload-zone.tsx`: Has file input with `accept="image/*"` and `multiple` — needs `capture` attribute for mobile camera
- `kanban-board.tsx`: Uses `@dnd-kit/react` with `overflow-x-auto` — needs list fallback on mobile

### Established Patterns
- Tailwind CSS with responsive prefixes (`lg:`, `sm:`) — already used for sidebar and layout
- Dashboard layout uses `p-6 lg:p-8` — minimal responsive adjustment currently
- Dialogs use shadcn/ui pattern with DialogContent
- Server actions with `useTransition` for optimistic updates

### Integration Points
- `layout.tsx`: Dashboard layout where responsive breakpoints are set (`flex h-screen`, sidebar + main)
- `engagement-detail.tsx`: Fixed `w-80` sidebar + flex main area — needs responsive stacking
- `kanban-board.tsx`: Column layout with DragDropProvider — needs conditional rendering for mobile
- `upload-zone.tsx`: Drag/drop handlers need mobile alternative
- All form dialogs: Need mobile-appropriate sizing

</code_context>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 07-mobile-polish*
*Context gathered: 2026-03-05*
