-- Update alumni_speak table to support year ranges
ALTER TABLE alumni_speak MODIFY COLUMN passout_year VARCHAR(9);