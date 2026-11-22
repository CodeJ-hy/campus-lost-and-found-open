CREATE DATABASE IF NOT EXISTS campus_lost_found
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE campus_lost_found;
SET NAMES utf8mb4;

CREATE TABLE users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  account VARCHAR(50) NOT NULL COMMENT '登录账号/学号或工号',
  nickname VARCHAR(50) NOT NULL COMMENT '显示昵称',
  password_hash CHAR(60) NOT NULL COMMENT 'bcrypt密码摘要，不存明文',
  phone VARCHAR(20) NULL COMMENT '联系方式，仅授权场景展示',
  role ENUM('USER', 'ADMIN') NOT NULL DEFAULT 'USER' COMMENT '角色',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '1启用，0禁用',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_users_account (account),
  KEY idx_users_status_role (status, role)
) ENGINE=InnoDB COMMENT='用户表';

CREATE TABLE categories (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '分类ID',
  name VARCHAR(30) NOT NULL COMMENT '分类名称',
  sort_order INT NOT NULL DEFAULT 0 COMMENT '排序值，升序',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '1启用，0禁用',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_categories_name (name),
  KEY idx_categories_status_sort (status, sort_order)
) ENGINE=InnoDB COMMENT='物品分类表';

CREATE TABLE items (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '物品信息ID',
  user_id BIGINT UNSIGNED NOT NULL COMMENT '发布人',
  category_id BIGINT UNSIGNED NOT NULL COMMENT '分类',
  type ENUM('LOST', 'FOUND') NOT NULL COMMENT 'LOST寻物，FOUND招领',
  title VARCHAR(100) NOT NULL COMMENT '标题',
  description TEXT NOT NULL COMMENT '特征与详细描述',
  location VARCHAR(100) NOT NULL COMMENT '丢失或拾取地点',
  happened_at DATETIME NOT NULL COMMENT '丢失或拾取时间',
  status ENUM('PENDING', 'PUBLISHED', 'REJECTED', 'CLOSED', 'DISABLED') NOT NULL DEFAULT 'PENDING' COMMENT '待审核/已发布/已驳回/已完结/已下架',
  reviewer_id BIGINT UNSIGNED NULL COMMENT '最近审核人',
  review_comment VARCHAR(255) NULL COMMENT '审核意见',
  reviewed_at DATETIME NULL COMMENT '最近审核时间',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_items_query (status, type, category_id, happened_at),
  KEY idx_items_user_status (user_id, status),
  KEY idx_items_created_at (created_at),
  CONSTRAINT fk_items_user FOREIGN KEY (user_id) REFERENCES users (id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_items_category FOREIGN KEY (category_id) REFERENCES categories (id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_items_reviewer FOREIGN KEY (reviewer_id) REFERENCES users (id)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB COMMENT='失物与招领信息表';

CREATE TABLE item_images (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '图片ID',
  item_id BIGINT UNSIGNED NOT NULL COMMENT '所属物品信息',
  url VARCHAR(500) NOT NULL COMMENT '图片访问地址',
  sort_order INT NOT NULL DEFAULT 0 COMMENT '图片顺序',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_item_images_item_sort (item_id, sort_order),
  CONSTRAINT fk_item_images_item FOREIGN KEY (item_id) REFERENCES items (id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='物品图片表，支持上传后回显';

CREATE TABLE claims (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '认领申请ID',
  item_id BIGINT UNSIGNED NOT NULL COMMENT '目标物品信息',
  claimant_id BIGINT UNSIGNED NOT NULL COMMENT '认领申请人',
  description TEXT NOT NULL COMMENT '物品特征或遗失凭证说明',
  contact VARCHAR(100) NOT NULL COMMENT '本次认领联系方式',
  proof_image_url VARCHAR(500) NULL COMMENT '可选凭证图片',
  status ENUM('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED') NOT NULL DEFAULT 'PENDING' COMMENT '待处理/已同意/已拒绝/已取消',
  handled_at DATETIME NULL COMMENT '处理时间',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_claims_item_claimant (item_id, claimant_id),
  KEY idx_claims_item_status (item_id, status),
  KEY idx_claims_claimant_status (claimant_id, status),
  CONSTRAINT fk_claims_item FOREIGN KEY (item_id) REFERENCES items (id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_claims_claimant FOREIGN KEY (claimant_id) REFERENCES users (id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB COMMENT='认领申请表';

CREATE TABLE refresh_tokens (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '令牌记录ID',
  user_id BIGINT UNSIGNED NOT NULL COMMENT '所属用户',
  token_hash CHAR(64) NOT NULL COMMENT '刷新令牌SHA-256摘要',
  expires_at DATETIME NOT NULL COMMENT '过期时间',
  revoked_at DATETIME NULL COMMENT '吊销时间',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_refresh_tokens_hash (token_hash),
  KEY idx_refresh_tokens_user_expiry (user_id, expires_at),
  CONSTRAINT fk_refresh_tokens_user FOREIGN KEY (user_id) REFERENCES users (id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='JWT刷新令牌表，支持第17周Token刷新与注销';

INSERT IGNORE INTO categories (name, sort_order, status) VALUES
  ('证件卡片', 10, 1),
  ('电子数码', 20, 1),
  ('书籍文具', 30, 1),
  ('钥匙门禁', 40, 1),
  ('衣物配饰', 50, 1),
  ('其他物品', 60, 1);
