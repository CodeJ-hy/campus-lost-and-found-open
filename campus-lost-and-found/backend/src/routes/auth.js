const express = require('express');
const { body } = require('express-validator');
const pool = require('../config/db');
const { hashPassword, comparePassword } = require('../utils/password');
const { sign } = require('../utils/jwt');
const ApiResponse = require('../utils/response');
const validate = require('../middleware/validate');
const { auth } = require('../middleware/auth');

const router = express.Router();

// 注册
router.post(
  '/register',
  [
    body('username').isLength({ min: 3, max: 20 }).withMessage('用户名长度需在 3-20 之间'),
    body('password').isLength({ min: 6, max: 20 }).withMessage('密码长度需在 6-20 之间'),
    body('nickname').optional().isLength({ max: 20 }).withMessage('昵称最长 20 个字符'),
    body('phone').optional().matches(/^1[3-9]\d{9}$/).withMessage('手机号格式不正确'),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { username, password, nickname, phone } = req.body;
      const [exists] = await pool.query('SELECT id FROM users WHERE username = ?', [username]);
      if (exists.length > 0) {
        return ApiResponse.error(res, '用户名已存在', 400);
      }
      const hashed = await hashPassword(password);
      const [result] = await pool.query(
        'INSERT INTO users (username, password, nickname, phone, role, status) VALUES (?, ?, ?, ?, ?, ?)',
        [username, hashed, nickname || username, phone || '', 'user', 1]
      );
      return ApiResponse.success(res, { id: result.insertId }, '注册成功');
    } catch (e) {
      next(e);
    }
  }
);

// 登录
router.post(
  '/login',
  [
    body('username').notEmpty().withMessage('用户名不能为空'),
    body('password').notEmpty().withMessage('密码不能为空'),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { username, password } = req.body;
      const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
      if (rows.length === 0) {
        return ApiResponse.error(res, '用户名或密码错误', 400);
      }
      const user = rows[0];
      if (user.status !== 1) {
        return ApiResponse.error(res, '账号已被禁用，请联系管理员', 403);
      }
      const ok = await comparePassword(password, user.password);
      if (!ok) {
        return ApiResponse.error(res, '用户名或密码错误', 400);
      }
      const token = sign({ id: user.id, username: user.username, role: user.role });
      return ApiResponse.success(
        res,
        {
          token,
          userInfo: {
            id: user.id,
            username: user.username,
            nickname: user.nickname,
            phone: user.phone,
            avatar: user.avatar,
            role: user.role,
          },
        },
        '登录成功'
      );
    } catch (e) {
      next(e);
    }
  }
);

// 获取当前登录用户信息
router.get('/profile', auth, async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, username, nickname, phone, avatar, role, status, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    if (rows.length === 0) return ApiResponse.error(res, '用户不存在', 404);
    return ApiResponse.success(res, rows[0]);
  } catch (e) {
    next(e);
  }
});

module.exports = router;
