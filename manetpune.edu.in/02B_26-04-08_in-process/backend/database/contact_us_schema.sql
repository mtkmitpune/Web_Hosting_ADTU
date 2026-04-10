-- Contact Us submissions table
CREATE TABLE IF NOT EXISTS contact_us (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  phone VARCHAR(15) NOT NULL,
  interest ENUM('admissions', 'student section', 'account section', 'hostel', 'exam section', 'placement') NOT NULL,
  message TEXT NOT NULL,
  status ENUM('pending', 'read', 'replied', 'enrolled') DEFAULT 'pending',
  created_at DATETIME DEFAULT NOW(),
  updated_at DATETIME DEFAULT NULL,
  updated_by INT DEFAULT NULL
);

-- Contact Us form settings
CREATE TABLE IF NOT EXISTS contact_us_settings (
  id INT PRIMARY KEY DEFAULT 1,
  form_enabled TINYINT(1) DEFAULT 1,
  updated_by INT DEFAULT NULL,
  updated_at DATETIME DEFAULT NULL
);

INSERT IGNORE INTO contact_us_settings (id, form_enabled) VALUES (1, 1);
