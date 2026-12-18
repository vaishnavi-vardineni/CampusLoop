const jwt = require('jsonwebtoken');
const env = require('../config/env');

module.exports = function generateToken(userId) {
  if (!env.jwtSecret) throw new Error('JWT_SECRET is not configured');
  return jwt.sign({ id: String(userId) }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
};
