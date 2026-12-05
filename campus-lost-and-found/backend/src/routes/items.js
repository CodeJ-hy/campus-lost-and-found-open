const express = require('express');
const { body, query } = require('express-validator');
const pool = require('../config/db');
const ApiResponse = require('../utils/response');
const validate = require('../middleware/validate');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

// 物品状态字典
const STATUS_MAP = {
  pending: '待审核',
  approved: '已发布',
  rejected: '已驳回',
  claimed: '已认领',
  closed: '已关闭',
};
const VALID_STATUSES = Object.keys(STATUS_MAP);

// 公共列表：分页 + 关键字搜索 + 分类/类型/状态筛选
router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }),
    query('pageSize').optional().isInt({ min: 1, max: 100 }),
    query('type').optional().isIn(['lost', 'found']),
    query('categoryId').optional().isInt({ min: 1 }),
    query('status').optional().isIn(VALID_STATUSES),
  ],
  validate,
  async (req, res, next) => {
    try {
      const page = Number(req.query.page) || 1;
      const pageSize = Number(req.query.pageSize) || 9;
      const { keyword, type, categoryId, status } = req.query;
      const conditions = [];
      const params = [];
      // 公开列表默认只展示已发布
      conditions.push('i.status = ?');
      params.push('approved');
      if (keyword) {
        conditions.push('(i.title LIKE ? OR i.description LIKE ? OR i.location LIKE ?)');
        params.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`);
      }
      if (type) { conditions.push('i.type = ?'); params.push(type); }
      if (categoryId) { conditions.push('i.category_id = ?'); params.push(Number(categoryId)); }
      if (status) { conditions[0] = 'i.status = ?'; params[0] = status; }
      const where = 'WHERE ' + conditions.join(' AND ');
      const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM items i ${where}`, params);
      const [rows] = await pool.query(
        `SELECT i.id, i.user_id, i.category_id, i.type, i.title, i.description, i.location,
                i.contact, i.images, i.status, i.view_count, i.created_at, i.updated_at,
                u.nickname AS user_nickname, u.avatar AS user_avatar,
                c.name AS category_name, c.icon AS category_icon
         FROM items i
         LEFT JOIN users u ON i.user_id = u.id
         LEFT JOIN categories c ON i.category_id = c.id
         ${where}
         ORDER BY i.created_at DESC
         LIMIT ? OFFSET ?`,
        [...params, pageSize, (page - 1) * pageSize]
      );
      return ApiResponse.success(res, { list: rows, total: countRows[0].total, page, pageSize });
    } catch (e) {
      next(e);
    }
  }
);

// 详情
router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT i.*, u.nickname AS user_nickname, u.avatar AS user_avatar, u.phone AS user_phone,
              c.name AS category_name, c.icon AS category_icon
       FROM items i
       LEFT JOIN users u ON i.user_id = u.id
       LEFT JOIN categories c ON i.category_id = c.id
       WHERE i.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return ApiResponse.error(res, '物品不存在', 404);
    await pool.query('UPDATE items SET view_count = view_count + 1 WHERE id = ?', [req.params.id]);
    rows[0].view_count += 1;
    return ApiResponse.success(res, rows[0]);
  } catch (e) {
    next(e);
  }
});

