-- Gallery Management Table Schema
-- Run this query to create/update the manet_gallery table

CREATE TABLE IF NOT EXISTS `manet_gallery` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `from_date` date NOT NULL,
  `to_date` date NOT NULL,
  `meta_tag` text DEFAULT NULL,
  `gallery_image` longtext DEFAULT NULL,
  `status` enum('pending','approved','rejected') DEFAULT 'pending',
  `created_by` int(11) NOT NULL,
  `approved_by` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_status` (`status`),
  KEY `idx_created_by` (`created_by`),
  KEY `idx_date_range` (`from_date`, `to_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- If updating existing table, use these ALTER statements:
-- ALTER TABLE `manet_gallery` ADD COLUMN `from_date` date NOT NULL AFTER `title`;
-- ALTER TABLE `manet_gallery` ADD COLUMN `to_date` date NOT NULL AFTER `from_date`;
-- ALTER TABLE `manet_gallery` ADD COLUMN `meta_tag` text DEFAULT NULL AFTER `to_date`;
-- ALTER TABLE `manet_gallery` DROP COLUMN `gallery_date` IF EXISTS;