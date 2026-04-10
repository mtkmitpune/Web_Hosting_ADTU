-- Enquiries table
CREATE TABLE IF NOT EXISTS enquiries (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  mobile VARCHAR(15) NOT NULL,
  email VARCHAR(255) NOT NULL,
  course VARCHAR(255) NOT NULL,
  status ENUM('pending', 'contacted', 'enrolled', 'rejected') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  updated_by INT,
  INDEX idx_email (email),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at)
);

-- Enquiry courses table
CREATE TABLE IF NOT EXISTS enquiry_courses (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL UNIQUE,
  status ENUM('pending', 'approved', 'rejected', 'active', 'inactive') DEFAULT 'pending',
  created_by INT,
  updated_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status (status)
);

-- Enquiry settings table
CREATE TABLE IF NOT EXISTS enquiry_settings (
  id INT PRIMARY KEY DEFAULT 1,
  form_enabled BOOLEAN DEFAULT TRUE,
  updated_by INT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert default courses
INSERT IGNORE INTO enquiry_courses (name, status) VALUES
('B.Tech in Marine Engineering', 'approved'),
('B. Sc. Nautical Science', 'approved'),
('Diploma In Nautical Science', 'approved'),
('Electro Technical Officer', 'approved');

-- Insert default settings
INSERT IGNORE INTO enquiry_settings (id, form_enabled) VALUES (1, TRUE);