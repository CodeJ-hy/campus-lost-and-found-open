const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const ApiResponse = require('../utils/response');
const { auth } = require('../middleware/auth');

const router = express.Router();

// 上传目录（确保存在）
const uploadDir = path.join(__dirname, '..', '..', process.env.UPLOAD_DIR || 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// multer 存储配置
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '.png';
    const name = `${Date.now()}_${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, name);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
  fileFilter: (req, file, cb) => {
    const allow = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (allow.includes(file.mimetype)) cb(null, true);
    else cb(new Error('仅支持 jpg/png/gif/webp 格式图片'));
  },
});

// 单图/多图上传（登录后可用）
router.post('/image', auth, upload.array('files', 6), (req, res) => {
  if (!req.files || req.files.length === 0) {
    return ApiResponse.error(res, '请选择要上传的图片', 400);
  }
  const base = process.env.UPLOAD_BASE_URL || `http://localhost:${process.env.PORT || 3000}`;
  const urls = req.files.map(f => `${base}/uploads/${f.filename}`);
  return ApiResponse.success(res, { urls }, '上传成功');
});

module.exports = router;
