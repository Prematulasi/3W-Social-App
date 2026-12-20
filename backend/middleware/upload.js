const multer = require('multer');
const { httpError } = require('../utils/helpers');

const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

module.exports = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) =>
    allowed.includes(file.mimetype) ? cb(null, true) : cb(httpError(400, 'Only JPG, PNG, WEBP or GIF images are allowed')),
}).single('image');
