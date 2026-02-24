-- Schema for DVD collection (compatible with MariaDB and MySQL)
--
-- If you want the script to create a database for you, uncomment and adjust:
--   CREATE DATABASE IF NOT EXISTS dev_adminmovie CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
--   USE dev_adminmovie;

CREATE TABLE IF NOT EXISTS dvds (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  year SMALLINT NULL,
  director VARCHAR(255) NULL,
  genre VARCHAR(100) NULL,
  watched TINYINT(1) NOT NULL DEFAULT 0,
  notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_dvds_title (title)
) ENGINE=InnoDB;
