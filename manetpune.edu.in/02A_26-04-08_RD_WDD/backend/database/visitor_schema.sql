-- Create site_visitors table
CREATE TABLE IF NOT EXISTS site_visitors (
  id INT PRIMARY KEY DEFAULT 1,
  count BIGINT DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert initial record
INSERT INTO site_visitors (id, count) VALUES (1, 0) ON DUPLICATE KEY UPDATE id=id;

-- Create visitor_logs table to track unique visitors
CREATE TABLE IF NOT EXISTS visitor_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ip_address VARCHAR(100),
  visited_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_ip_date (ip_address, visited_at)
);
