const ApiResponse = require('../utils/response');

/** 全局异常兜底 */
function errorHandler(err, req, res, next) {
  console.error('❌ 服务异常:', err);
  ApiResponse.error(res, err.message || '服务器内部错误', 500, 500);
}

/** 404 兜底 */
function notFound(req, res) {
  ApiResponse.error(res, '接口不存在', 404, 404);
}

module.exports = { errorHandler, notFound };
