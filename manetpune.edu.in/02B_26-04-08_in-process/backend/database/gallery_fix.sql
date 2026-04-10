-- Update manet_gallery table to ensure proper data types
ALTER TABLE manet_gallery 
MODIFY COLUMN from_date DATE NULL,
MODIFY COLUMN to_date DATE NULL,
MODIFY COLUMN gallery_image JSON NULL;
