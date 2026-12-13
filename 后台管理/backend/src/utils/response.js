// 统一响应封装：{ code, message, data }
class ApiResponse {
  static success(res, data = null, message = '操作成功') {
    return res.json({ code: 0, message, data });
  }
  static error(res, message = '操作失败', code = 1, status = 200) {
    return res.status(status).json({ code, message, data: null });
  }
}

module.exports = ApiResponse;
