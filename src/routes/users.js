import express from "express";
import { User, Rental } from "../models/index.js";

const router = express.Router();

// POST /users - Add a new user
router.post("/", async (req, res) => {
  try {
    const { name, email } = req.body;

    const user = new User({
      name,
      email,
    });

    await user.save();

    res.status(201).json({
      success: true,
      data: user,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }
    // Duplicate email (unique constraint violation)
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        error: "Email already exists",
      });
    }
    res.status(500).json({
      success: false,
      error: "Server error",
    });
  }
});

// GET /users/:id/rentals - Get all rentals by a user
router.get("/:id/rentals", async (req, res) => {
  try {
    const { id } = req.params;

    // Verify user exists
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    const rentals = await Rental.find({ userId: id })
      .populate("carId", "brand model dailyRate")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: rentals,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        error: "Invalid user ID format",
      });
    }
    res.status(500).json({
      success: false,
      error: "Server error",
    });
  }
});

export default router;
