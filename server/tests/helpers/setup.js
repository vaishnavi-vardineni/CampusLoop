// Must be required BEFORE app/config so these values are picked up.
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-only-secret-not-for-production-123';

const env = require('../../config/env');

// Returns the test DB URI, or '' when API tests should be skipped.
function getTestUri() {
  const uri = env.mongoUriTest;
  if (!uri) return '';
  const dbName = uri.split('/').pop().split('?')[0];
  if (!/test/i.test(dbName) || uri === env.mongoUri) {
    throw new Error('MONGO_URI_TEST must point to a database whose name contains "test" and differs from MONGO_URI');
  }
  return uri;
}

module.exports = { getTestUri };
