-- =====================================================
-- ENQUIRY SYSTEM - COMPLETE SQL WITH VALIDATIONS
-- =====================================================

-- Drop existing tables if they exist (for clean setup)
DROP TABLE IF EXISTS enquiries;
DROP TABLE IF EXISTS enquiry_courses;
DROP TABLE IF EXISTS enquiry_settings;

-- =====================================================
-- 1. ENQUIRIES TABLE - Main form submissions
-- =====================================================
CREATE TABLE enquiries (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  mobile VARCHAR(15) NOT NULL,
  email VARCHAR(255) NOT NULL,
  course VARCHAR(255) NOT NULL,
  status ENUM('pending', 'contacted', 'enrolled', 'rejected') DEFAULT 'pending',
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  updated_by INT,
  
  -- Constraints and Validations
  CONSTRAINT chk_name_length CHECK (CHAR_LENGTH(name) BETWEEN 2 AND 100),
  CONSTRAINT chk_name_format CHECK (name REGEXP '^[a-zA-Z\\s]+$'),
  CONSTRAINT chk_mobile_format CHECK (mobile REGEXP '^[6-9][0-9]{9}$'),
  CONSTRAINT chk_email_format CHECK (email REGEXP '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$'),
  CONSTRAINT chk_course_not_empty CHECK (CHAR_LENGTH(TRIM(course)) > 0),
  
  -- Indexes for performance
  INDEX idx_email (email),
  INDEX idx_mobile (mobile),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at),
  INDEX idx_email_date (email, created_at),
  
  -- Unique constraint to prevent duplicate submissions within 24 hours
  UNIQUE KEY unique_email_daily (email, DATE(created_at))
);

-- =====================================================
-- 2. ENQUIRY COURSES TABLE - Available courses
-- =====================================================
CREATE TABLE enquiry_courses (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL UNIQUE,
  status ENUM('pending', 'approved', 'rejected', 'active', 'inactive') DEFAULT 'pending',
  created_by INT,
  updated_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  -- Constraints
  CONSTRAINT chk_course_name_length CHECK (CHAR_LENGTH(TRIM(name)) BETWEEN 3 AND 255),
  CONSTRAINT chk_course_name_not_empty CHECK (TRIM(name) != ''),
  
  -- Indexes
  INDEX idx_status (status),
  INDEX idx_name (name),
  INDEX idx_created_by (created_by)
);

-- =====================================================
-- 3. ENQUIRY SETTINGS TABLE - Form configuration
-- =====================================================
CREATE TABLE enquiry_settings (
  id INT PRIMARY KEY DEFAULT 1,
  form_enabled BOOLEAN DEFAULT TRUE NOT NULL,
  max_daily_submissions INT DEFAULT 100,
  cooldown_hours INT DEFAULT 24,
  updated_by INT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  -- Constraints
  CONSTRAINT chk_max_submissions CHECK (max_daily_submissions > 0 AND max_daily_submissions <= 1000),
  CONSTRAINT chk_cooldown_hours CHECK (cooldown_hours > 0 AND cooldown_hours <= 168),
  
  -- Ensure only one settings record
  CONSTRAINT chk_single_settings CHECK (id = 1)
);

-- =====================================================
-- 4. TRIGGERS FOR ADDITIONAL VALIDATIONS
-- =====================================================

-- Trigger to validate email format on insert/update
DELIMITER //
CREATE TRIGGER validate_enquiry_email 
BEFORE INSERT ON enquiries
FOR EACH ROW
BEGIN
  -- Validate email format
  IF NEW.email NOT REGEXP '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Invalid email format';
  END IF;
  
  -- Validate mobile number (Indian format)
  IF NEW.mobile NOT REGEXP '^[6-9][0-9]{9}$' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Invalid mobile number format';
  END IF;
  
  -- Validate name (only letters and spaces)
  IF NEW.name NOT REGEXP '^[a-zA-Z\\s]{2,100}$' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Invalid name format';
  END IF;
  
  -- Trim and validate course
  SET NEW.course = TRIM(NEW.course);
  IF CHAR_LENGTH(NEW.course) = 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Course cannot be empty';
  END IF;
  
  -- Trim and title case the name
  SET NEW.name = TRIM(NEW.name);
  SET NEW.email = LOWER(TRIM(NEW.email));
