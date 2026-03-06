---
plan: 06-04
phase: 06-publishing
status: complete
started: 2026-03-05
completed: 2026-03-05
---

# Plan 06-04: Admin UI Updates — Summary

## What was built
- PublishButton component with confirmation dialog (publish/unpublish flows), loading states, and toast notifications
- Updated EditorToolbar with PublishButton between save indicator and Preview link
- Updated CaseStudyEditor to pass status and immediate save function to toolbar
- Updated CaseStudyCard to show "Published {date}" for published studies instead of "Edited {date}"

## Key decisions
- Toast implemented inline (no external library) — fixed-position div at bottom-right, auto-dismiss after 5 seconds
- Publish button styled as primary (blue) for drafts, outline for published studies
- Unpublish uses destructive (red) variant in confirmation dialog
- Auto-save uses immediate save (not debounced) before publish to ensure no stale content
- Published timestamp on cards uses toLocaleDateString for consistent formatting

## Key files

### Created
- `src/components/case-studies/publish-button.tsx` — PublishButton with dialog + toast

### Modified
- `src/components/case-studies/editor-toolbar.tsx` — Added PublishButton, new status/onSave props
- `src/components/case-studies/case-study-editor.tsx` — Added status state, immediate save, passes to toolbar
- `src/components/case-studies/case-study-card.tsx` — Shows published date for published studies

## Self-Check: PASSED
- [x] All tasks executed
- [x] Each task committed individually
- [x] TypeScript compiles without errors
- [x] Publish button in toolbar next to Preview
- [x] Confirmation dialog before publish/unpublish
- [x] Toast notification after success
- [x] Status badges already existed on cards
- [x] Published timestamp shown on cards
