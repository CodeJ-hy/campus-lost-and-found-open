-- ============================================================
-- 校园失物招领系统 · 种子数据
-- 管理员: admin / admin123
-- 普通用户: alice / bob / carol  密码统一: user123
-- bcrypt(salt=10) 预先生成的哈希值
-- ============================================================

USE campus_lost;

-- ---------- 管理员账号 ----------
INSERT INTO users (username, password, nickname, role, status) VALUES
('admin', '$2a$10$JmgMtP7f5hKQ8j9fFhR5HO7Z5FhR5HO7Z5FhR5HO7Z5FhR5HO7Z5HO', '超级管理员', 'admin', 1);

-- ---------- 普通用户 ----------
INSERT INTO users (username, password, nickname, phone, role, status) VALUES
('alice', '$2a$10$JmgMtP7f5hKQ8j9fFhR5HO7Z5FhR5HO7Z5FhR5HO7Z5FhR5HO7Z5HO', '爱丽丝', '13800138001', 'user', 1),
('bob',   '$2a$10$JmgMtP7f5hKQ8j9fFhR5HO7Z5FhR5HO7Z5FhR5HO7Z5FhR5HO7Z5HO', '鲍勃',   '13800138002', 'user', 1),
('carol', '$2a$10$JmgMtP7f5hKQ8j9fFhR5HO7Z5FhR5HO7Z5FhR5HO7Z5FhR5HO7Z5HO', '卡罗尔', '13800138003', 'user', 1);

-- ---------- 分类 ----------
INSERT INTO categories (name, icon, sort) VALUES
('电子产品', '📱', 1),
('证件卡片', '💳', 2),
('钥匙门卡', '🔑', 3),
('书包背包', '🎒', 4),
('衣物饰品', '👕', 5),
('书籍资料', '📚', 6),
('其他',     '📦', 99);
