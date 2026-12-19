const { verify } = require('../utils/jwt');
const ApiResponse = require('../utils/response');

/** 登录鉴权中间件 */
function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return ApiResponse.error(res, '未登录', 401);

  const decoded = verify(token);
  if (!decoded) return ApiResponse.error(res, '登录已过期', 401);

  req.user = { id: decoded.id, username: decoded.username, role: decoded.role };
  next();
}

/** 角色权限中间件（≥2种角色：user / admin） */
function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return ApiResponse.error(res, '无权限', 403);
    }
    next();
  };
}

module.exports = { auth, requireRole };
