# Plan 02-02 Summary: Kanban Board with Drag-and-Drop

**Status:** Complete
**Duration:** ~5 minutes
**Commit:** 8bef670

## What was built
- Installed `@dnd-kit/react` and `@dnd-kit/dom` for React 19 compatible drag-and-drop
- Pipeline page (Server Component) fetches engagements and passes to Kanban board
- KanbanBoard client component with DragDropProvider, useOptimistic for instant drag feedback
- KanbanColumn with useDroppable, color-coded headers, count badges, empty states
- KanbanCard with useSortable, client name, project type, staleness badge (neutral/amber/red), click-to-navigate
- Stage filter bar with toggle buttons for showing/hiding columns

## Key decisions
- Used inline event type for handleDragEnd instead of importing DragEndEvent (the @dnd-kit/react v0.3.2 callback signature is `(event, manager)` not a standalone event type)
- Cards use useSortable with `group` param set to stage name for cross-column sorting

## Key files
- `src/app/(dashboard)/pipeline/page.tsx` — server component data fetch
- `src/components/pipeline/kanban-board.tsx` — board with DnD + optimistic + filters
- `src/components/pipeline/kanban-column.tsx` — droppable column
- `src/components/pipeline/kanban-card.tsx` — draggable card

## Self-Check: PASSED
- [x] @dnd-kit/react and @dnd-kit/dom in package.json
- [x] 6 pipeline stages with colored column headers
- [x] Cards show client name, project type, days-in-stage with staleness colors
- [x] Drag-and-drop with optimistic updates
- [x] Stage filter toggles
- [x] Card click navigates to /pipeline/[id]
- [x] TypeScript compiles without errors
