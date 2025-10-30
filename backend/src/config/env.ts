import dotenv from 'dotenv';

dotenv.config();

export const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT || '4000', 10),
  MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/admin_auth',
  JWT_SECRET: process.env.JWT_SECRET || 'change_me_in_prod',
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:9002',
  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
  REDIS_TTL_SECONDS: parseInt(process.env.REDIS_TTL_SECONDS || '600', 10)
};

if (!process.env.MONGO_URI) {
  // still allow default for local dev, but log a warning
  console.warn('[env] MONGO_URI not set, using default/local value');
}
if (!process.env.JWT_SECRET) {
  console.warn('[env] JWT_SECRET not set, using insecure default');
}
