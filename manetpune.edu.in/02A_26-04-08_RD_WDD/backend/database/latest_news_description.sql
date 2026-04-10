-- Add description field to latest_news table
ALTER TABLE latest_news 
ADD COLUMN description TEXT NULL AFTER news_title;
