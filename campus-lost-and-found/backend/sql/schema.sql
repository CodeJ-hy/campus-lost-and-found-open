-- ============================================================
-- 校园失物招领系统 数据库建表脚本
-- MySQL 8.4  utf8mb4
-- 包含 4 张业务表：users / categories / items / claims，含外键关联
-- ============================================================

CREATE DATABASE IF NOT EXISTS campus_lost DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE campus_lost;

-- ----------------------------
-- 1. 用户表
-- ----------------------------
DROP TABLE IF EXISTS claims;
DROP TABLE IF EXISTS items;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  username    VARCHAR(32)  NOT NULL COMMENT '登录账号',
  password    VARCHAR(100) NOT NULL COMMENT '密码(bcrypt哈希)',
  nickname    VARCHAR(32)  NOT NULL DEFAULT '' COMMENT '昵称',
  phone       VARCHAR(20)  NOT NULL DEFAULT '' COMMENT '手机号',
  avatar      VARCHAR(255) NOT NULL DEFAULT '' COMMENT '头像URL',
  role        ENUM('user','admin') NOT NULL DEFAULT 'user' COMMENT '角色:user普通用户/admin管理员',
  status      TINYINT      NOT NULL DEFAULT 1 COMMENT '状态:1启用 0禁用',
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- ----------------------------
-- 2. 分类表
-- ----------------------------
CREATE TABLE categories (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '分类ID',
  name        VARCHAR(32)  NOT NULL COMMENT '分类名称',
  icon        VARCHAR(50)  NOT NULL DEFAULT '' COMMENT '图标标识',
  sort        INT          NOT NULL DEFAULT 0 COMMENT '排序(升序)',
  status      TINYINT      NOT NULL DEFAULT 1 COMMENT '状态:1启用 0禁用',
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='物品分类表';

-- ----------------------------
-- 3. 失物/招领信息表（主业务实体）
-- ----------------------------
CREATE TABLE items (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '物品ID',
  user_id       BIGINT UNSIGNED NOT NULL COMMENT '发布者ID',
  category_id   BIGINT UNSIGNED NOT NULL COMMENT '分类ID',
  type          ENUM('lost','found') NOT NULL COMMENT '类型:lost寻物/found招领',
  title         VARCHAR(50)  NOT NULL COMMENT '标题',
  description   VARCHAR(1000) NOT NULL COMMENT '详细描述',
  location      VARCHAR(100) NOT NULL COMMENT '丢失/拾取地点',
  contact       VARCHAR(100) NOT NULL COMMENT '联系方式',
  images        TEXT         NULL COMMENT '图片URL(逗号分隔)',
  status        ENUM('pending','approved','rejected','claimed','closed') NOT NULL DEFAULT 'pending'
                COMMENT '状态:待审核/已发布/已驳回/已认领/已关闭',
  audit_reason  VARCHAR(255) NOT NULL DEFAULT '' COMMENT '审核备注',
  view_count    INT          NOT NULL DEFAULT 0 COMMENT '浏览量',
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_user (user_id),
  KEY idx_category (category_id),
  KEY idx_status (status),
  KEY idx_type (type),
  CONSTRAINT fk_items_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_items_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='失物/招领信息表';

-- ----------------------------
-- 4. 认领申请表
-- ----------------------------
CREATE TABLE claims (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '申请ID',
  item_id     BIGINT UNSIGNED NOT NULL COMMENT '物品ID',
  user_id     BIGINT UNSIGNED NOT NULL COMMENT '认领人ID',
  message     VARCHAR(300) NOT NULL COMMENT '认领说明',
  contact     VARCHAR(100) NOT NULL COMMENT '联系方式',
  status      ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending' COMMENT '处理状态',
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_item (item_id),
  KEY idx_user (user_id),
  CONSTRAINT fk_claims_item FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE,
  CONSTRAINT fk_claims_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='认领申请表';
