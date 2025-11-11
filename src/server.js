import "dotenv/config";
import pino from "pino";
import app from "./app.js";
import { connectDB } from "./db.js";

const logger = pino();

const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || "development";

const startServer = async () => {
  try {
    // Connect to database
    await connectDB();

    // Start server
    app.listen(PORT, () => {
      logger.info(
        {
          port: PORT,
          env: NODE_ENV,
        },
        "server started"
      );
    });
  } catch (error) {
    logger.error({ error: error.message }, "Failed to start server");
    process.exit(1);
  }
};

startServer();
