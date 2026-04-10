-- Academic Calendar metadata table
CREATE TABLE IF NOT EXISTS academic_calendar_meta (
  id INT AUTO_INCREMENT PRIMARY KEY,
  academic_year VARCHAR(50) NOT NULL,
  course_name VARCHAR(255) NOT NULL,
  semester_type VARCHAR(50) NOT NULL,
  semester_roman VARCHAR(10) NOT NULL,
  column_config JSON NOT NULL,
  is_active TINYINT(1) DEFAULT 1,
  created_by INT NOT NULL,
  updated_by INT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_year_course (academic_year, course_name),
  INDEX idx_semester (semester_type, semester_roman)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Academic Calendar live entries table
CREATE TABLE IF NOT EXISTS academic_calendar_entries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  meta_id INT NOT NULL,
  row_order INT DEFAULT 0,
  row_data JSON NOT NULL,
  created_by INT NOT NULL,
  updated_by INT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (meta_id) REFERENCES academic_calendar_meta(id) ON DELETE CASCADE,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_meta_order (meta_id, row_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Pending updates table (stores coordinator submissions)
CREATE TABLE IF NOT EXISTS academic_calendar_pending (
  id INT AUTO_INCREMENT PRIMARY KEY,
  meta_id INT DEFAULT NULL,
  entry_id INT DEFAULT NULL,
  entity_type ENUM('meta', 'entry') NOT NULL,
  action ENUM('create', 'update', 'delete', 'import') NOT NULL,
  row_order INT DEFAULT 0,
  column_config JSON DEFAULT NULL,
  row_data JSON DEFAULT NULL,
  status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  requested_by INT NOT NULL,
  approved_by INT DEFAULT NULL,
  reviewer_notes TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (meta_id) REFERENCES academic_calendar_meta(id) ON DELETE SET NULL,
  FOREIGN KEY (entry_id) REFERENCES academic_calendar_entries(id) ON DELETE SET NULL,
  FOREIGN KEY (requested_by) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_status (status),
  INDEX idx_meta_status (meta_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Audit logs table
CREATE TABLE IF NOT EXISTS academic_calendar_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  meta_id INT DEFAULT NULL,
  entry_id INT DEFAULT NULL,
  pending_id INT DEFAULT NULL,
  action ENUM('meta_create','meta_update','meta_delete','entry_create','entry_update','entry_delete','import','export','approve','reject') NOT NULL,
  user_id INT NOT NULL,
  user_role VARCHAR(50) NOT NULL,
  old_data JSON DEFAULT NULL,
  new_data JSON DEFAULT NULL,
  ip_address VARCHAR(45) DEFAULT NULL,
  user_agent TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (meta_id) REFERENCES academic_calendar_meta(id) ON DELETE SET NULL,
  FOREIGN KEY (entry_id) REFERENCES academic_calendar_entries(id) ON DELETE SET NULL,
  FOREIGN KEY (pending_id) REFERENCES academic_calendar_pending(id) ON DELETE SET NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_meta_action (meta_id, action),
  INDEX idx_user_action (user_id, action)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

















