const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const isProd = process.env.NODE_ENV === 'production';

if (isProd && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is required in production');
}

if (isProd && !process.env.MONGODB_URI) {
  throw new Error('MONGODB_URI environment variable is required in production');
}

const configuredClientOrigins = [
  process.env.CLIENT_URL,
  process.env.CORS_ALLOWED_ORIGINS,
]
  .filter(Boolean)
  .join(',')
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean);

const localDevelopmentOrigins = isProd
  ? []
  : ['http://localhost:5173', 'http://localhost:5174'];
const clientOrigins = [...new Set([...configuredClientOrigins, ...localDevelopmentOrigins])];

module.exports = {
  port: parseInt(process.env.PORT, 10) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd,
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/messmate',
  jwtSecret: process.env.JWT_SECRET || 'messmate_dev_only_secret_change_in_production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: clientOrigins[0] || '',
  clientUrls: clientOrigins,
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: parseInt(process.env.SMTP_PORT, 10) || 587,
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.EMAIL_FROM || 'noreply@messmate.local',
  },
  useInMemoryDb: !isProd && process.env.USE_IN_MEMORY_DB === 'true',
};
