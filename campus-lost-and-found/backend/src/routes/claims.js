const express = require('express');
const { body } = require('express-validator');
const pool = require('../config/db');
const ApiResponse = require('../utils/response');
const validate = require('../middleware/validate');
const { auth } = require('../middleware/auth');

const router = express.Router();

// 发起认领申请
router.post(
  '/',
  auth,
  [
    body('itemId').isInt({ min: 1 }).withMessage('物品 id 不合法'),
    body('message').isLength({ min: 2, max: 300 }).withMessage('认领说明长度需在 2-300 之间'),
    body('contact').notEmpty().withMessage('联系方式不能为空'),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { itemId, message, contact } = req.body;
      const [items] = await pool.query('SELECT id, user_id, status FROM items WHERE id = ?', [itemId]);
      if (items.length === 0) return ApiResponse.error(res, '物品不存在', 404);
      if (items[0].status !== 'approved') return ApiResponse.error(res, '该物品当前不可认领', 400);
      if (items[0].user_id === req.user.id) return ApiResponse.error(res, '不能认领自己发布的物品', 400);
      const [dup] = await pool.query(
        'SELECT id FROM claims WHERE item_id = ? AND user_id = ? AND status = ?',
        [itemId, req.user.id, 'pending']
      );
      if (dup.length > 0) return ApiResponse.error(res, '您已提交过认领申请，请等待处理', 400);
      const [result] = await pool.query(
        'INSERT INTO claims (item_id, user_id, message, contact, status) VALUES (?, ?, ?, ?, ?)',
        [itemId, req.user.id, message, contact, 'pending']
      );
      return ApiResponse.success(res, { id: result.insertId }, '认领申请已提交');
    } catch (e) {
      next(e);
    }
  }
);

// 我的认领申请
router.get('/mine', auth, async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT cl.*, i.title AS item_title, i.type AS item_type, i.images AS item_images
       FROM claims cl LEFT JOIN items i ON cl.item_id = i.id
       WHERE cl.user_id = ? ORDER BY cl.created_at DESC`,
      [req.user.id]
    );
    return ApiResponse.success(res, rows);
  } catch (e) {
    next(e);
  }
});

// 某物品的认领申请列表（仅发布者本人或管理员可见）
router.get('/item/:itemId', auth, async (req, res, next) => {
  try {
    const [items] = await pool.query('SELECT user_id FROM items WHERE id = ?', [req.params.itemId]);
    if (items.length === 0) return ApiResponse.error(res, '物品不存在', 404);
    if (items[0].user_id !== req.user.id && req.user.role !== 'admin') {
      return ApiResponse.error(res, '无权限查看', 403);
    }
    const [rows] = await pool.query(
      `SELECT cl.*, u.nickname AS user_nickname, u.avatar AS user_avatar
       FROM claims cl LEFT JOIN users u ON cl.user_id = u.id
       WHERE cl.item_id = ? ORDER BY cl.created_at DESC`,
      [req.params.itemId]
    );
    return ApiResponse.success(res, rows);
  } catch (e) {
    next(e);
  }
});

// 处理认领申请（通过/驳回）：发布者或管理员
router.put(
  '/:id',
  auth,
  [body('status').isIn(['approved', 'rejected']).withMessage('处理状态不合法')],
  validate,
  async (req, res, next) => {
    try {
      const { status } = req.body;
      const [rows] = await pool.query(
        'SELECT cl.*, i.user_id AS item_owner FROM claims cl LEFT JOIN items i ON cl.item_id = i.id WHERE cl.id = ?',
        [req.params.id]
      );
      if (rows.length === 0) return ApiResponse.error(res, '申请不存在', 404);
      const claim = rows[0];
      if (claim.item_owner !== req.user.id && req.user.role !== 'admin') {
        return ApiResponse.error(res, '无权限处理', 403);
      }
      await pool.query('UPDATE claims SET status = ? WHERE id = ?', [status, req.params.id]);
      // 通过后，物品状态自动置为已认领
      if (status === 'approved') {
        await pool.query('UPDATE items SET status = ? WHERE id = ?', ['claimed', claim.item_id]);
      }
      return ApiResponse.success(res, null, status === 'approved' ? '已通过认领' : '已驳回认领');
    } catch (e) {
      next(e);
    }
  }
);

module.exports = router;
