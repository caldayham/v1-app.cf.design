-- Add type column to engagement_notes for timeline event classification
ALTER TABLE engagement_notes ADD COLUMN type TEXT NOT NULL DEFAULT 'note';
-- Add metadata column for structured event data (e.g., old_stage/new_stage for stage changes)
ALTER TABLE engagement_notes ADD COLUMN metadata JSONB DEFAULT NULL;
