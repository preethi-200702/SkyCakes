import mongoose from 'mongoose';

/**
 * Connects to MongoDB Atlas using MONGO_URI from environment variables.
 * Skips connection with a warning if MONGO_URI is not configured yet.
 */
export const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri || mongoUri.includes('<username>')) {
    console.warn('MONGO_URI is not configured. Skipping MongoDB connection for now.');
    return;
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};
