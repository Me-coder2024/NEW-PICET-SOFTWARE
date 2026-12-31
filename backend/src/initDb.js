/**
 * Verifies the MongoDB Atlas connection and syncs Mongoose indexes
 * for the Registration and PortalUser collections.
 *
 * Usage: npm.cmd run db:init
 */
const { connectDb, disconnectDb } = require('./db');
const { Registration } = require('./models/Registration');
const { PortalUser } = require('./models/PortalUser');

async function main() {
  try {
    await connectDb();
    await Promise.all([Registration.syncIndexes(), PortalUser.syncIndexes()]);
    console.log('MongoDB indexes synced successfully.');
  } catch (err) {
    console.error('Failed to initialize MongoDB:', err.message);
    process.exitCode = 1;
  } finally {
    await disconnectDb();
  }
}

main();
