const bcrypt = require('bcryptjs');

const SALT_ROUNDS = 10;

// 密码加密（哈希 + 盐）
async function hashPassword(plain) {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

// 校验明文密码与哈希是否匹配
async function comparePassword(plain, hashed) {
  return bcrypt.compare(plain, hashed);
}

module.exports = { hashPassword, comparePassword };
