-- Make news_title optional in latest_news table
ALTER TABLE latest_news 
MODIFY COLUMN news_title VARCHAR(255) NULL;
