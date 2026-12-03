const mongoose = require('mongoose');

let cachedPromise = global.__doctorTrackerMongoPromise;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri.includes('<username>') || uri.includes('<password>')) {
    const error = new Error(
      'MONGODB_URI is missing or still using placeholder values. Set it in the environment.'
    );
    error.statusCode = 500;
    throw error;
  }

  if (!cachedPromise) {
    cachedPromise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 10000,
        maxPoolSize: 10,
      })
      .then((conn) => {
        console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);

        mongoose.connection.on('error', (err) => {
          console.error(`MongoDB connection error: ${err.message}`);
        });

        mongoose.connection.on('disconnected', () => {
          console.warn('MongoDB disconnected');
        });

        return conn;
      });

    global.__doctorTrackerMongoPromise = cachedPromise;
  }

  try {
    await cachedPromise;
  } catch (error) {
    global.__doctorTrackerMongoPromise = undefined;
    cachedPromise = undefined;
    throw error;
  }
};

module.exports = connectDB;