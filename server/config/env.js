const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

// Single place where environment variables are read, so names stay consistent.
const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/campusloop',
  mongoUriTest: process.env.MONGO_URI_TEST || '',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
};

module.exports = env;
