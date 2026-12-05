-- ============================================================
-- 校园失物招领系统 种子数据（示例数据，用于演示与统计看板）
-- 密码均为 bcrypt 哈希：
--   管理员 admin / admin123
--   普通用户 alice、bob、carol 密码均为 user123
-- ============================================================
USE campus_lost;

-- 清空（按外键依赖顺序）
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE claims;
TRUNCATE TABLE items;
TRUNCATE TABLE categories;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;

-- 分类
INSERT INTO categories (id, name, icon, sort, status) VALUES
(1, '电子产品', '💻', 1, 1),
(2, '证件卡片', '🪪', 2, 1),
(3, '钥匙', '🔑', 3, 1),
(4, '书籍文具', '📚', 4, 1),
(5, '生活用品', '🎒', 5, 1),
(6, '其他', '📦', 6, 1);

-- 用户（密码哈希）
INSERT INTO users (id, username, password, nickname, phone, avatar, role, status) VALUES
(1, 'admin', '$2a$10$m91HAX/UGaqB5cweNjqpRe511qjwbYpqaWQJy4K3X.JqolI2jP10.', '系统管理员', '13800000000', '', 'admin', 1),
(2, 'alice', '$2a$10$7KFa5Y/wzXtwkGJa/GM7vOz2UlRRF0NfiAWTg53D2dZHT.JKhNnHW', 'Alice同学', '13900000001', '', 'user', 1),
(3, 'bob',   '$2a$10$7KFa5Y/wzXtwkGJa/GM7vOz2UlRRF0NfiAWTg53D2dZHT.JKhNnHW', 'Bob同学',   '13900000002', '', 'user', 1),
(4, 'carol', '$2a$10$7KFa5Y/wzXtwkGJa/GM7vOz2UlRRF0NfiAWTg53D2dZHT.JKhNnHW', 'Carol同学', '13900000003', '', 'user', 1);

-- 失物/招领信息（覆盖各分类、类型、状态，时间分布在近 7 天用于趋势图）
INSERT INTO items (id, user_id, category_id, type, title, description, location, contact, images, status, audit_reason, view_count, created_at) VALUES
(1, 2, 1, 'lost',  '丢失黑色联想笔记本电脑', '在图书馆三楼自习室遗失一台黑色联想ThinkPad笔记本，外壳有贴纸，内有重要课程资料，望拾到者联系，重谢！', '图书馆三楼', '13900000001', '', 'approved', '', 42, DATE_SUB(NOW(), INTERVAL 6 DAY)),
(2, 3, 2, 'found', '拾到一张校园卡', '在第一食堂门口拾到一张校园卡，卡面姓名被磨损，请到服务台核对认领。', '第一食堂门口', '13900000002', '', 'approved', '', 28, DATE_SUB(NOW(), INTERVAL 6 DAY)),
(3, 4, 3, 'lost',  '丢失一串宿舍钥匙', '一串三把钥匙，带一个蓝色小熊挂件，可能掉在操场到宿舍的路上，急用！', '操场至宿舍区', '13900000003', '', 'approved', '', 15, DATE_SUB(NOW(), INTERVAL 5 DAY)),
(4, 2, 4, 'found', '捡到高等数学教材', '在教学楼B203教室捡到一本《高等数学》（同济第七版），书内有笔记，有名字。', '教学楼B203', '13900000001', '', 'approved', '', 19, DATE_SUB(NOW(), INTERVAL 5 DAY)),
(5, 3, 1, 'lost',  '丢失AirPods Pro耳机', '白色AirPods Pro充电盒，在体育馆更衣室遗失，连接过本人手机，拾到请联系。', '体育馆更衣室', '13900000002', '', 'pending', '', 0, DATE_SUB(NOW(), INTERVAL 4 DAY)),
(6, 4, 5, 'found', '捡到一个灰色双肩包', '在校车上捡到一个灰色双肩包，内有课本和水杯，已交至门卫处。', '校车3号线', '13900000003', '', 'approved', '', 33, DATE_SUB(NOW(), INTERVAL 4 DAY)),
(7, 2, 2, 'lost',  '丢失身份证', '在去行政楼办事途中丢失身份证一张，姓名Alice，急需补办，请拾到联系。', '行政楼附近', '13900000001', '', 'approved', '', 51, DATE_SUB(NOW(), INTERVAL 3 DAY)),
(8, 3, 6, 'lost',  '丢失一把黑色雨伞', '长柄黑色雨伞，放在食堂门口伞架上被拿错，如有看到请联系。', '第二食堂', '13900000002', '', 'approved', '', 8, DATE_SUB(NOW(), INTERVAL 3 DAY)),
(9, 4, 1, 'found', '拾到一部iPhone手机', '在田径场看台拾到一部iPhone 13，屏幕有裂纹，已妥善保管，请失主联系验证。', '田径场看台', '13900000003', '', 'approved', '', 67, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(10, 2, 4, 'lost', '丢失蓝色文件夹', '一个蓝色透明文件夹，内有几份实验报告，落在实验楼门口自行车筐里。', '实验楼门口', '13900000001', '', 'rejected', '描述地点不清晰，请补充后重新发布', 3, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(11, 3, 3, 'found', '拾到一串带挂件的钥匙', '在宿舍楼下拾到一串钥匙，带黄色皮卡丘挂件，放宿管阿姨处。', '5号宿舍楼', '13900000002', '', 'approved', '', 21, DATE_SUB(NOW(), INTERVAL 1 DAY)),
(12, 4, 5, 'lost', '丢失一个不锈钢保温杯', '银色保温杯，杯身有贴纸，可能落在教室或食堂，有纪念意义。', '教学楼A区', '13900000003', '', 'claimed', '', 12, DATE_SUB(NOW(), INTERVAL 1 DAY)),
(13, 2, 1, 'lost', '丢失小米手环', '黑色小米手环8表带，在跑步时脱落，定位显示在操场附近。', '操场', '13900000001', '', 'pending', '', 0, DATE_SUB(NOW(), INTERVAL 0 DAY)),
(14, 3, 6, 'found', '捡到一张音乐会门票', '在礼堂门口捡到一张周五晚音乐会门票一张，请失主联系领取。', '大礼堂门口', '13900000002', '', 'closed', '', 9, DATE_SUB(NOW(), INTERVAL 0 DAY));

-- 认领申请
INSERT INTO claims (item_id, user_id, message, contact, status, created_at) VALUES
(2, 4, '这张校园卡可能是我室友的，他的卡昨天丢了，麻烦核对一下', '13900000003', 'approved', DATE_SUB(NOW(), INTERVAL 4 DAY)),
(12, 2, '这个杯子是我送朋友的生日礼物，特征是杯底有刻字', '13900000001', 'approved', DATE_SUB(NOW(), INTERVAL 1 DAY)),
(9, 2, '这部手机是我丢的，锁屏壁纸是我家猫，可以验证', '13900000001', 'pending', DATE_SUB(NOW(), INTERVAL 0 DAY)),
(3, 3, '我好像也丢过钥匙，但不确定是不是这个', '13900000002', 'rejected', DATE_SUB(NOW(), INTERVAL 3 DAY));