END//

-- Trigger for update validations
CREATE TRIGGER validate_enquiry_email_update
BEFORE UPDATE ON enquiries
FOR EACH ROW
BEGIN
  -- Same validations as insert
  IF NEW.email NOT REGEXP '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Invalid email format';
  END IF;
  
  IF NEW.mobile NOT REGEXP '^[6-9][0-9]{9}$' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Invalid mobile number format';
  END IF;
  
  IF NEW.name NOT REGEXP '^[a-zA-Z\\s]{2,100}$' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Invalid name format';
  END IF;
  
  SET NEW.course = TRIM(NEW.course);
  IF CHAR_LENGTH(NEW.course) = 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Course cannot be empty';
  END IF;
  
  SET NEW.name = TRIM(NEW.name);
  SET NEW.email = LOWER(TRIM(NEW.email));
END//

-- Trigger to validate course names
CREATE TRIGGER validate_course_name
BEFORE INSERT ON enquiry_courses
FOR EACH ROW
BEGIN
  SET NEW.name = TRIM(NEW.name);
  IF CHAR_LENGTH(NEW.name) < 3 OR CHAR_LENGTH(NEW.name) > 255 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Course name must be between 3 and 255 characters';
  END IF;
  
  IF NEW.name = '' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Course name cannot be empty';
  END IF;
END//

CREATE TRIGGER validate_course_name_update
BEFORE UPDATE ON enquiry_courses
FOR EACH ROW
BEGIN
  SET NEW.name = TRIM(NEW.name);
  IF CHAR_LENGTH(NEW.name) < 3 OR CHAR_LENGTH(NEW.name) > 255 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Course name must be between 3 and 255 characters';
  END IF;
  
  IF NEW.name = '' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Course name cannot be empty';
  END IF;
END//

DELIMITER ;

-- =====================================================
-- 5. STORED PROCEDURES FOR SECURE OPERATIONS
-- =====================================================

-- Procedure to check duplicate submissions
DELIMITER //
CREATE PROCEDURE CheckDuplicateEnquiry(
  IN p_email VARCHAR(255),
  IN p_hours INT,
  OUT p_count INT
)
BEGIN
  SELECT COUNT(*) INTO p_count
  FROM enquiries 
  WHERE email = p_email 
    AND created_at > DATE_SUB(NOW(), INTERVAL p_hours HOUR);
END//

-- Procedure to get daily submission count
CREATE PROCEDURE GetDailySubmissionCount(
  IN p_date DATE,
  OUT p_count INT
)
BEGIN
  SELECT COUNT(*) INTO p_count
  FROM enquiries 
  WHERE DATE(created_at) = p_date;
END//

-- Procedure to safely insert enquiry
CREATE PROCEDURE InsertEnquiry(
  IN p_name VARCHAR(100),
  IN p_mobile VARCHAR(15),
  IN p_email VARCHAR(255),
  IN p_course VARCHAR(255),
  IN p_ip_address VARCHAR(45),
  IN p_user_agent TEXT,
  OUT p_enquiry_id INT,
  OUT p_result VARCHAR(100)
)
BEGIN
  DECLARE duplicate_count INT DEFAULT 0;
  DECLARE daily_count INT DEFAULT 0;
  DECLARE max_submissions INT DEFAULT 100;
  DECLARE form_enabled BOOLEAN DEFAULT FALSE;
  
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    SET p_result = 'ERROR: Database error occurred';
    SET p_enquiry_id = 0;
  END;
  
  START TRANSACTION;
  
  -- Check if form is enabled
  SELECT form_enabled, max_daily_submissions INTO form_enabled, max_submissions
  FROM enquiry_settings WHERE id = 1;
  
  IF NOT form_enabled THEN
    SET p_result = 'ERROR: Enquiry form is currently disabled';
    SET p_enquiry_id = 0;
    ROLLBACK;
  ELSE
    -- Check for duplicates
    CALL CheckDuplicateEnquiry(p_email, 24, duplicate_count);
    
    IF duplicate_count > 0 THEN
      SET p_result = 'ERROR: You have already submitted an enquiry recently';
      SET p_enquiry_id = 0;
      ROLLBACK;
    ELSE
      -- Check daily limit
      CALL GetDailySubmissionCount(CURDATE(), daily_count);
      
      IF daily_count >= max_submissions THEN
        SET p_result = 'ERROR: Daily submission limit reached';
        SET p_enquiry_id = 0;
        ROLLBACK;
      ELSE
        -- Insert the enquiry
        INSERT INTO enquiries (name, mobile, email, course, ip_address, user_agent)
        VALUES (p_name, p_mobile, p_email, p_course, p_ip_address, p_user_agent);
        
        SET p_enquiry_id = LAST_INSERT_ID();
        SET p_result = 'SUCCESS: Enquiry submitted successfully';
        COMMIT;
      END IF;
    END IF;
  END IF;
