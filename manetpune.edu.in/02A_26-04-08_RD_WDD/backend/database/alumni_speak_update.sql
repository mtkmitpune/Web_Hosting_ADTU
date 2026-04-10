-- Modify alumni_speak table to allow NULL for optional fields
ALTER TABLE alumni_speak MODIFY COLUMN placed_company VARCHAR(255) NULL;
ALTER TABLE alumni_speak MODIFY COLUMN designation VARCHAR(255) NULL;
ALTER TABLE alumni_speak MODIFY COLUMN passout_year VARCHAR(50) NULL;
