const multer = require('multer');
const AppError = require('../utils/AppError');

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1,
  },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      return cb(
        new AppError('Invalid file format. Only JPG, JPEG, PNG, and WEBP images are allowed.', 400),
        false
      );
    }
    return cb(null, true);
  },
});

module.exports = {
  uploadSingleImage: upload.single('image'),
  MAX_FILE_SIZE,
  ALLOWED_MIME_TYPES,
};
