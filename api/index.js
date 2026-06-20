const serverless = require('serverless-http');
const { app, connectDB } = require('../server/app');

// Ensure DB connection is initiated (cache promise globally to avoid reconnecting on every cold start)
let dbPromise = null;
async function ensureDb() {
  if (!dbPromise) dbPromise = connectDB();
  return dbPromise;
}

// Create handler once
const handler = serverless(app);

module.exports = async (req, res) => {
  try {
    await ensureDb();
  } catch (e) {
    console.warn('DB connect attempt in serverless handler:', e && e.message);
  }
  return handler(req, res);
};
