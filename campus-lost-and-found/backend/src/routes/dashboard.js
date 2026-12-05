const express = require('express');
const pool = require('../config/db');
const ApiResponse = require('../utils/response');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

// 统计看板（管理员）：概览数字 + 多维度图表数据
router.get('/', auth, requireRole('admin'), async (req, res, next) => {
  try {
    // 概览统计
    const [userCount] = await pool.query('SELECT COUNT(*) AS c FROM users WHERE role = ?', ['user']);
    const [itemCount] = await pool.query('SELECT COUNT(*) AS c FROM items');
    const [pendingCount] = await pool.query("SELECT COUNT(*) AS c FROM items WHERE status = 'pending'");
    const [viewSum] = await pool.query('SELECT COALESCE(SUM(view_count), 0) AS c FROM items');
    const [claimedCount] = await pool.query("SELECT COUNT(*) AS c FROM items WHERE status = 'claimed'");

    // 图1：按分类统计物品数量（柱状图/饼图）
    const [byCategory] = await pool.query(
      `SELECT c.name, COUNT(i.id) AS value
       FROM categories c LEFT JOIN items i ON c.id = i.category_id
       GROUP BY c.id, c.name ORDER BY value DESC`
    );

    // 图2：按状态统计（饼图）
    const [byStatus] = await pool.query(
      `SELECT status, COUNT(*) AS value FROM items GROUP BY status`
    );
    const statusLabel = { pending: '待审核', approved: '已发布', rejected: '已驳回', claimed: '已认领', closed: '已关闭' };
    const statusData = byStatus.map(r => ({ name: statusLabel[r.status] || r.status, value: r.value }));

    // 图3：近 7 天发布趋势（折线图）
    const [trend] = await pool.query(
      `SELECT DATE(created_at) AS date, COUNT(*) AS value
       FROM items WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
       GROUP BY DATE(created_at) ORDER BY date ASC`
    );
    // 补齐近 7 天空缺日期
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const found = trend.find(t => t.date && t.date.toISOString().slice(0, 10) === key);
      days.push({ date: key.slice(5), value: found ? found.value : 0 });
    }

    // 图4：寻物 vs 招领 占比
    const [byType] = await pool.query(
      `SELECT type, COUNT(*) AS value FROM items GROUP BY type`
    );
    const typeLabel = { lost: '寻物启事', found: '失物招领' };
    const typeData = byType.map(r => ({ name: typeLabel[r.type] || r.type, value: r.value }));

    return ApiResponse.success(res, {
      overview: {
        userCount: userCount[0].c,
        itemCount: itemCount[0].c,
        pendingCount: pendingCount[0].c,
        viewCount: viewSum[0].c,
        claimedCount: claimedCount[0].c,
      },
      byCategory,
      byStatus: statusData,
      trend: days,
      byType: typeData,
    });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
