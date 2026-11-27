
const express = require("express");
const router = express.Router();

const {
  signup,
  login,
  updateProfile,
  getAllCustomers,
} = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/authMiddleware").adminOnly;

// Signup API
router.post("/signup", signup);

// Login API
router.post("/login", login);

// Update Profile API
router.put("/profile", protect, updateProfile);

// Admin: Get All Customers
router.get("/customers", protect, adminOnly, getAllCustomers);

module.exports = router;
