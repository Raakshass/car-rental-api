import express from "express";
import { Car } from "../models/index.js";

const router = express.Router();

// POST /cars - Add a new car
router.post("/", async (req, res) => {
  try {
    const { brand, model, dailyRate, available } = req.body;

    const car = new Car({
      brand,
      model,
      dailyRate,
      available,
    });

    await car.save();

    res.status(201).json({
      success: true,
      data: car,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }
    res.status(500).json({
      success: false,
      error: "Server error",
    });
  }
});

// GET /cars - Get all cars (with pagination and filtering)
router.get("/", async (req, res) => {
  try {
    const { available, page = 1, limit = 10 } = req.query;

    const filter = {};
    if (available !== undefined) {
      filter.available = available === "true";
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const cars = await Car.find(filter)
      .limit(limitNum)
      .skip(skip)
      .sort({ createdAt: -1 });

    const total = await Car.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: cars,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(total / limitNum),
        totalCars: total,
        carsPerPage: limitNum,
      },
    });
  } catch {
    res.status(500).json({
      success: false,
      error: "Server error",
    });
  }
});

export default router;
