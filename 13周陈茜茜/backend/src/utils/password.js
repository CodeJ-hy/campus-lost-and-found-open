const bcrypt = require('bcryptjs');

const SALT_ROUNDS = 10;

/** 密码加密 —— 注册时 */
async function hashPassword(plain) {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

/** 密码比对 —— 登录时 */
async function comparePassword(plain, hashed) {
  return bcrypt.compare(plain, hashed);
}

module.exports = { hashPassword, comparePassword };
