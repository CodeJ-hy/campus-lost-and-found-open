const express = require('express');
const { body, query } = require('express-validator');
const pool = require('../config/db');
const ApiResponse = require('../utils/response');
const validate = require('../middleware/validate');
const { auth, requireRole } = require('../middleware/auth');
const { hashPassword } = require('../utils/password');

const router = express.Router();

// 修改当前用户资料
router.put(
  '/profile',
  auth,
  [
    body('nickname').optional().isLength({ max: 20 }).withMessage('昵称最长 20 个字符'),
    body('phone').optional().matches(/^1[3-9]\d{9}$/).withMessage('手机号格式不正确'),
    body('avatar').optional().isURL().withMessage('头像地址格式不正确'),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { nickname, phone, avatar } = req.body;
      await pool.query(
        'UPDATE users SET nickname = COALESCE(?, nickname), phone = COALESCE(?, phone), avatar = COALESCE(?, avatar) WHERE id = ?',
        [nickname || null, phone || null, avatar || null, req.user.id]
      );
      return ApiResponse.success(res, null, '资料更新成功');
    } catch (e) {
      next(e);
    }
  }
);

// 修改密码
router.put(
  '/password',
  auth,
  [
    body('oldPassword').notEmpty().withMessage('原密码不能为空'),
    body('newPassword').isLength({ min: 6, max: 20 }).withMessage('新密码长度需在 6-20 之间'),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { oldPassword, newPassword } = req.body;
      const [rows] = await pool.query('SELECT password FROM users WHERE id = ?', [req.user.id]);
      const bcrypt = require('bcryptjs');
      const ok = await bcrypt.compare(oldPassword, rows[0].password);
      if (!ok) return ApiResponse.error(res, '原密码错误', 400);
      const hashed = await hashPassword(newPassword);
      await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashed, req.user.id]);
      return ApiResponse.success(res, null, '密码修改成功');
    } catch (e) {
      next(e);
    }
  }
);

// ===== 管理员：用户管理 =====
// 用户列表（分页 + 关键字搜索）
router.get(
  '/',
  auth,
  requireRole('admin'),
  [
    query('page').optional().isInt({ min: 1 }).withMessage('页码必须为正整数'),
    query('pageSize').optional().isInt({ min: 1, max: 100 }).withMessage('每页数量需在 1-100 之间'),
  ],
  validate,
  async (req, res, next) => {
    try {
      const page = Number(req.query.page) || 1;
      const pageSize = Number(req.query.pageSize) || 10;
      const keyword = req.query.keyword || '';
      const where = keyword ? 'WHERE username LIKE ? OR nickname LIKE ?' : '';
      const params = keyword ? [`%${keyword}%`, `%${keyword}%`] : [];
      const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM users ${where}`, params);
      const [rows] = await pool.query(
        `SELECT id, username, nickname, phone, avatar, role, status, created_at FROM users ${where} ORDER BY id DESC LIMIT ? OFFSET ?`,
        [...params, pageSize, (page - 1) * pageSize]
      );
      return ApiResponse.success(res, { list: rows, total: countRows[0].total, page, pageSize });
    } catch (e) {
      next(e);
    }
  }
);

// 启用/禁用用户
router.put(
  '/:id/status',
  auth,
  requireRole('admin'),
  [body('status').isIn([0, 1]).withMessage('状态值只能为 0 或 1')],
  validate,
  async (req, res, next) => {
    try {
      const { status } = req.body;
      const [result] = await pool.query('UPDATE users SET status = ? WHERE id = ?', [status, req.params.id]);
      if (result.affectedRows === 0) return ApiResponse.error(res, '用户不存在', 404);
      return ApiResponse.success(res, null, status === 1 ? '已启用' : '已禁用');
    } catch (e) {
      next(e);
    }
  }
);

// 设置用户角色
router.put(
  '/:id/role',
  auth,
  requireRole('admin'),
  [body('role').isIn(['user', 'admin']).withMessage('角色只能为 user 或 admin')],
  validate,
  async (req, res, next) => {
    try {
      const { role } = req.body;
      const [result] = await pool.query('UPDATE users SET role = ? WHERE id = ?', [role, req.params.id]);
      if (result.affectedRows === 0) return ApiResponse.error(res, '用户不存在', 404);
      return ApiResponse.success(res, null, '角色更新成功');
    } catch (e) {
      next(e);
    }
  }
);

module.exports = router;
