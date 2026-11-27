
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { io } from "socket.io-client";
import { jsPDF } from "jspdf";
import { useAuth } from "../context/AuthContext";
import {
  CheckCircle,
  Clock,
  ChefHat,
  Bike,
  PackageCheck,
  XCircle,
  Download,
  Star,
} from "lucide-react";
import "./Orders.css";

const API = "http://localhost:5000";

const trackingSteps = [
  { status: "Placed", label: "Order Placed", icon: CheckCircle },
  { status: "Preparing", label: "Preparing", icon: ChefHat },
  { status: "Out for Delivery", label: "Out for Delivery", icon: Bike },
  { status: "Delivered", label: "Delivered", icon: PackageCheck },
];

function OrderTracking({ status }) {
  if (status === "Cancelled") {
    return (
      <div className="tracking-cancelled">
        <XCircle size={23} />
        <div>
          <h4>Order Cancelled</h4>
          <p>This order has been cancelled.</p>
        </div>
      </div>
    );
  }

  const currentIndex = trackingSteps.findIndex(
    (step) => step.status === status
  );

  return (
    <div className="order-tracking">
      <h4>Order Tracking</h4>
      <div className="tracking-timeline">
        {trackingSteps.map((step, index) => {
          const Icon = step.icon;
          const completed = currentIndex >= index;
          const active = currentIndex === index;

          return (
            <div
              className={`tracking-step ${completed ? "completed" : ""} ${
                active ? "active" : ""
              }`}
              key={step.status}
            >
              <div className="tracking-icon">
                <Icon size={20} />
              </div>

              {index !== trackingSteps.length - 1 && (
                <div className="tracking-line">
                  <span className={currentIndex > index ? "filled" : ""} />
                </div>
              )}

              <p>{step.label}</p>
            </div>
          );
        })}
      </div>

      <p className="tracking-current">
        <Clock size={15} />
        Current Status: <strong>{status || "Status unavailable"}</strong>
      </p>
    </div>
  );
}

// Review form for one food item
function ReviewForm({ food, orderId, onSubmit, submitting }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!comment.trim()) {
      alert("Please write your review.");
      return;
    }

    onSubmit({
      foodId: food.food,
      orderId,
      rating,
      comment: comment.trim(),
    });
  };

  return (
    <form className="review-form" onSubmit={handleSubmit}>
      <h4>Rate {food.name}</h4>
      <p>How was your experience?</p>

      <div className="review-stars">
        {[1, 2, 3, 4, 5].map((number) => (
          <button
            type="button"
            key={number}
            className={number <= rating ? "selected" : ""}
            onClick={() => setRating(number)}
            aria-label={`Rate ${number} stars`}
          >
            <Star
              size={27}
              fill={number <= rating ? "currentColor" : "none"}
            />
          </button>
        ))}
      </div>

      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Write your experience about this food..."
        maxLength={500}
        rows={3}
        required
      />

      <small>{comment.length}/500 characters</small>

      <button
        type="submit"
        className="submit-review-btn"
        disabled={submitting}
      >
        {submitting ? "Submitting..." : "Submit Review"}
      </button>
    </form>
  );
}

