const { validationResult } = require('express-validator');
const ApiResponse = require('../utils/response');

/** express-validator 统一校验中间件 */
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const first = errors.array()[0];
    return ApiResponse.error(res, `${first.path}: ${first.msg}`, 400, 400);
  }
  next();
}

module.exports = validate;
