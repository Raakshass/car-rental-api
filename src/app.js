import express from "express";
import carsRouter from "./routes/cars.js";
import usersRouter from "./routes/users.js";
import rentalsRouter from "./routes/rentals.js";
import authRouter from "./routes/auth.js";

const app = express();

// Middleware
app.use(express.json());

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
  });
});

// Routes
app.use("/auth", authRouter);
app.use("/cars", carsRouter);
app.use("/users", usersRouter);
app.use("/rentals", rentalsRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "Route not found",
  });
});

export default app;
