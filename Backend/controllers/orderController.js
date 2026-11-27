
const Order = require("../models/Order");
const Food = require("../models/Food");
const Notification = require("../models/Notification");
// Place New Order
const placeOrder = async (req, res) => {
  try {
    const {
      items,
      deliveryAddress,
      couponCode,
      paymentMethod = "COD",
      demoPaymentSuccess = false,
      onlineMethod = null,
      selectedBank = null,
    } = req.body;

    // Check delivery details
    if (
      !deliveryAddress ||
      !deliveryAddress.name ||
      !deliveryAddress.phone ||
      !deliveryAddress.street ||
      !deliveryAddress.city ||
      !deliveryAddress.pincode
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide complete delivery details",
      });
    }

    // Validate payment method
    if (!["COD", "Online"].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }

    // Demo payment simulation only
    if (paymentMethod === "Online" && demoPaymentSuccess !== true) {
      return res.status(400).json({
        success: false,
        message: "Demo payment failed or not completed",
      });
    }

    // Validate online payment type
    if (
      paymentMethod === "Online" &&
      !["UPI", "CARD", "NETBANKING"].includes(onlineMethod)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid payment type",
      });
    }

    // Validate bank selection
    if (
      paymentMethod === "Online" &&
      onlineMethod === "NETBANKING" &&
      !["SBI", "HDFC", "ICICI", "AXIS", "PNB"].includes(selectedBank)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid bank",
      });
    }

    // Check cart items
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty",
      });
    }

    // Validate items and quantities
    for (const item of items) {
      if (
        !item.foodId ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid food item or quantity",
        });
      }
    }

    // Calculate subtotal using database prices
    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      const food = await Food.findById(item.foodId);

      if (!food) {
        return res.status(404).json({
          success: false,
          message: "Food item not found",
        });
      }

      orderItems.push({
        food: food._id,
        name: food.name,
        price: food.price,
        quantity: item.quantity,
        image: food.image,
      });

      subtotal += food.price * item.quantity;
    }

    // Apply coupon
    let discountAmount = 0;
    let deliveryCharge = 50;
    let appliedCoupon = null;

    const code =
      typeof couponCode === "string"
        ? couponCode.trim().toUpperCase()
        : "";

    if (code === "CRAVE50") {
      // Check first order eligibility
      const previousOrder = await Order.exists({
        user: req.user,
      });

      if (previousOrder) {
        return res.status(400).json({
          success: false,
          message: "CRAVE50 is valid only on your first order.",
        });
      }

      discountAmount = subtotal * 0.5;
      appliedCoupon = "CRAVE50";
    } else if (code === "FREEDEL") {
      if (subtotal <= 299) {
        return res.status(400).json({
          success: false,
          message: "FREEDEL is valid on orders above ₹299.",
        });
      }

      deliveryCharge = 0;
      appliedCoupon = "FREEDEL";
    } else if (code !== "") {
      return res.status(400).json({
        success: false,
        message: "Invalid coupon code.",
      });
    }

    // Final amount
    const totalAmount =
      subtotal - discountAmount + deliveryCharge;

    // Save order
    const order = await Order.create({
      user: req.user,
      items: orderItems,
      deliveryAddress,
      subtotal,
      discountAmount,
      deliveryCharge,
      couponCode: appliedCoupon,
      totalAmount,

      paymentMethod,

      paymentType:
        paymentMethod === "Online" ? onlineMethod : null,

      paymentBank:
        paymentMethod === "Online" && onlineMethod === "NETBANKING"
          ? selectedBank
          : null,

      paymentStatus:
        paymentMethod === "Online" ? "Demo Paid" : "Pending",

      transactionId:
        paymentMethod === "Online"
          ? `DEMO-${Date.now()}`
          : null,
    });

        // Create customer notification
    try {
      const notification = await Notification.create({
        user: req.user,
        title: "Order placed successfully!",
        message: `Your order #${order._id.toString().slice(-6)} has been placed successfully. Total: ₹${order.totalAmount}`,
        type: "ORDER_PLACED",
        order: order._id,
      });

      const io = req.app.get("io");

      if (io) {
        io.to(`user:${req.user}`).emit("newNotification", notification);
      }
    } catch (notificationError) {
      console.error("Order notification error:", notificationError.message);
    }

    res.status(201).json({
      success: true,
      message: "Order placed successfully!",
      order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Logged-in User Orders
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Admin: Get All Orders
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Customer: Cancel Own Order
const cancelMyOrder = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Only Placed and Preparing orders can be cancelled
    if (!["Placed", "Preparing"].includes(order.orderStatus)) {
      return res.status(400).json({
        success: false,
        message: `Order cannot be cancelled because it is ${order.orderStatus}.`,
      });
    }

    order.orderStatus = "Cancelled";
    await order.save();

    // Notify customer
    try {
      const notification = await Notification.create({
        user: req.user,
        title: "Order cancelled",
        message: `Your order #${order._id.toString().slice(-6)} has been cancelled successfully.`,
        type: "ORDER_STATUS",
        order: order._id,
      });

      const io = req.app.get("io");

      if (io) {
        io.to(`user:${req.user}`).emit(
          "newNotification",
          notification
        );

        io.to(`user:${req.user}`).emit("orderStatusUpdated", {
          orderId: order._id.toString(),
          orderStatus: "Cancelled",
        });
      }
    } catch (notificationError) {
      console.error(
        "Cancellation notification error:",
        notificationError.message
      );
    }

    res.status(200).json({
      success: true,
      message: "Order cancelled successfully!",
      order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Admin: Update Order Status
const updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;

    const allowedStatuses = [
      "Placed",
      "Preparing",
      "Out for Delivery",
      "Delivered",
      "Cancelled",
    ];

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status",
      });
    }

        const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const previousStatus = order.orderStatus;

    order.orderStatus = orderStatus;
    await order.save();

        // Send real-time updates and save notification
    const io = req.app.get("io");

    if (previousStatus !== orderStatus) {
      try {
        const notification = await Notification.create({
          user: order.user,
          title: "Order status updated!",
          message: `Your order #${order._id.toString().slice(-6)} is now ${orderStatus}.`,
          type: "ORDER_STATUS",
          order: order._id,
        });

        if (io) {
          io.to(`user:${order.user}`).emit("newNotification", notification);
        }
      } catch (notificationError) {
        console.error("Status notification error:", notificationError.message);
      }
    }

    // Keep existing order tracking update
    if (io) {
      io.to(`user:${order.user}`).emit("orderStatusUpdated", {
        orderId: order._id.toString(),
        orderStatus: order.orderStatus,
      });
    }

    

    res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  placeOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
  cancelMyOrder,
};
