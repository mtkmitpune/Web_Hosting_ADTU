-- Modify latest_news table to support multiple images
ALTER TABLE latest_news 
MODIFY COLUMN news_photo JSON NULL;
