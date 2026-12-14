const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');
const config = require('../config/env');
const AppError = require('../utils/AppError');

const ALLOWED_EXTENSIONS = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

function uploadBufferToCloudinary(buffer, folder) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `messmate/${folder}`,
        resource_type: 'image',
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error) {
          return reject(new AppError('Image upload to cloud storage failed', 502));
        }
        return resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });
}

async function saveImage(file, folder = 'general') {
  if (!file) return '';

  const ext = ALLOWED_EXTENSIONS[file.mimetype];
  if (!ext) {
    throw new AppError('Only JPG, JPEG, PNG, and WEBP images are allowed', 400);
  }

  if (isCloudinaryConfigured) {
    return uploadBufferToCloudinary(file.buffer, folder);
  }

  if (config.isProd) {
    throw new AppError(
      'Cloud image storage is not configured on the server. Please configure Cloudinary credentials.',
      503
    );
  }

  const targetDir = path.resolve(__dirname, '../uploads', folder);
  fs.mkdirSync(targetDir, { recursive: true });

  const fileName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const fullPath = path.join(targetDir, fileName);
  await fs.promises.writeFile(fullPath, file.buffer);

  return `/uploads/${folder}/${fileName}`;
}

module.exports = {
  saveImage,
  ALLOWED_EXTENSIONS,
};
