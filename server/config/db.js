const dns = require('dns');
const mongoose = require('mongoose');

async function connectDB(uri) {
  // Some networks/routers block the SRV DNS lookup that mongodb+srv:// needs
  // (error: "querySrv ECONNREFUSED"). Using public DNS for this process fixes it.
  if (uri.startsWith('mongodb+srv://')) dns.setServers(['8.8.8.8', '1.1.1.1']);

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
  return mongoose.connection;
}

async function disconnectDB() {
  await mongoose.disconnect();
}

module.exports = { connectDB, disconnectDB };
