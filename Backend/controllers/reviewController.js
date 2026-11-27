
const Review = require("../models/Review");
const Food = require("../models/Food");
const Order = require("../models/Order");

// Helper: Update food average rating
const updateFoodRating = async (foodId) => {
  const result = await Review.aggregate([
    {
      $match: {
        food: foodId,
      },
    },
    {
      $group: {
        _id: "$food",
        averageRating: { $avg: "$rating" },
        totalReviews: { $sum: 1 },
      },
    },
  ]);

  if (result.length > 0) {
    await Food.findByIdAndUpdate(foodId, {
      rating: Number(result[0].averageRating.toFixed(1)),
      numReviews: result[0].totalReviews,
    });
  } else {
    await Food.findByIdAndUpdate(foodId, {
      rating: 0,
      numReviews: 0,
    });
  }
};

// Customer: Add Review
const addReview = async (req, res) => {
  try {
    const { foodId, orderId, rating, comment } = req.body;

    if (!foodId || !orderId || !rating || !comment?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide rating and comment.",
      });
    }

    const numericRating = Number(rating);

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5.",
      });
    }

    if (comment.trim().length > 500) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot exceed 500 characters.",
      });
    }

    const food = await Food.findById(foodId);

    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food item not found.",
      });
    }

    const order = await Order.findOne({
      _id: orderId,
      user: req.user,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (order.orderStatus !== "Delivered") {
      return res.status(400).json({
        success: false,
        message: "You can review only delivered orders.",
      });
    }

    const purchasedItem = order.items.some(
      (item) => item.food.toString() === foodId
    );

    if (!purchasedItem) {
      return res.status(403).json({
        success: false,
        message: "This food was not included in your order.",
      });
    }

    const review = await Review.create({
      user: req.user,
      food: foodId,
      order: orderId,
      rating: numericRating,
      comment: comment.trim(),
    });

    await updateFoodRating(food._id);

    const populatedReview = await Review.findById(review._id)
      .populate("user", "name")
      .populate("food", "name image");

    res.status(201).json({
      success: true,
      message: "Review submitted successfully!",
      review: populatedReview,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "You have already reviewed this food.",
      });
    }

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Customer: Get Own Reviews
const getMyReviews = async (req, res) => {
  try {
    const reviews = await Review.find({
      user: req.user,
    })
      .populate("food", "name image")
      .populate("order", "orderStatus")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      reviews,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Public: Get Reviews for a Food Item
const getFoodReviews = async (req, res) => {
  try {
    const reviews = await Review.find({
      food: req.params.foodId,
    })
      .populate("user", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      reviews,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Admin: Get All Reviews
const getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate("user", "name email")
      .populate("food", "name image")
      .populate("order", "orderStatus totalAmount")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      reviews,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Admin: Delete Review
const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found.",
      });
    }

    const foodId = review.food;

    await Review.findByIdAndDelete(review._id);
    await updateFoodRating(foodId);

    res.status(200).json({
      success: true,
      message: "Review deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  addReview,
  getMyReviews,
  getFoodReviews,
  getAllReviews,
  deleteReview,
};
