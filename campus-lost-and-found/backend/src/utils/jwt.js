const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET || 'campus_lost_and_found_jwt_secret_2024';
const EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// 生成 token，载荷包含用户 id 与角色
function sign(payload) {
  return jwt.sign(payload, SECRET, { expiresIn: EXPIRES_IN });
}

// 校验 token，失败返回 null
function verify(token) {
  try {
    return jwt.verify(token, SECRET);
  } catch (e) {
    return null;
  }
}

module.exports = { sign, verify, SECRET };
