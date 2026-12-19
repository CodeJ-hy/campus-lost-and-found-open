-- ============================================================
-- 校园失物招领系统 · 数据库初始化脚本
-- 编码: utf8mb4 / utf8mb4_unicode_ci
-- 4 张业务表：users / categories / items / claims（含外键）
-- ============================================================

DROP DATABASE IF EXISTS campus_lost;
CREATE DATABASE campus_lost DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE campus_lost;

-- ============================================================
-- 1. 用户表 users（含双角色 user / admin）
-- ============================================================
CREATE TABLE users (
  id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username    VARCHAR(32)  NOT NULL,
  password    VARCHAR(100) NOT NULL COMMENT 'bcrypt 哈希',
  nickname    VARCHAR(32)  NOT NULL DEFAULT '',
  phone       VARCHAR(20)  NOT NULL DEFAULT '',
  avatar      VARCHAR(255) NOT NULL DEFAULT '',
  role        ENUM('user','admin') NOT NULL DEFAULT 'user',
  status      TINYINT      NOT NULL DEFAULT 1 COMMENT '1启用 0禁用',
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- 2. 分类表 categories
-- ============================================================
CREATE TABLE categories (
  id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(32) NOT NULL,
  icon        VARCHAR(50) NOT NULL DEFAULT '',
  sort        INT         NOT NULL DEFAULT 0,
  status      TINYINT     NOT NULL DEFAULT 1,
  created_at  DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- 3. 物品表 items（主实体，含外键）
-- ============================================================
CREATE TABLE items (
  id           BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id      BIGINT UNSIGNED NOT NULL,
  category_id  BIGINT UNSIGNED NOT NULL,
  type         ENUM('lost','found') NOT NULL COMMENT '寻物 / 招领',
  title        VARCHAR(50)  NOT NULL,
  description  VARCHAR(1000) NOT NULL,
  location     VARCHAR(100) NOT NULL,
  contact      VARCHAR(100) NOT NULL,
  images       TEXT NULL,
  status       ENUM('pending','approved','rejected','claimed','closed') NOT NULL DEFAULT 'pending',
  audit_reason VARCHAR(255) NOT NULL DEFAULT '',
  view_count   INT          NOT NULL DEFAULT 0,
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_user     (user_id),
  INDEX idx_category (category_id),
  INDEX idx_status   (status),
  INDEX idx_type     (type),
  CONSTRAINT fk_items_user     FOREIGN KEY (user_id)     REFERENCES users(id)     ON DELETE CASCADE,
  CONSTRAINT fk_items_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- 4. 认领申请表 claims（含外键）
-- ============================================================
CREATE TABLE claims (
  id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  item_id     BIGINT UNSIGNED NOT NULL,
  user_id     BIGINT UNSIGNED NOT NULL,
  message     VARCHAR(300) NOT NULL,
  contact     VARCHAR(100) NOT NULL,
  status      ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_item (item_id),
  INDEX idx_user (user_id),
  CONSTRAINT fk_claims_item FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE,
  CONSTRAINT fk_claims_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
