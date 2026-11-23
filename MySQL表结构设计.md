# MySQL 表结构设计

> 项目：校园失物招领系统
> 数据库：`campus_lost`（utf8mb4 / utf8mb4_unicode_ci）
> 脚本：`backend/sql/schema.sql`、`backend/sql/seed.sql`

共 4 张业务表：`users`、`categories`、`items`、`claims`。

---

## 一、实体关系

- `users 1 : N items`（发布者，`items.user_id → users.id`，级联删除）
- `users 1 : N claims`（申请人，`claims.user_id → users.id`，级联删除）
- `categories 1 : N items`（`items.category_id → categories.id`，RESTRICT 禁止删除被引用分类）
- `items 1 : N claims`（`claims.item_id → items.id`，级联删除）

---

## 二、`users` 用户表

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | BIGINT UNSIGNED | PK, AUTO_INCREMENT | 用户 ID |
| username | VARCHAR(32) | NOT NULL, UNIQUE | 登录账号 |
| password | VARCHAR(100) | NOT NULL | bcrypt 哈希 |
| nickname | VARCHAR(32) | NOT NULL DEFAULT '' | 昵称 |
| phone | VARCHAR(20) | NOT NULL DEFAULT '' | 手机号 |
| avatar | VARCHAR(255) | NOT NULL DEFAULT '' | 头像 URL |
| role | ENUM('user','admin') | NOT NULL DEFAULT 'user' | 角色 |
| status | TINYINT | NOT NULL DEFAULT 1 | 1 启用 / 0 禁用 |
| created_at / updated_at | DATETIME | 默认 CURRENT_TIMESTAMP | 注册/更新时间 |

索引：`uk_username(username)`。

---

## 三、`categories` 分类表

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | BIGINT UNSIGNED | PK, AUTO_INCREMENT | 分类 ID |
| name | VARCHAR(32) | NOT NULL, UNIQUE | 分类名称 |
| icon | VARCHAR(50) | NOT NULL DEFAULT '' | 图标标识 |
| sort | INT | NOT NULL DEFAULT 0 | 升序排序 |
| status | TINYINT | NOT NULL DEFAULT 1 | 1 启用 / 0 禁用 |
| created_at | DATETIME | 默认 CURRENT_TIMESTAMP | 创建时间 |

索引：`uk_name(name)`。

---

## 四、`items` 失物/招领信息表（主实体）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | BIGINT UNSIGNED | PK, AUTO_INCREMENT | 物品 ID |
| user_id | BIGINT UNSIGNED | NOT NULL, FK→users.id | 发布者 |
| category_id | BIGINT UNSIGNED | NOT NULL, FK→categories.id | 分类 |
| type | ENUM('lost','found') | NOT NULL | 寻物 / 招领 |
| title | VARCHAR(50) | NOT NULL | 标题 |
| description | VARCHAR(1000) | NOT NULL | 详细描述 |
| location | VARCHAR(100) | NOT NULL | 丢失/拾取地点 |
| contact | VARCHAR(100) | NOT NULL | 联系方式 |
| images | TEXT NULL | 可空 | 图片 URL，逗号分隔 |
| status | ENUM('pending','approved','rejected','claimed','closed') | NOT NULL DEFAULT 'pending' | 待审核/已发布/已驳回/已认领/已关闭 |
| audit_reason | VARCHAR(255) | NOT NULL DEFAULT '' | 审核备注 |
| view_count | INT | NOT NULL DEFAULT 0 | 浏览量 |
| created_at / updated_at | DATETIME | 默认 CURRENT_TIMESTAMP | 创建/更新时间 |

索引：`idx_user`、`idx_category`、`idx_status`、`idx_type`；
外键：`fk_items_user`（ON DELETE CASCADE）、`fk_items_category`（ON DELETE RESTRICT）。

**状态流转**：`pending → approved / rejected`；`approved → claimed / closed`。

---

## 五、`claims` 认领申请表

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | BIGINT UNSIGNED | PK, AUTO_INCREMENT | 申请 ID |
| item_id | BIGINT UNSIGNED | NOT NULL, FK→items.id | 物品 |
| user_id | BIGINT UNSIGNED | NOT NULL, FK→users.id | 认领人 |
| message | VARCHAR(300) | NOT NULL | 认领说明 |
| contact | VARCHAR(100) | NOT NULL | 联系方式 |
| status | ENUM('pending','approved','rejected') | NOT NULL DEFAULT 'pending' | 处理状态 |
| created_at / updated_at | DATETIME | 默认 CURRENT_TIMESTAMP | 创建/更新时间 |

索引：`idx_item`、`idx_user`；
外键：`fk_claims_item`、`fk_claims_user`（均 ON DELETE CASCADE）。

**联动规则**：认领通过后自动将对应 `items.status` 置为 `claimed`。

---

## 六、建表 SQL 位置

完整可执行脚本见 `backend/sql/schema.sql`；演示数据与账号见 `backend/sql/seed.sql`（管理员 `admin/admin123`，普通用户 `alice`、`bob`、`carol`，密码 `user123`）。
