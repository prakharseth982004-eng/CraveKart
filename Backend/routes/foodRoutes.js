
const express = require("express");
const router = express.Router();

const {
  getFoods,
  addFood,
  updateFood,
  deleteFood,
} = require("../controllers/foodController");

const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/authMiddleware").adminOnly;

// Public route
router.get("/", getFoods);

// Admin-only routes
router.post("/", protect, adminOnly, addFood);
router.put("/:id", protect, adminOnly, updateFood);
router.delete("/:id", protect, adminOnly, deleteFood);

module.exports = router;
