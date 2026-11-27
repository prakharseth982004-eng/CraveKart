
const express = require("express");
const router = express.Router();

const {
  addReview,
  getMyReviews,
  getFoodReviews,
  getAllReviews,
  deleteReview,
} = require("../controllers/reviewController");

const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/authMiddleware").adminOnly;

// Customer routes
router.post("/", protect, addReview);
router.get("/my-reviews", protect, getMyReviews);

// Public food reviews
router.get("/food/:foodId", getFoodReviews);

// Admin routes
router.get("/all", protect, adminOnly, getAllReviews);
router.delete("/:id", protect, adminOnly, deleteReview);

module.exports = router;
