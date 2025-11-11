import mongoose from "mongoose";
import pino from "pino";

const logger = pino({ name: "db" });

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is not defined");
  }

  try {
    await mongoose.connect(uri);
    logger.info({ host: mongoose.connection.host }, "MongoDB connected");
  } catch (error) {
    logger.error({ error: error.message }, "MongoDB connection failed");
    throw error;
  }
}

export function disconnectDB() {
  return mongoose.disconnect();
}