// Generate PDF Invoice
function downloadInvoice(order) {
  const doc = new jsPDF();
  const orange = [255, 107, 53];
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(...orange);
  doc.rect(0, 0, pageWidth, 38, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(25);
  doc.setFont("helvetica", "bold");
  doc.text("CraveKart", 15, 19);

  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text("Delicious Food, Delivered Fast.", 15, 28);
  doc.text("ORDER INVOICE", pageWidth - 15, 19, {
    align: "right",
  });

  doc.setTextColor(40, 40, 40);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("Invoice Details", 15, 51);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`Order ID: ${order._id}`, 15, 60);
  doc.text(
    `Order Date: ${new Date(order.createdAt).toLocaleString("en-IN")}`,
    15,
    67
  );
  doc.text(`Order Status: ${order.orderStatus || "N/A"}`, 15, 74);

  doc.setFont("helvetica", "bold");
  doc.text("Bill To / Delivery Address", 15, 88);

  doc.setFont("helvetica", "normal");
  const address = order.deliveryAddress || {};

  doc.text(`Name: ${address.name || "N/A"}`, 15, 97);
  doc.text(`Phone: ${address.phone || "N/A"}`, 15, 104);

  const fullAddress = [
    address.street,
    address.city,
    address.pincode,
  ].filter(Boolean).join(", ");

  const addressLines = doc.splitTextToSize(
    `Address: ${fullAddress || "N/A"}`,
    pageWidth - 30
  );

  doc.text(addressLines, 15, 111);

  let y = 128 + (addressLines.length - 1) * 5;

  doc.setFillColor(...orange);
  doc.rect(15, y, pageWidth - 30, 10, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.text("Item", 18, y + 7);
  doc.text("Qty", 115, y + 7);
  doc.text("Price", 140, y + 7);
  doc.text("Total", 175, y + 7, { align: "right" });

  y += 17;
  doc.setTextColor(40, 40, 40);
  doc.setFont("helvetica", "normal");

  (order.items || []).forEach((item) => {
    const nameLines = doc.splitTextToSize(item.name || "Food Item", 85);
    const rowHeight = Math.max(9, nameLines.length * 5);

    if (y + rowHeight > 270) {
      doc.addPage();
      y = 20;
    }

    doc.text(nameLines, 18, y);
    doc.text(String(item.quantity), 115, y);
    doc.text(`Rs. ${Number(item.price).toFixed(2)}`, 140, y);
    doc.text(
      `Rs. ${(Number(item.price) * Number(item.quantity)).toFixed(2)}`,
      175,
      y,
      { align: "right" }
    );

    y += rowHeight + 3;
  });

  y += 8;

  if (y > 245) {
    doc.addPage();
    y = 25;
  }

  doc.setDrawColor(220, 220, 220);
  doc.line(110, y, 195, y);
  y += 9;

  const addPrice = (label, value, bold = false) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.text(label, 115, y);
    doc.text(`Rs. ${Number(value || 0).toFixed(2)}`, 195, y, {
      align: "right",
    });
    y += 8;
  };

  addPrice("Subtotal", order.subtotal);
  addPrice("Discount", order.discountAmount);
  addPrice("Delivery Charge", order.deliveryCharge);
  addPrice("Grand Total", order.totalAmount, true);

  y += 5;

  if (y > 270) {
    doc.addPage();
    y = 25;
  }

  doc.setFont("helvetica", "bold");
  doc.text("Payment Details", 15, y);
  y += 8;

  doc.setFont("helvetica", "normal");
  doc.text(`Method: ${order.paymentMethod || "N/A"}`, 15, y);
  y += 7;
  doc.text(`Payment Status: ${order.paymentStatus || "N/A"}`, 15, y);
  y += 7;

  if (order.paymentType) {
    doc.text(`Payment Type: ${order.paymentType}`, 15, y);
    y += 7;
  }

  if (order.paymentBank) {
    doc.text(`Bank: ${order.paymentBank}`, 15, y);
    y += 7;
  }

  if (order.transactionId) {
    const transactionLines = doc.splitTextToSize(
      `Transaction ID: ${order.transactionId}`,
      pageWidth - 30
    );
    doc.text(transactionLines, 15, y);
  }

  const pageHeight = doc.internal.pageSize.getHeight();

  doc.setTextColor(...orange);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(
    "Thank you for ordering with CraveKart!",
    pageWidth / 2,
    pageHeight - 15,
    { align: "center" }
  );

  doc.save(`CraveKart_Invoice_${order._id.slice(-8)}.pdf`);
}

