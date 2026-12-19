const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET || 'campus_lost_and_found_jwt_secret_2024';
const EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

/** 签发 JWT —— 登录成功时调用 */
function sign(payload) {
  return jwt.sign(payload, SECRET, { expiresIn: EXPIRES_IN });
}

/** 校验 JWT —— 每次请求鉴权时调用，返回 payload 或 null */
function verify(token) {
  try {
    return jwt.verify(token, SECRET);
  } catch (e) {
    return null;
  }
}

module.exports = { sign, verify };
