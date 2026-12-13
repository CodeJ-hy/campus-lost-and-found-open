const ApiResponse = require('../utils/response');

// 统一异常处理：捕获 next(err) 与未处理异常，返回统一格式
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error('[ERROR]', err.message);
  // 参数校验类错误
  if (err && err.type === 'entity.parse.failed') {
    return ApiResponse.error(res, '请求体格式错误', 400, 400);
  }
  // multer 文件上传错误
  if (err && err.code === 'LIMIT_FILE_SIZE') {
    return ApiResponse.error(res, '文件过大，单张图片不能超过 2MB', 400, 400);
  }
  const status = err.status || 500;
  return ApiResponse.error(res, err.message || '服务器内部错误', status, status);
}

// 404 处理
function notFound(req, res) {
  return ApiResponse.error(res, `接口不存在: ${req.method} ${req.path}`, 404, 404);
}

module.exports = { errorHandler, notFound };
