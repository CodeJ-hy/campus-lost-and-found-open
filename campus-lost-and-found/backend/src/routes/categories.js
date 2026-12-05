const express = require('express');
const { body } = require('express-validator');
const pool = require('../config/db');
const ApiResponse = require('../utils/response');
const validate = require('../middleware/validate');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

// 分类列表（公开，供发布与筛选使用）
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, icon, sort, status, created_at FROM categories ORDER BY sort ASC, id ASC'
    );
    return ApiResponse.success(res, rows);
  } catch (e) {
    next(e);
  }
});

// 新增分类（管理员）
router.post(
  '/',
  auth,
  requireRole('admin'),
  [
    body('name').notEmpty().withMessage('分类名称不能为空'),
    body('icon').optional().isString(),
    body('sort').optional().isInt({ min: 0 }).withMessage('排序必须为非负整数'),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { name, icon, sort } = req.body;
      const [exists] = await pool.query('SELECT id FROM categories WHERE name = ?', [name]);
      if (exists.length > 0) return ApiResponse.error(res, '分类名称已存在', 400);
      const [result] = await pool.query(
        'INSERT INTO categories (name, icon, sort, status) VALUES (?, ?, ?, ?)',
        [name, icon || '', sort || 0, 1]
      );
      return ApiResponse.success(res, { id: result.insertId }, '分类创建成功');
    } catch (e) {
      next(e);
    }
  }
);

// 修改分类（管理员）
router.put(
  '/:id',
  auth,
  requireRole('admin'),
  [
    body('name').notEmpty().withMessage('分类名称不能为空'),
    body('icon').optional().isString(),
    body('sort').optional().isInt({ min: 0 }),
    body('status').optional().isIn([0, 1]),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { name, icon, sort, status } = req.body;
      const [result] = await pool.query(
        'UPDATE categories SET name = ?, icon = COALESCE(?, icon), sort = COALESCE(?, sort), status = COALESCE(?, status) WHERE id = ?',
        [name, icon ?? null, sort ?? null, status ?? null, req.params.id]
      );
      if (result.affectedRows === 0) return ApiResponse.error(res, '分类不存在', 404);
      return ApiResponse.success(res, null, '分类更新成功');
    } catch (e) {
      next(e);
    }
  }
);

// 删除分类（管理员，仅当无关联物品时可删）
router.delete('/:id', auth, requireRole('admin'), async (req, res, next) => {
  try {
    const [used] = await pool.query('SELECT COUNT(*) AS c FROM items WHERE category_id = ?', [req.params.id]);
    if (used[0].c > 0) return ApiResponse.error(res, '该分类下存在物品，无法删除', 400);
    const [result] = await pool.query('DELETE FROM categories WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return ApiResponse.error(res, '分类不存在', 404);
    return ApiResponse.success(res, null, '分类删除成功');
  } catch (e) {
    next(e);
  }
});

module.exports = router;
