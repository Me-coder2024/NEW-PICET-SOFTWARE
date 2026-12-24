const mongoose = require('mongoose');
const config = require('./config');

async function connectDb() {
  if (!config.mongoUri) {
    throw new Error('MONGODB_URI is missing. Set it in backend/.env before starting the server.');
  }
  if (config.mongoUri.includes('<username>') || config.mongoUri.includes('<password>')) {
    throw new Error(
      'MONGODB_URI still contains placeholder values (<username>/<password>). Update backend/.env with your real MongoDB Atlas connection string.'
    );
  }

  await mongoose.connect(config.mongoUri, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`Connected to MongoDB database '${mongoose.connection.name}'`);
  return mongoose.connection;
}

async function disconnectDb() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

module.exports = { connectDb, disconnectDb };
