import "dotenv/config";
import pino from "pino";
import { buildApp } from "./app.js";
import { connectDB } from "./db.js";

const logger = pino({ level: process.env.LOG_LEVEL || "info" });
const app = buildApp();

const port = Number(process.env.PORT || 3000);

// Connect to MongoDB, then start server
connectDB()
  .then(() => {
    app.listen(port, () => {
      logger.info({ port, env: process.env.NODE_ENV || "development" }, "server started");
    });
  })
  .catch((err) => {
    logger.error({ error: err.message }, "Failed to start server");
    process.exit(1);
  });