END//

DELIMITER ;

-- =====================================================
-- 6. INSERT DEFAULT DATA
-- =====================================================

-- Insert default courses
INSERT INTO enquiry_courses (name, status) VALUES
('B.Tech in Marine Engineering', 'approved'),
('B. Sc. Nautical Science', 'approved'),
('Diploma In Nautical Science', 'approved'),
('Electro Technical Officer', 'approved');

-- Insert default settings
INSERT INTO enquiry_settings (id, form_enabled, max_daily_submissions, cooldown_hours) 
VALUES (1, TRUE, 100, 24);

-- =====================================================
-- 7. VIEWS FOR REPORTING
-- =====================================================

-- View for enquiry statistics
CREATE VIEW enquiry_stats AS
SELECT 
  DATE(created_at) as enquiry_date,
  COUNT(*) as total_enquiries,
  COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_count,
  COUNT(CASE WHEN status = 'contacted' THEN 1 END) as contacted_count,
  COUNT(CASE WHEN status = 'enrolled' THEN 1 END) as enrolled_count,
  COUNT(CASE WHEN status = 'rejected' THEN 1 END) as rejected_count
FROM enquiries
GROUP BY DATE(created_at)
ORDER BY enquiry_date DESC;

-- View for course popularity
CREATE VIEW course_popularity AS
SELECT 
  course,
  COUNT(*) as enquiry_count,
  COUNT(CASE WHEN status = 'enrolled' THEN 1 END) as enrollment_count,
  ROUND((COUNT(CASE WHEN status = 'enrolled' THEN 1 END) / COUNT(*)) * 100, 2) as conversion_rate
FROM enquiries
GROUP BY course
ORDER BY enquiry_count DESC;

-- =====================================================
-- 8. SAMPLE VALIDATION QUERIES
-- =====================================================

-- Test valid enquiry insertion
-- CALL InsertEnquiry('John Doe', '9876543210', 'john@example.com', 'B.Tech in Marine Engineering', '192.168.1.1', 'Mozilla/5.0', @id, @result);
-- SELECT @id, @result;

-- Test duplicate prevention
-- CALL InsertEnquiry('John Doe', '9876543210', 'john@example.com', 'B.Tech in Marine Engineering', '192.168.1.1', 'Mozilla/5.0', @id2, @result2);
-- SELECT @id2, @result2;

-- Test invalid email format (will fail)
-- INSERT INTO enquiries (name, mobile, email, course) VALUES ('Test User', '9876543210', 'invalid-email', 'Test Course');

-- Test invalid mobile format (will fail)
-- INSERT INTO enquiries (name, mobile, email, course) VALUES ('Test User', '1234567890', 'test@example.com', 'Test Course');

-- Test invalid name format (will fail)
-- INSERT INTO enquiries (name, mobile, email, course) VALUES ('Test123', '9876543210', 'test@example.com', 'Test Course');

-- =====================================================
-- 9. CLEANUP AND MAINTENANCE QUERIES
-- =====================================================

-- Delete old enquiries (older than 2 years)
-- DELETE FROM enquiries WHERE created_at < DATE_SUB(NOW(), INTERVAL 2 YEAR);

-- Reset daily counters (run daily via cron)
-- UPDATE enquiry_settings SET updated_at = NOW() WHERE id = 1;

-- Get enquiry statistics
-- SELECT * FROM enquiry_stats WHERE enquiry_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY);

-- Get course popularity
-- SELECT * FROM course_popularity;

-- =====================================================
-- END OF ENQUIRY SYSTEM SQL
-- =====================================================