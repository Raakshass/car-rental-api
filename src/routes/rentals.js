import express from "express";
import { Rental, Car} from "../models/index.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

// POST /rentals - Rent a car (protected)
router.post("/", authenticate, async (req, res) => {
  try {
    const { carId, startDate } = req.body;
    const userId = req.user._id; // Get userId from authenticated user

    // Validate car exists and is available
    const car = await Car.findById(carId);
    if (!car) {
      return res.status(404).json({
        success: false,
        error: "Car not found",
      });
    }

    if (!car.available) {
      return res.status(400).json({
        success: false,
        error: "Car is not available for rent",
      });
    }

    // Create rental
    const rental = new Rental({
      userId,
      carId,
      startDate: startDate || new Date(),
    });

    await rental.save();

    // Mark car as unavailable
    car.available = false;
    await car.save();

    res.status(201).json({
      success: true,
      data: rental,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        error: "Invalid ID format",
      });
    }
    res.status(500).json({
      success: false,
      error: "Server error",
    });
  }
});

// PUT /rentals/:id/return - Return a car (protected)
router.put("/:id/return", authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const rental = await Rental.findById(id);
    if (!rental) {
      return res.status(404).json({
        success: false,
        error: "Rental not found",
      });
    }

    // Check if rental belongs to authenticated user
    if (rental.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: "You can only return your own rentals",
      });
    }

    if (rental.endDate) {
      return res.status(400).json({
        success: false,
        error: "Car already returned",
      });
    }

    // Get car details for rate calculation
    const car = await Car.findById(rental.carId);
    if (!car) {
      return res.status(404).json({
        success: false,
        error: "Car not found",
      });
    }

    // Calculate total cost
    const endDate = new Date();
    const startDate = new Date(rental.startDate);
    const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
    const totalCost = days * car.dailyRate;

    // Update rental
    rental.endDate = endDate;
    rental.totalCost = totalCost;
    await rental.save();

    // Mark car as available
    car.available = true;
    await car.save();

    res.status(200).json({
      success: true,
      data: rental,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        error: "Invalid ID format",
      });
    }
    res.status(500).json({
      success: false,
      error: "Server error",
    });
  }
});

export default router;
