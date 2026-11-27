
const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    items: [
      {
        food: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Food",
          required: true,
        },
        name: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true, min: 1 },
        image: { type: String, required: true },
      },
    ],

    deliveryAddress: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
      street: { type: String, required: true },
      city: { type: String, required: true },
      pincode: { type: String, required: true },
    },

    subtotal: {
      type: Number,
      required: true,
    },

    discountAmount: {
      type: Number,
      default: 0,
    },

    deliveryCharge: {
      type: Number,
      default: 50,
    },

    couponCode: {
      type: String,
      enum: ["CRAVE50", "FREEDEL", null],
      default: null,
    },

    totalAmount: {
      type: Number,
      required: true,
    },

    paymentMethod: {
  type: String,
  enum: ["COD", "Online"],
  default: "COD",
},

paymentStatus: {
  type: String,
  enum: ["Pending", "Paid", "Demo Paid", "Failed"],
  default: "Pending",
},

paymentType: {
  type: String,
  enum: ["UPI", "CARD", "NETBANKING", null],
  default: null,
},

paymentBank: {
  type: String,
  default: null,
},

transactionId: {
  type: String,
  default: null,
},


estimatedDeliveryTime: {
  type: Date,
  default: () => new Date(Date.now() + 45 * 60 * 1000),
},


    orderStatus: {
      type: String,
      enum: [
        "Placed",
        "Preparing",
        "Out for Delivery",
        "Delivered",
        "Cancelled",
      ],
      default: "Placed",
    },
  },
  {
    timestamps: true,
  }
);

const Order = mongoose.model("Order", orderSchema);

module.exports = Order;
