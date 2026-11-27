
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  ShoppingBag,
  IndianRupee,
  Clock,
  CheckCircle,
  RefreshCw,
  Plus,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import "./AdminDashboard.css";

const API = "http://localhost:5000/api/orders";
const FOOD_API = "http://localhost:5000/api/foods";
const CUSTOMER_API = "http://localhost:5000/api/auth/customers";
const REVIEW_API = "http://localhost:5000/api/reviews";

const statuses = [
  "Placed",
  "Preparing",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

const emptyFood = {
  name: "",
  category: "",
  description: "",
  price: "",
  rating: "4.5",
  image: "",
};

function AdminDashboard() {
  const { token, logout } = useAuth();

  // Orders
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState("");
  const [selectedStatuses, setSelectedStatuses] = useState({});

  // Foods
  const [foods, setFoods] = useState([]);
  const [foodLoading, setFoodLoading] = useState(true);
  const [foodError, setFoodError] = useState("");
  const [savingFood, setSavingFood] = useState(false);
  const [foodForm, setFoodForm] = useState(emptyFood);
  const [editingFoodId, setEditingFoodId] = useState(null);

  // Customers
  const [customers, setCustomers] = useState([]);
  const [customerLoading, setCustomerLoading] = useState(true);
  const [customerError, setCustomerError] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");

  // Reviews
  const [reviews, setReviews] = useState([]);
  const [reviewLoading, setReviewLoading] = useState(true);
  const [reviewError, setReviewError] = useState("");
  const [deletingReview, setDeletingReview] = useState("");

  // Order Search and Filter
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("All");

  // Fetch all orders
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API}/all`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch orders");
      }

      setOrders(data.orders || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch all foods
  const fetchFoods = async () => {
    try {
      setFoodLoading(true);
      setFoodError("");

      const response = await fetch(FOOD_API);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch food items");
      }

      setFoods(data.foods || []);
    } catch (err) {
      setFoodError(err.message);
    } finally {
      setFoodLoading(false);
    }
  };

  // Fetch all customers
  const fetchCustomers = async () => {
    try {
      setCustomerLoading(true);
      setCustomerError("");

      const response = await fetch(CUSTOMER_API, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch customers");
      }

      setCustomers(data.customers || []);
    } catch (err) {
      setCustomerError(err.message);
    } finally {
      setCustomerLoading(false);
    }
  };

  // Fetch all reviews
  const fetchReviews = async () => {
    try {
      setReviewLoading(true);
      setReviewError("");

      const response = await fetch(`${REVIEW_API}/all`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch reviews");
      }

      setReviews(data.reviews || []);
    } catch (err) {
      setReviewError(err.message);
    } finally {
      setReviewLoading(false);
    }
  };

  // Delete review
  const deleteReview = async (reviewId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this review?"
    );

    if (!confirmed) return;

    try {
      setDeletingReview(reviewId);

      const response = await fetch(`${REVIEW_API}/${reviewId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete review");
      }

      setReviews((prev) =>
        prev.filter((review) => review._id !== reviewId)
      );

      // Refresh food ratings after deleting a review
      fetchFoods();

      alert("Review deleted successfully!");
    } catch (err) {
      alert(err.message);
    } finally {
      setDeletingReview("");
    }
  };

  // Load dashboard data
  useEffect(() => {
    if (token) {
      fetchOrders();
      fetchFoods();
      fetchCustomers();
      fetchReviews();
    }
  }, [token]);

  // Refresh dashboard
  const refreshDashboard = () => {
    fetchOrders();
    fetchFoods();
    fetchCustomers();
    fetchReviews();
  };

  // Order status selection
  const handleStatusChange = (orderId, status) => {
    setSelectedStatuses((prev) => ({
      ...prev,
      [orderId]: status,
    }));
  };

  // Update order status
  const updateStatus = async (orderId, currentStatus) => {
    const newStatus = selectedStatuses[orderId] || currentStatus;

    if (newStatus === currentStatus) return;

    try {
      setUpdating(orderId);

      const response = await fetch(`${API}/${orderId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ orderStatus: newStatus }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Status update failed");
      }

      setOrders((prev) =>
        prev.map((order) =>
          order._id === orderId ? data.order : order
        )
      );

      setSelectedStatuses((prev) => {
        const updated = { ...prev };
        delete updated[orderId];
        return updated;
      });

      alert("Order status updated successfully!");
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdating("");
    }
  };

  // Food form input
  const handleFoodInput = (e) => {
    const { name, value } = e.target;

    setFoodForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Reset food form
  const resetFoodForm = () => {
    setFoodForm({ ...emptyFood });
    setEditingFoodId(null);
  };

  // Add or update food
  const saveFood = async (e) => {
    e.preventDefault();

    try {
      setSavingFood(true);

      const url = editingFoodId
        ? `${FOOD_API}/${editingFoodId}`
        : FOOD_API;

      const response = await fetch(url, {
        method: editingFoodId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...foodForm,
          price: Number(foodForm.price),
          rating: Number(foodForm.rating),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save food");
      }

      alert(
        editingFoodId
          ? "Food updated successfully!"
          : "Food added successfully!"
      );

      resetFoodForm();
      fetchFoods();
    } catch (err) {
      alert(err.message);
    } finally {
      setSavingFood(false);
    }
  };

  // Edit food
  const editFood = (food) => {
    setEditingFoodId(food._id);

    setFoodForm({
      name: food.name || "",
      category: food.category || "",
      description: food.description || "",
      price: String(food.price ?? ""),
      rating: String(food.rating ?? 4.5),
      image: food.image || "",
    });

    document
      .getElementById("food-management")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  // Delete food
  const deleteFood = async (foodId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this food item?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${FOOD_API}/${foodId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete food");
      }

      setFoods((prev) =>
        prev.filter((food) => food._id !== foodId)
      );

      if (editingFoodId === foodId) {
        resetFoodForm();
      }

      alert("Food deleted successfully!");
    } catch (err) {
      alert(err.message);
    }
  };

  // Customer search
  const filteredCustomers = customers.filter((customer) =>
    `${customer.name || ""} ${customer.email || ""}`
      .toLowerCase()
      .includes(customerSearch.trim().toLowerCase())
  );

  // Order search and filter
  const filteredOrders = orders.filter((order) => {
    const search = orderSearch.toLowerCase().trim();

    const matchesSearch =
      order._id?.toLowerCase().includes(search) ||
      order.user?.name?.toLowerCase().includes(search) ||
      order.user?.email?.toLowerCase().includes(search) ||
      order.deliveryAddress?.name?.toLowerCase().includes(search);

    const matchesStatus =
      orderStatusFilter === "All" ||
      order.orderStatus === orderStatusFilter;

    return matchesSearch && matchesStatus;
  });

  // Dashboard statistics
  const totalRevenue = orders.reduce(
    (total, order) => total + (Number(order.totalAmount) || 0),
    0
  );

  const placedOrders = orders.filter(
    (order) => order.orderStatus === "Placed"
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.orderStatus === "Delivered"
  ).length;

  const preparingOrders = orders.filter(
    (order) =>
      order.orderStatus === "Preparing" ||
      order.orderStatus === "Out for Delivery"
  ).length;

  // Review statistics
  const totalReviews = reviews.length;

  const averageRating =
    totalReviews > 0
      ? (
          reviews.reduce(
            (total, review) => total + Number(review.rating || 0),
            0
          ) / totalReviews
        ).toFixed(1)
      : "0.0";

  const ratingCounts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter(
      (review) => Number(review.rating) === star
    ).length,
  }));

  const formatDate = (date) =>
    new Date(date).toLocaleString("en-IN");

  return (
    <div className="admin-dashboard">

      {/* Header */}
      <header className="admin-header">
        <div>
          <h1>CraveKart Admin 🍔</h1>
          <p>Manage your food delivery business</p>
        </div>

        <div className="admin-header-actions">
          <button onClick={refreshDashboard} className="refresh-btn">
            <RefreshCw size={17} /> Refresh
          </button>

          <button
            className="admin-logout"
            onClick={() => {
              logout();
              window.location.href = "/login";
            }}
          >
            Logout
          </button>
        </div>
      </header>

      {/* Dashboard Statistics */}
      <section className="admin-stats">
        <div className="stat-card">
          <ShoppingBag />
          <div>
            <p>Total Orders</p>
            <h2>{orders.length}</h2>
          </div>
        </div>

        <div className="stat-card">
          <IndianRupee />
          <div>
            <p>Total Revenue</p>
            <h2>₹{totalRevenue.toLocaleString("en-IN")}</h2>
          </div>
        </div>

        <div className="stat-card">
          <Clock />
          <div>
            <p>New Orders</p>
            <h2>{placedOrders}</h2>
          </div>
        </div>

        <div className="stat-card">
          <CheckCircle />
          <div>
            <p>Delivered</p>
            <h2>{deliveredOrders}</h2>
          </div>
        </div>
      </section>

      {/* Food Management */}
      <section className="food-management" id="food-management">
        <div className="food-heading">
          <div>
            <h2>Food Management 🍕</h2>
            <p>Add, edit and manage your food items</p>
          </div>

          <span>{foods.length} Food Items</span>
        </div>

        <form className="food-form" onSubmit={saveFood}>
          <h3>
            {editingFoodId ? "Edit Food Item" : "Add New Food"}
          </h3>

          <div className="food-form-grid">
            <div className="food-input-group">
              <label>Food Name</label>
              <input
                name="name"
                value={foodForm.name}
                onChange={handleFoodInput}
                placeholder="e.g. Cheese Burger"
                required
              />
            </div>

            <div className="food-input-group">
              <label>Category</label>
              <input
                name="category"
                value={foodForm.category}
                onChange={handleFoodInput}
                placeholder="e.g. Burger"
                required
              />
            </div>

            <div className="food-input-group">
              <label>Price (₹)</label>
              <input
                type="number"
                name="price"
                value={foodForm.price}
                onChange={handleFoodInput}
                placeholder="e.g. 149"
                min="0"
                required
              />
            </div>

            <div className="food-input-group">
              <label>Rating</label>
              <input
                type="number"
                name="rating"
                value={foodForm.rating}
                onChange={handleFoodInput}
                min="0"
                max="5"
                step="0.1"
                required
              />
            </div>

            <div className="food-input-group food-full-width">
              <label>Image URL</label>
              <input
                type="url"
                name="image"
                value={foodForm.image}
                onChange={handleFoodInput}
                placeholder="Paste food image URL"
                required
              />
            </div>

            <div className="food-input-group food-full-width">
              <label>Description</label>
              <textarea
                name="description"
                value={foodForm.description}
                onChange={handleFoodInput}
                placeholder="Write food description..."
                rows="3"
                required
              />
            </div>
          </div>

          <div className="food-form-actions">
            <button type="submit" disabled={savingFood}>
              <Plus size={17} />
              {savingFood
                ? "Saving..."
                : editingFoodId
                  ? "Update Food"
                  : "Add Food"}
            </button>

            {editingFoodId && (
              <button
                type="button"
                className="cancel-edit-btn"
                onClick={resetFoodForm}
              >
                <X size={17} /> Cancel Edit
              </button>
            )}
          </div>
        </form>

        <div className="food-list-heading">
          <h3>Existing Food Items</h3>
        </div>

        {foodLoading ? (
          <p className="admin-message">Loading food items...</p>
        ) : foodError ? (
          <p className="admin-error">{foodError}</p>
        ) : foods.length === 0 ? (
          <p className="admin-message">No food items found.</p>
        ) : (
          <div className="admin-food-grid">
            {foods.map((food) => (
              <div className="admin-food-card" key={food._id}>
                <img
                  src={food.image}
                  alt={food.name}
                  onError={(e) => {
                    e.currentTarget.style.visibility = "hidden";
                  }}
                />

                <div className="admin-food-details">
                  <div className="admin-food-title">
                    <h4>{food.name}</h4>

                    <span>
                      ⭐ {Number(food.rating || 0).toFixed(1)}
                      {" "}({food.numReviews || 0} reviews)
                    </span>
                  </div>

                  <p className="food-category">{food.category}</p>

                  <p className="food-description">
                    {food.description}
                  </p>

                  <div className="admin-food-actions">
                    <strong>₹{food.price}</strong>

                    <div>
                      <button
                        className="edit-food-btn"
                        onClick={() => editFood(food)}
                        type="button"
                      >
                        <Pencil size={15} /> Edit
                      </button>

                      <button
                        className="delete-food-btn"
                        onClick={() => deleteFood(food._id)}
                        type="button"
                      >
                        <Trash2 size={15} /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Customer Management */}
      <section className="customer-management">
        <div className="customer-heading">
          <div>
            <h2>Customer Management 👥</h2>
            <p>View and search registered customers</p>
          </div>

          <span>{customers.length} Customers</span>
        </div>

        <div className="customer-search">
          <input
            type="text"
            placeholder="Search customer by name or email..."
            value={customerSearch}
            onChange={(e) => setCustomerSearch(e.target.value)}
          />
        </div>

        {customerLoading ? (
          <p className="admin-message">Loading customers...</p>
        ) : customerError ? (
          <p className="admin-error">{customerError}</p>
        ) : customers.length === 0 ? (
          <p className="admin-message">No customers registered yet.</p>
        ) : (
          <div className="customer-table-wrapper">
            <table className="customer-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Customer Name</th>
                  <th>Email Address</th>
                  <th>Registration Date</th>
                </tr>
              </thead>

              <tbody>
                {filteredCustomers.length === 0 ? (
                  <tr>
                    <td colSpan="4" style={{ textAlign: "center" }}>
                      No matching customers found.
                    </td>
                  </tr>
                ) : (
                  filteredCustomers.map((customer, index) => (
                    <tr key={customer._id}>
                      <td>{index + 1}</td>
                      <td>{customer.name}</td>
                      <td>{customer.email}</td>
                      <td>
                        {customer.createdAt
                          ? new Date(customer.createdAt).toLocaleDateString("en-IN")
                          : "Unavailable"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Reviews & Ratings Management */}
      <section className="review-management">
        <div className="review-heading">
          <div>
            <h2>Reviews & Ratings ⭐</h2>
            <p>View and manage customer feedback</p>
          </div>

          <span>{totalReviews} Reviews</span>
        </div>

        {reviewLoading ? (
          <p className="admin-message">Loading reviews...</p>
        ) : reviewError ? (
          <p className="admin-error">{reviewError}</p>
        ) : (
          <>
            {/* Review Statistics */}
            <div className="review-stats">
              <div className="review-stat-card">
                <span>Total Reviews</span>
                <h2>{totalReviews}</h2>
              </div>

              <div className="review-stat-card">
                <span>Average Rating</span>
                <h2>{averageRating} ⭐</h2>
              </div>
            </div>

            {/* Rating Breakdown */}
            <div className="rating-breakdown">
              <h3>Rating Breakdown</h3>

              {ratingCounts.map((item) => (
                <div className="rating-row" key={item.star}>
                  <span>{item.star} ⭐</span>

                  <div className="rating-bar">
                    <div
                      className="rating-bar-fill"
                      style={{
                        width: `${
                          totalReviews > 0
                            ? (item.count / totalReviews) * 100
                            : 0
                        }%`,
                      }}
                    />
                  </div>

                  <span className="rating-count">
                    {item.count}
                  </span>
                </div>
              ))}
            </div>

            {/* Individual Reviews */}
            {reviews.length === 0 ? (
              <p className="admin-message">
                No reviews submitted yet.
              </p>
            ) : (
              <div className="admin-reviews-list">
                {reviews.map((review) => {
                  const rating = Math.max(
                    0,
                    Math.min(5, Number(review.rating) || 0)
                  );

                  return (
                    <div className="admin-review-card" key={review._id}>
                      <div className="admin-review-top">
                        <div>
                          <h3>
                            {review.food?.name || "Food item unavailable"}
                          </h3>

                          <p className="admin-review-customer">
                            Customer: {review.user?.name || "Unknown"}
                          </p>

                          <p className="admin-review-email">
                            {review.user?.email || "Email unavailable"}
                          </p>
                        </div>

                        <button
                          type="button"
                          className="delete-review-btn"
                          onClick={() => deleteReview(review._id)}
                          disabled={deletingReview === review._id}
                        >
                          <Trash2 size={15} />
                          {deletingReview === review._id
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      </div>

                      <div className="admin-review-rating">
                        <span>
                          {"★".repeat(Math.round(rating))}
                          {"☆".repeat(5 - Math.round(rating))}
                        </span>

                        <strong>{review.rating}/5</strong>
                      </div>

                      <p className="admin-review-comment">
                        "{review.comment}"
                      </p>

                      <div className="admin-review-date">
                        Reviewed on:{" "}
                        {review.createdAt
                          ? new Date(review.createdAt).toLocaleString("en-IN")
                          : "Date unavailable"}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </section>

      {/* Orders Management */}
      <div className="order-filters">
        <input
          type="text"
          placeholder="Search by Order ID, customer name or email..."
          value={orderSearch}
          onChange={(e) => setOrderSearch(e.target.value)}
        />

        <select
          value={orderStatusFilter}
          onChange={(e) => setOrderStatusFilter(e.target.value)}
        >
          <option value="All">All Orders</option>
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => {
            setOrderSearch("");
            setOrderStatusFilter("All");
          }}
        >
          Clear Filters
        </button>
      </div>

      <p className="admin-message">
        Showing {filteredOrders.length} of {orders.length} orders
      </p>

      <section className="admin-orders">
        <div className="orders-heading">
          <div>
            <h2>All Orders</h2>
            <p>Manage customer orders and delivery status</p>
          </div>

          <span>{preparingOrders} In Progress</span>
        </div>

        {loading ? (
          <p className="admin-message">Loading orders...</p>
        ) : error ? (
          <p className="admin-error">{error}</p>
        ) : filteredOrders.length === 0 ? (
          <p className="admin-message">No matching orders found.</p>
        ) : (
          <div className="orders-list">
            {filteredOrders.map((order) => (
              <div className="admin-order-card" key={order._id}>
                <div className="order-top">
                  <div>
                    <h3>
                      Order #{order._id.slice(-6).toUpperCase()}
                    </h3>
                    <small>{formatDate(order.createdAt)}</small>
                  </div>

                  <span
                    className={`order-status ${order.orderStatus
                      ?.toLowerCase()
                      .replaceAll(" ", "-")}`}
                  >
                    {order.orderStatus}
                  </span>
                </div>

                <div className="order-customer">
                  <h4>Customer Details</h4>

                  <p>
                    <strong>Name:</strong>{" "}
                    {order.deliveryAddress?.name}
                  </p>

                  <p>
                    <strong>Phone:</strong>{" "}
                    {order.deliveryAddress?.phone}
                  </p>

                  <p>
                    <strong>Address:</strong>{" "}
                    {order.deliveryAddress?.street},{" "}
                    {order.deliveryAddress?.city} -{" "}
                    {order.deliveryAddress?.pincode}
                  </p>

                  <p>
                    <strong>Account:</strong>{" "}
                    {order.user?.email || "Unavailable"}
                  </p>
                </div>

                <div className="order-items">
                  <h4>Ordered Items</h4>

                  {order.items?.map((item, index) => (
                    <div
                      className="admin-food-item"
                      key={item.food || index}
                    >
                      <span>
                        {item.name} × {item.quantity}
                      </span>

                      <strong>
                        ₹{item.price * item.quantity}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="order-bottom">
                  <div>
                    <p>Payment: {order.paymentMethod}</p>
                    <h3>Total: ₹{order.totalAmount}</h3>
                  </div>

                  <div className="status-controls">
                    <select
                      value={
                        selectedStatuses[order._id] ||
                        order.orderStatus
                      }
                      onChange={(e) =>
                        handleStatusChange(order._id, e.target.value)
                      }
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>

                    <button
                      onClick={() =>
                        updateStatus(order._id, order.orderStatus)
                      }
                      disabled={
                        updating === order._id ||
                        (selectedStatuses[order._id] ||
                          order.orderStatus) === order.orderStatus
                      }
                    >
                      {updating === order._id
                        ? "Updating..."
                        : "Update Status"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminDashboard;
