const express = require('express');
const cors = require('cors');
require('dotenv').config();

const ApiResponse = require('./utils/response');
const { errorHandler, notFound } = require('./middleware/error');
const authRouter = require('./routes/auth');

const app = express();

// ===== 全局中间件 =====
app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// ===== 健康检查 =====
app.get('/api/health', (req, res) => {
  ApiResponse.success(res, { status: 'ok', time: new Date().toISOString() }, '服务运行中');
});

// ===== 路由挂载 =====
app.use('/api/auth', authRouter);
// 后续：app.use('/api/items', itemsRouter); ...（第14周实现）

// ===== 兜底 =====
app.use(notFound);
app.use(errorHandler);

// ===== 启动 =====
const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, () => {
  console.log(`🚀 校园失物招领后端启动: http://127.0.0.1:${PORT}`);
});
