-- Update academic_calendar_logs action ENUM to include pending action types
-- Run this if you want to track pending actions separately

ALTER TABLE academic_calendar_logs 
MODIFY COLUMN action ENUM(
  'meta_create',
  'meta_update', 
  'meta_delete',
  'entry_create',
  'entry_update',
  'entry_delete',
  'import',
  'export',
  'approve',
  'reject',
  'meta_create_pending',
  'meta_update_pending',
  'meta_delete_pending',
  'entry_create_pending',
  'entry_update_pending',
  'entry_delete_pending',
  'import_pending'
) NOT NULL;
















