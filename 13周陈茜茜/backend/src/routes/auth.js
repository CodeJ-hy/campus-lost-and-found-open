const express = require('express');
const { body } = require('express-validator');

const pool = require('../config/db');
const validate = require('../middleware/validate');
const { auth } = require('../middleware/auth');
const ApiResponse = require('../utils/response');
const { hashPassword, comparePassword } = require('../utils/password');
const { sign } = require('../utils/jwt');

const router = express.Router();

// ===== 注册（双层校验：express-validator + bcrypt 加密） =====
router.post('/register',
  [
    body('username').isLength({ min: 3, max: 20 }).withMessage('用户名长度 3-20'),
    body('password').isLength({ min: 6, max: 20 }).withMessage('密码长度 6-20'),
    body('phone').optional().matches(/^1[3-9]\d{9}$/).withMessage('手机号格式不正确'),
  ],
  validate,
  async (req, res, next) => {
    const { username, password, nickname = '', phone = '' } = req.body;
    try {
      // 用户名唯一检查
      const [exists] = await pool.query(
        'SELECT id FROM users WHERE username = ?', [username]
      );
      if (exists.length) return ApiResponse.error(res, '用户名已存在', 400);

      // bcrypt 密码加密
      const hashed = await hashPassword(password);

      // 入库（注册用户默认 role=user）
      const [result] = await pool.query(
        `INSERT INTO users (username, password, nickname, phone, role, status)
         VALUES (?, ?, ?, ?, 'user', 1)`,
        [username, hashed, nickname || username, phone]
      );
      ApiResponse.success(res, { id: result.insertId }, '注册成功');
    } catch (e) { next(e); }
  }
);

// ===== 登录（密码校验 + JWT 签发） =====
router.post('/login',
  [
    body('username').notEmpty().withMessage('请输入用户名'),
    body('password').notEmpty().withMessage('请输入密码'),
  ],
  validate,
  async (req, res, next) => {
    const { username, password } = req.body;
    try {
      const [rows] = await pool.query(
        'SELECT id, username, password, nickname, phone, avatar, role, status FROM users WHERE username = ?',
        [username]
      );
      if (!rows.length) return ApiResponse.error(res, '用户名或密码错误', 400);

      const user = rows[0];
      // 账号禁用检查
      if (!user.status) return ApiResponse.error(res, '账号已被禁用', 403);

      // bcrypt 密码比对
      const ok = await comparePassword(password, user.password);
      if (!ok) return ApiResponse.error(res, '用户名或密码错误', 400);

      // JWT 签发（载荷含 id / username / role）
      const token = sign({ id: user.id, username: user.username, role: user.role });

      // 返回前端（去掉 password）
      const userInfo = { id: user.id, username: user.username, nickname: user.nickname,
        phone: user.phone, avatar: user.avatar, role: user.role };
      ApiResponse.success(res, { token, userInfo }, '登录成功');
    } catch (e) { next(e); }
  }
);

// ===== 获取当前用户信息（鉴权接口） =====
router.get('/profile', auth, async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, username, nickname, phone, avatar, role, status, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    if (!rows.length) return ApiResponse.error(res, '用户不存在', 404);
    ApiResponse.success(res, rows[0]);
  } catch (e) { next(e); }
});

module.exports = router;