function Orders() {
  const { token } = useAuth();

  const [orders, setOrders] = useState([]);
  const [myReviews, setMyReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingOrderId, setCancellingOrderId] = useState(null);
  const [submittingFoodId, setSubmittingFoodId] = useState(null);
  const [currentTime, setCurrentTime] = useState(Date.now());

  // Order History Summary
const totalOrders = orders.length;

const deliveredOrders = orders.filter(
  (order) => order.orderStatus === "Delivered"
).length;

const cancelledOrders = orders.filter(
  (order) => order.orderStatus === "Cancelled"
).length;

const totalSpent = orders
  .filter((order) => order.orderStatus === "Delivered")
  .reduce(
    (total, order) => total + Number(order.totalAmount || 0),
    0
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const getDeliveryETA = (deliveryTime) => {
    if (!deliveryTime) return "ETA unavailable";

    const difference = new Date(deliveryTime).getTime() - currentTime;

    if (Number.isNaN(difference)) return "ETA unavailable";
    if (difference <= 0) return "Expected delivery time has passed";

    const hours = Math.floor(difference / 3600000);
    const minutes = Math.floor((difference % 3600000) / 60000);
    const seconds = Math.floor((difference % 60000) / 1000);

    if (hours > 0) {
      return `${hours} hr ${minutes} min ${seconds} sec remaining`;
    }

    return `${minutes} min ${seconds} sec remaining`;
  };

  // Fetch orders and customer's existing reviews
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        if (!token) {
          throw new Error("Please login to view your orders.");
        }

        const [ordersResponse, reviewsResponse] = await Promise.all([
          fetch(`${API}/api/orders/my-orders`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API}/api/reviews/my-reviews`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const ordersData = await ordersResponse.json();
        const reviewsData = await reviewsResponse.json();

        if (!ordersResponse.ok || !ordersData.success) {
          throw new Error(ordersData.message || "Unable to fetch orders");
        }

        if (!reviewsResponse.ok || !reviewsData.success) {
          throw new Error(reviewsData.message || "Unable to fetch reviews");
        }

        setOrders(ordersData.orders || []);
        setMyReviews(reviewsData.reviews || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  // Real-time order updates
  useEffect(() => {
    if (!token) return;

    const socket = io(API, {
      auth: { token },
    });

    socket.on("orderStatusUpdated", (updatedData) => {
      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === updatedData.orderId
            ? { ...order, orderStatus: updatedData.orderStatus }
            : order
        )
      );
    });

    return () => socket.disconnect();
  }, [token]);

  // Submit customer review
  const handleSubmitReview = async (reviewData) => {
    try {
      setSubmittingFoodId(reviewData.foodId);

      const response = await fetch(`${API}/api/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(reviewData),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to submit review");
      }

      setMyReviews((previous) => [...previous, data.review]);

      alert("Thank you! Your review has been submitted successfully.");
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmittingFoodId(null);
    }
  };

  // Cancel order
  const handleCancelOrder = async (orderId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmed) return;

    try {
      setCancellingOrderId(orderId);

      const response = await fetch(
        `${API}/api/orders/${orderId}/cancel`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to cancel order");
      }

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId
            ? { ...order, orderStatus: "Cancelled" }
            : order
        )
      );

      alert("Your order has been cancelled successfully!");
    } catch (err) {
      alert(err.message);
    } finally {
      setCancellingOrderId(null);
    }
  };

  // Check whether a food item has already been reviewed
  const hasReviewed = (foodId) =>
    myReviews.some((review) => {
      const reviewedFoodId =
        typeof review.food === "object" ? review.food?._id : review.food;

      return reviewedFoodId === foodId;
    });

  if (loading) {
    return (
      <div className="orders-container">
        <h2>Loading orders...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="orders-container">
        <h2>Something went wrong</h2>
        <p>{error}</p>
        <Link to="/login">Login Again</Link>
        {" | "}
        <Link to="/">Back to Home</Link>
      </div>
    );
  }

  return (
    <div className="orders-container">
      <div className="orders-header">
        <h1>My Orders 📦</h1>
        <Link to="/">Continue Shopping</Link>
      </div>

      {/* ORDER HISTORY SUMMARY */}
<div className="order-history-summary">
  <div className="history-stat-card">
    <div className="history-stat-icon">📦</div>
    <div>
      <p>Total Orders</p>
      <h2>{totalOrders}</h2>
    </div>
  </div>

  <div className="history-stat-card">
    <div className="history-stat-icon">✅</div>
    <div>
      <p>Delivered Orders</p>
      <h2>{deliveredOrders}</h2>
    </div>
  </div>

  <div className="history-stat-card">
    <div className="history-stat-icon">❌</div>
    <div>
      <p>Cancelled Orders</p>
      <h2>{cancelledOrders}</h2>
    </div>
  </div>

  <div className="history-stat-card">
    <div className="history-stat-icon">💰</div>
    <div>
      <p>Total Spending</p>
      <h2>₹{totalSpent.toFixed(2)}</h2>
    </div>
    <small>Delivered orders only</small>
  </div>
</div>

      {orders.length === 0 ? (
        <div className="no-orders">
          <h2>No Orders Yet!</h2>
          <p>Your delicious food is waiting for you.</p>
          <Link to="/">Explore Food</Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div className="order-card" key={order._id}>
              <div className="order-top">
                <div>
                  <h3>Order #{order._id.slice(-8)}</h3>
                  <p>
                    {new Date(order.createdAt).toLocaleString("en-IN")}
                  </p>
                </div>

                <span
                  className={`order-status ${order.orderStatus
                    ?.toLowerCase()
                    .replaceAll(" ", "-")}`}
                >
                  {order.orderStatus}
                </span>
              </div>

              <OrderTracking status={order.orderStatus} />

              {!["Delivered", "Cancelled"].includes(order.orderStatus) && (
                <div className="delivery-eta">
                  <Clock size={25} />
                  <div>
                    <h4>Estimated Delivery</h4>
                    <p>{getDeliveryETA(order.estimatedDeliveryTime)}</p>
                    {order.estimatedDeliveryTime && (
                      <small>
                        Expected at:{" "}
                        {new Date(order.estimatedDeliveryTime).toLocaleTimeString(
                          "en-IN",
                          { hour: "2-digit", minute: "2-digit" }
                        )}
                      </small>
                    )}
                  </div>
                </div>
              )}

              {["Placed", "Preparing"].includes(order.orderStatus) && (
                <button
                  type="button"
                  className="cancel-order-btn"
                  onClick={() => handleCancelOrder(order._id)}
                  disabled={cancellingOrderId === order._id}
                >
                  <XCircle size={18} />
                  {cancellingOrderId === order._id
                    ? "Cancelling..."
                    : "Cancel Order"}
                </button>
              )}

              <div className="order-items">
                {order.items?.map((item, index) => {
                  const foodId =
                    typeof item.food === "object"
                      ? item.food?._id
                      : item.food;

                  const alreadyReviewed = foodId && hasReviewed(foodId);

                  return (
                    <div key={item._id || index}>
                      <div className="order-item">
                        <img src={item.image} alt={item.name} />
                        <div>
                          <h4>{item.name}</h4>
                          <p>
                            ₹{item.price} × {item.quantity}
                          </p>
                        </div>
                      </div>

                      {order.orderStatus === "Delivered" && foodId && (
                        alreadyReviewed ? (
                          <div className="review-submitted">
                            <CheckCircle size={18} />
                            You have already reviewed {item.name}
                          </div>
                        ) : (
                          <ReviewForm
                            food={{ food: foodId, name: item.name }}
                            orderId={order._id}
                            onSubmit={handleSubmitReview}
                            submitting={submittingFoodId === foodId}
                          />
                        )
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="order-bottom">
                <p>Payment: {order.paymentMethod}</p>
                <h3>Total: ₹{order.totalAmount}</h3>
              </div>

              <div className="order-address">
                <strong>Delivery Address</strong>
                <p>
                  {order.deliveryAddress?.name},{" "}
                  {order.deliveryAddress?.phone}
                </p>
                <p>
                  {order.deliveryAddress?.street},{" "}
                  {order.deliveryAddress?.city} -{" "}
                  {order.deliveryAddress?.pincode}
                </p>
              </div>

              <button
                type="button"
                className="download-invoice-btn"
                onClick={() => downloadInvoice(order)}
              >
                <Download size={18} />
                Download Invoice PDF
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Orders;
