const { verify } = require('../utils/jwt');
const ApiResponse = require('../utils/response');

// JWT 鉴权中间件：从 Authorization 头解析 token，校验后挂载 req.user
function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return ApiResponse.error(res, '未登录或登录已过期', 401, 401);
  }
  const decoded = verify(token);
  if (!decoded) {
    return ApiResponse.error(res, '登录已过期，请重新登录', 401, 401);
  }
  req.user = { id: decoded.id, username: decoded.username, role: decoded.role };
  next();
}

// 角色校验：requireRole('admin') 仅管理员可访问
function requireRole(role) {
  return (req, res, next) => {
    if (!req.user) {
      return ApiResponse.error(res, '未登录', 401, 401);
    }
    if (req.user.role !== role) {
      return ApiResponse.error(res, '无权限访问该资源', 403, 403);
    }
    next();
  };
}

module.exports = { auth, requireRole };
