-- Make blog_date optional in manet_blogs table
ALTER TABLE manet_blogs 
MODIFY COLUMN blog_date DATE NULL;
