import express from "express";
import helmet from "helmet";
import cors from "cors";
import carRoutes from "./routes/cars.js";
import userRoutes from "./routes/users.js";
import rentalRoutes from "./routes/rentals.js";

export function buildApp() {
  const app = express();

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(cors());
  app.use(express.json());

  // Health check
  app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok" });
  });

  // API routes
  app.use("/cars", carRoutes);
  app.use("/users", userRoutes);
  app.use("/rentals", rentalRoutes);

  return app;
}
