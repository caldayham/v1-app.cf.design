# Plan 05-03 Summary

**Status:** Complete
**Duration:** ~5 minutes

## What was built
- Block wrapper with drag handle (GripVertical) and three-dot menu (delete, duplicate, change type)
- Sortable block list using @dnd-kit/react DragDropProvider + useSortable
- Editor toolbar with block type buttons and save status indicator
- Inline '+' add button between blocks with block type picker
- Main case study editor component orchestrating state, auto-save, and image picker

## Key files created
- `src/components/case-studies/block-wrapper.tsx` — Sortable wrapper with drag handle + context menu
- `src/components/case-studies/block-list.tsx` — DragDropProvider-wrapped sortable block list
- `src/components/case-studies/editor-toolbar.tsx` — Toolbar with add buttons, save indicator, preview link
- `src/components/case-studies/block-add-button.tsx` — Inline '+' button with type picker popover
- `src/components/case-studies/case-study-editor.tsx` — Main editor with state management, auto-save, image picker

## Decisions
- Used `handleRef` from useSortable to restrict drag initiation to grip handle only
- Block type change creates fresh block with new defaults (doesn't attempt content conversion)
- Auto-save debounce set to 2000ms with version tracking
- Image picker integrated directly into editor component

## Self-Check: PASSED
