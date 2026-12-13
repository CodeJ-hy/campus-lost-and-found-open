const { validationResult } = require('express-validator');
const ApiResponse = require('../utils/response');

// 参数校验结果统一处理：校验不通过时返回第一条错误信息
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const first = errors.array()[0];
    return ApiResponse.error(res, `${first.path}: ${first.msg}`, 400, 400);
  }
  next();
}

module.exports = validate;
