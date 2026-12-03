const app = require('../server');
const connectDB = require('../config/db');

let readyPromise;

async function ensureDb() {
  if (!readyPromise) {
    readyPromise = connectDB().catch((error) => {
      readyPromise = undefined;
      throw error;
    });
  }
  await readyPromise;
}

module.exports = async function handler(req, res) {
  try {
    await ensureDb();
  } catch (error) {
    console.error(`Database connection failed: ${error.message}`);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    return res.end(
      JSON.stringify({
        message: 'Database connection failed. Check MONGODB_URI in the deployment environment.',
      })
    );
  }

  return app(req, res);
};