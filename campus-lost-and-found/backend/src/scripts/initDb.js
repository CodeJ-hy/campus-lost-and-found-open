// 一键初始化数据库：创建 campus_lost 库 -> 建表 -> 导入种子数据
// 用法：node src/scripts/initDb.js
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

async function runSqlFile(conn, file) {
  const raw = fs.readFileSync(file, 'utf8');
  // 先按行剔除 -- 注释（避免注释与首条语句粘连后被整体丢弃），再按分号切分逐条执行
  const cleaned = raw
    .split(/\r?\n/)
    .filter((line) => !line.trim().startsWith('--'))
    .join('\n');
  const statements = cleaned
    .split(/;\s*(?:\r?\n|$)/)
    .map((s) => s.trim())
    .filter(Boolean);
  for (const stmt of statements) {
    await conn.query(stmt);
  }
}

(async () => {
  const host = process.env.DB_HOST || '127.0.0.1';
  const port = Number(process.env.DB_PORT) || 3306;
  const user = process.env.DB_USER || 'root';
  const password = process.env.DB_PASSWORD || '';
  const conn = await mysql.createConnection({ host, port, user, password, multipleStatements: true });
  console.log('已连接 MySQL');
  await runSqlFile(conn, path.join(__dirname, '..', '..', 'sql', 'schema.sql'));
  console.log('建表完成');
  await runSqlFile(conn, path.join(__dirname, '..', '..', 'sql', 'seed.sql'));
  console.log('种子数据导入完成');
  await conn.end();
  console.log('数据库初始化成功！');
})().catch(e => {
  console.error('初始化失败:', e.message);
  process.exit(1);
});
