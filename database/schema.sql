CREATE DATABASE IF NOT EXISTS skillswap CHARACTER SET utf8mb4;
USE skillswap;

DROP TABLE IF EXISTS swap_requests;
DROP TABLE IF EXISTS skill_posts;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  user_id       INT AUTO_INCREMENT PRIMARY KEY,
  full_name     VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('student','instructor','admin') NOT NULL DEFAULT 'student',
  program       VARCHAR(100) NOT NULL DEFAULT '',
  bio           VARCHAR(500) NOT NULL DEFAULT '',
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categories (
  category_id INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(60) NOT NULL UNIQUE
);

CREATE TABLE skill_posts (
  post_id     INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  category_id INT NOT NULL,
  post_type   ENUM('offer','request') NOT NULL,
  title       VARCHAR(120) NOT NULL,
  description VARCHAR(1000) NOT NULL,
  status      ENUM('open','closed') NOT NULL DEFAULT 'open',
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(category_id) ON DELETE RESTRICT
);

CREATE TABLE swap_requests (
  swap_id      INT AUTO_INCREMENT PRIMARY KEY,
  post_id      INT NOT NULL,
  requester_id INT NOT NULL,
  message      VARCHAR(500) NOT NULL,
  status       ENUM('pending','accepted','declined','cancelled') NOT NULL DEFAULT 'pending',
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (post_id) REFERENCES skill_posts(post_id) ON DELETE CASCADE,
  FOREIGN KEY (requester_id) REFERENCES users(user_id) ON DELETE CASCADE
);

INSERT INTO categories (name) VALUES ('Programming'), ('Design'), ('Music'), ('Languages');