// 发布物品
router.post(
  '/',
  auth,
  [
    body('type').isIn(['lost', 'found']).withMessage('类型必须为 lost 或 found'),
    body('categoryId').isInt({ min: 1 }).withMessage('分类不合法'),
    body('title').isLength({ min: 2, max: 50 }).withMessage('标题长度需在 2-50 之间'),
    body('description').isLength({ min: 5, max: 1000 }).withMessage('描述长度需在 5-1000 之间'),
    body('location').notEmpty().withMessage('地点不能为空'),
    body('contact').notEmpty().withMessage('联系方式不能为空'),
    body('images').optional().isString(),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { type, categoryId, title, description, location, contact, images } = req.body;
      const [cat] = await pool.query('SELECT id FROM categories WHERE id = ?', [categoryId]);
      if (cat.length === 0) return ApiResponse.error(res, '分类不存在', 400);
      const [result] = await pool.query(
        `INSERT INTO items (user_id, category_id, type, title, description, location, contact, images, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [req.user.id, categoryId, type, title, description, location, contact, images || '', 'pending']
      );
      return ApiResponse.success(res, { id: result.insertId }, '发布成功，等待管理员审核');
    } catch (e) {
      next(e);
    }
  }
);

// 修改物品（本人或管理员）
router.put(
  '/:id',
  auth,
  [
    body('title').optional().isLength({ min: 2, max: 50 }),
    body('description').optional().isLength({ min: 5, max: 1000 }),
    body('location').optional().notEmpty(),
    body('contact').optional().notEmpty(),
    body('images').optional().isString(),
  ],
  validate,
  async (req, res, next) => {
    try {
      const [rows] = await pool.query('SELECT user_id, status FROM items WHERE id = ?', [req.params.id]);
      if (rows.length === 0) return ApiResponse.error(res, '物品不存在', 404);
      const isOwner = rows[0].user_id === req.user.id;
      const isAdmin = req.user.role === 'admin';
      if (!isOwner && !isAdmin) return ApiResponse.error(res, '无权限修改', 403);
      const { title, description, location, contact, images } = req.body;
      // 修改后重新进入待审核（除非管理员直接编辑）
      const newStatus = isAdmin ? rows[0].status : 'pending';
      await pool.query(
        `UPDATE items SET title = COALESCE(?, title), description = COALESCE(?, description),
         location = COALESCE(?, location), contact = COALESCE(?, contact),
         images = COALESCE(?, images), status = ? WHERE id = ?`,
        [title || null, description || null, location || null, contact || null, images ?? null, newStatus, req.params.id]
      );
      return ApiResponse.success(res, null, isAdmin ? '修改成功' : '修改成功，已重新提交审核');
    } catch (e) {
      next(e);
    }
  }
);

// 删除物品（本人或管理员）
router.delete('/:id', auth, async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT user_id FROM items WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return ApiResponse.error(res, '物品不存在', 404);
    if (rows[0].user_id !== req.user.id && req.user.role !== 'admin') {
      return ApiResponse.error(res, '无权限删除', 403);
    }
    await pool.query('DELETE FROM items WHERE id = ?', [req.params.id]);
    return ApiResponse.success(res, null, '删除成功');
  } catch (e) {
    next(e);
  }
});

// 我的发布
router.get('/mine/list', auth, async (req, res, next) => {
  try {
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 10;
    const [countRows] = await pool.query('SELECT COUNT(*) AS total FROM items WHERE user_id = ?', [req.user.id]);
    const [rows] = await pool.query(
      `SELECT i.*, c.name AS category_name FROM items i
       LEFT JOIN categories c ON i.category_id = c.id
       WHERE i.user_id = ? ORDER BY i.created_at DESC LIMIT ? OFFSET ?`,
      [req.user.id, pageSize, (page - 1) * pageSize]
    );
    return ApiResponse.success(res, { list: rows, total: countRows[0].total, page, pageSize });
  } catch (e) {
    next(e);
  }
});

// 用户状态流转：标记已认领 / 已关闭（本人）
router.put('/:id/status', auth, async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['claimed', 'closed'].includes(status)) {
      return ApiResponse.error(res, '只能标记为 claimed 或 closed', 400);
    }
    const [rows] = await pool.query('SELECT user_id, status FROM items WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return ApiResponse.error(res, '物品不存在', 404);
    if (rows[0].user_id !== req.user.id && req.user.role !== 'admin') {
      return ApiResponse.error(res, '无权限操作', 403);
    }
    await pool.query('UPDATE items SET status = ? WHERE id = ?', [status, req.params.id]);
    return ApiResponse.success(res, null, '状态更新成功');
  } catch (e) {
    next(e);
  }
});

// ===== 管理员：审核与管理 =====
// 待审核列表
router.get('/admin/pending', auth, requireRole('admin'), async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT i.*, u.nickname AS user_nickname, c.name AS category_name
       FROM items i LEFT JOIN users u ON i.user_id = u.id
       LEFT JOIN categories c ON i.category_id = c.id
       WHERE i.status = 'pending' ORDER BY i.created_at DESC`
    );
    return ApiResponse.success(res, rows);
  } catch (e) {
    next(e);
  }
});

// 审核：通过 / 驳回
router.put(
  '/:id/audit',
  auth,
  requireRole('admin'),
  [body('status').isIn(['approved', 'rejected']).withMessage('审核状态不合法'), body('reason').optional()],
  validate,
  async (req, res, next) => {
    try {
      const { status, reason } = req.body;
      const [result] = await pool.query('UPDATE items SET status = ? WHERE id = ?', [status, req.params.id]);
      if (result.affectedRows === 0) return ApiResponse.error(res, '物品不存在', 404);
      if (reason) {
        await pool.query('UPDATE items SET audit_reason = ? WHERE id = ?', [reason, req.params.id]);
      }
      return ApiResponse.success(res, null, status === 'approved' ? '已通过审核' : '已驳回');
    } catch (e) {
      next(e);
    }
  }
);

// 管理员全量列表（含全部状态，带分页与搜索）
router.get(
  '/admin/list',
  auth,
  requireRole('admin'),
  [query('page').optional().isInt({ min: 1 }), query('pageSize').optional().isInt({ min: 1, max: 100 })],
  validate,
  async (req, res, next) => {
    try {
      const page = Number(req.query.page) || 1;
      const pageSize = Number(req.query.pageSize) || 10;
      const keyword = req.query.keyword || '';
      const where = keyword ? 'WHERE i.title LIKE ? OR i.description LIKE ?' : '';
      const params = keyword ? [`%${keyword}%`, `%${keyword}%`] : [];
      const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM items i ${where}`, params);
      const [rows] = await pool.query(
        `SELECT i.*, u.nickname AS user_nickname, c.name AS category_name
         FROM items i LEFT JOIN users u ON i.user_id = u.id
         LEFT JOIN categories c ON i.category_id = c.id
         ${where} ORDER BY i.created_at DESC LIMIT ? OFFSET ?`,
        [...params, pageSize, (page - 1) * pageSize]
      );
      return ApiResponse.success(res, { list: rows, total: countRows[0].total, page, pageSize });
    } catch (e) {
      next(e);
    }
  }
);

module.exports = router;
