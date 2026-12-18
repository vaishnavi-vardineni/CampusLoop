const env = require('./config/env');
const { connectDB, disconnectDB } = require('./config/db');
const app = require('./app');

async function start() {
  if (!env.jwtSecret || env.jwtSecret.length < 16) {
    console.error('JWT_SECRET is missing or too short (need 16+ characters). Check server/.env');
    process.exit(1);
  }

  try {
    await connectDB(env.mongoUri);
    console.log('MongoDB connected');
  } catch (err) {
    console.error(`MongoDB connection failed: ${err.message}`);
    console.error('Is MongoDB running, and is MONGO_URI in server/.env correct?');
    process.exit(1);
  }

  const server = app.listen(env.port, () => {
    console.log(`CampusLoop API running on http://localhost:${env.port} (${env.nodeEnv})`);
  });

  const shutdown = async () => {
    console.log('Shutting down...');
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start();
