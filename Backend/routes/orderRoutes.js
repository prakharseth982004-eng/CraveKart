
const express = require("express");
const router = express.Router();

const {
  placeOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
  cancelMyOrder,
} = require("../controllers/orderController");

const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/authMiddleware").adminOnly;

// User routes
router.post("/", protect, placeOrder);
router.get("/my-orders", protect, getMyOrders);
router.put("/:id/cancel", protect, cancelMyOrder);

// Admin routes
router.get("/all", protect, adminOnly, getAllOrders);
router.put("/:id/status", protect, adminOnly, updateOrderStatus);

module.exports = router;

