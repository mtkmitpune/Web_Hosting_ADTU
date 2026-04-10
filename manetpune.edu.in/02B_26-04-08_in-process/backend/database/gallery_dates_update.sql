-- Update manet_gallery table to allow NULL values for date fields
ALTER TABLE manet_gallery 
MODIFY COLUMN from_date DATE NULL,
MODIFY COLUMN to_date DATE NULL;
