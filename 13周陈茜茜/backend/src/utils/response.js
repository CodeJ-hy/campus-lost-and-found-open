// 统一响应工具
class ApiResponse {
  // 成功响应
  static success(res, data = null, message = 'ok', code = 0) {
    return res.json({ code, message, data });
  }
  // 业务错误
  static error(res, message = 'error', httpStatus = 400, code = httpStatus) {
    return res.status(httpStatus).json({ code, message, data: null });
  }
}

module.exports = ApiResponse;
