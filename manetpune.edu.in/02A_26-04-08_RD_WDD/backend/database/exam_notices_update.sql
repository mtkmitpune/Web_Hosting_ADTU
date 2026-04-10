-- Modify exam_notices table to allow NULL for news_date
ALTER TABLE exam_notices MODIFY COLUMN news_date VARCHAR(50) NULL;
