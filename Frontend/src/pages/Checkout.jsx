
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Tag, CheckCircle, XCircle } from "lucide-react";
import { useCart } from "../context/CartContext";
import { API } from "../api";

function Checkout() {
  const { cartItems, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();

  const [address, setAddress] = useState(() => {
  let savedAddress = {};

  try {
    savedAddress = JSON.parse(
      localStorage.getItem("cravekart-address")
    ) || {};
  } catch {
    savedAddress = {};
  }

  return {
    name: "",
    phone: "",
    street: savedAddress.street || "",
    city: savedAddress.city || "",
    pincode: savedAddress.pincode || "",
  };
});

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [couponMessage, setCouponMessage] = useState("");
  const [couponError, setCouponError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [onlineMethod, setOnlineMethod] = useState("UPI");
  const [selectedBank, setSelectedBank] = useState("");

  const subtotal = Number(cartTotal) || 0;
  const normalDelivery = 50;

  const discountAmount =
    appliedCoupon === "CRAVE50" ? subtotal * 0.5 : 0;

  const deliveryCharge =
    appliedCoupon === "FREEDEL" ? 0 : normalDelivery;

  const finalTotal = Math.max(
    0,
    subtotal - discountAmount + deliveryCharge
  );

  const handleChange = (e) => {
    setAddress({
      ...address,
      [e.target.name]: e.target.value,
    });
  };

  // Apply Coupon
  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();

    setCouponError(false);
    setCouponMessage("");

    if (!code) {
      setCouponError(true);
      setCouponMessage("Please enter a coupon code.");
      return;
    }

    if (code === "CRAVE50") {
      setAppliedCoupon(code);
      setCouponMessage("50% discount applied successfully! 🎉");
      return;
    }

    if (code === "FREEDEL") {
      if (subtotal <= 299) {
        setAppliedCoupon("");
        setCouponError(true);
        setCouponMessage("FREEDEL is valid on orders above ₹299.");
        return;
      }

      setAppliedCoupon(code);
      setCouponMessage("Free delivery applied successfully! 🚚");
      return;
    }

    setAppliedCoupon("");
    setCouponError(true);
    setCouponMessage("Invalid coupon code.");
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon("");
    setCouponInput("");
    setCouponMessage("");
    setCouponError(false);
  };

  // Place Order
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (cartItems.length === 0) {
      alert("Your cart is empty!");
      navigate("/cart");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login first!");
      navigate("/login");
      return;
    }

    // Demo payment confirmation
    let demoPaymentSuccess = false;

    if (paymentMethod === "Online") {
      const confirmPayment = window.confirm(
        `Demo Payment of ₹${finalTotal.toFixed(2)}\n\nSimulate successful payment?`
      );

      if (!confirmPayment) {
        return;
      }

      demoPaymentSuccess = true;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API}/api/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items: cartItems.map((item) => ({
            foodId: item.id,
            quantity: item.quantity,
          })),
          deliveryAddress: address,
          paymentMethod,
          demoPaymentSuccess,
          couponCode: appliedCoupon,
          onlineMethod: paymentMethod === "Online" ? onlineMethod : null,
selectedBank:
  paymentMethod === "Online" && onlineMethod === "NETBANKING"
    ? selectedBank
    : null,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Order placement failed");
      }

      alert(
        paymentMethod === "Online"
          ? "Demo payment successful! Order placed 🎉"
          : "Order placed successfully! 🎉"
      );

      clearCart();
      navigate("/");
    } catch (error) {
      alert(error.message || "Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="auth-container">
        <div className="auth-box">
          <h1>Your Cart is Empty 🛒</h1>
          <Link to="/">Explore Food</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-box checkout-box">
        <h1>Checkout 🍔</h1>
        <p>Enter your delivery details.</p>

        <form onSubmit={handleSubmit}>
          <input
            name="name"
            placeholder="Full Name"
            value={address.name}
            onChange={handleChange}
            required
          />

          <input
            name="phone"
            type="tel"
            placeholder="Phone Number"
            pattern="[0-9]{10}"
            maxLength={10}
            value={address.phone}
            onChange={handleChange}
            required
          />

          <input
            name="street"
            placeholder="House No. / Street Address"
            value={address.street}
            onChange={handleChange}
            required
          />

          <input
            name="city"
            placeholder="City"
            value={address.city}
            onChange={handleChange}
            required
          />

          <input
            name="pincode"
            placeholder="6-digit Pincode"
            pattern="[0-9]{6}"
            maxLength={6}
            value={address.pincode}
            onChange={handleChange}
            required
          />

          {/* Coupon Section */}
          <div className="coupon-section">
            <h3>
              <Tag size={18} /> Apply Coupon
            </h3>

            <div className="coupon-input-row">
              <input
                type="text"
                placeholder="Enter coupon code"
                value={couponInput}
                onChange={(e) => {
                  setCouponInput(e.target.value.toUpperCase());
                  setCouponMessage("");
                  setCouponError(false);
                }}
                disabled={!!appliedCoupon}
              />

              {appliedCoupon ? (
                <button
                  type="button"
                  onClick={handleRemoveCoupon}
                  className="coupon-remove-btn"
                >
                  Remove
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="coupon-apply-btn"
                >
                  Apply
                </button>
              )}
            </div>

            {couponMessage && (
              <p className={couponError ? "coupon-error" : "coupon-success"}>
                {couponError ? (
                  <XCircle size={16} />
                ) : (
                  <CheckCircle size={16} />
                )}
                {couponMessage}
              </p>
            )}

            <div className="available-coupons">
              <p>Available Offers:</p>
              <button
                type="button"
                onClick={() => {
                  setCouponInput("CRAVE50");
                  setCouponMessage("");
                  setCouponError(false);
                }}
              >
                CRAVE50 - Get 50% OFF
              </button>

              <button
                type="button"
                onClick={() => {
                  setCouponInput("FREEDEL");
                  setCouponMessage("");
                  setCouponError(false);
                }}
              >
                FREEDEL - Free Delivery on orders above ₹299
              </button>
            </div>
          </div>

          {/* Order Summary */}
          <div className="checkout-summary">
            <h3>Order Summary</h3>

            <p>Items: {cartItems.length}</p>

            <p>
              Subtotal: <span>₹{subtotal.toFixed(2)}</span>
            </p>

            <p>
              Discount: <span>- ₹{discountAmount.toFixed(2)}</span>
            </p>

            <p>
              Delivery Charge:{" "}
              <span>
                {deliveryCharge === 0
                  ? "FREE"
                  : `₹${deliveryCharge}`}
              </span>
            </p>

            {appliedCoupon && (
              <p className="applied-coupon-text">
                Applied: {appliedCoupon}
              </p>
            )}

            <hr />

            <h2>Total: ₹{finalTotal.toFixed(2)}</h2>
            </div>



            {/* Payment Method */}
            <div className="payment-method-section">
              <h3>Select Payment Method</h3>

              <label className="payment-option">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="COD"
                  checked={paymentMethod === "COD"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <span>💵 Cash on Delivery</span>
              </label>

              <label className="payment-option">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="Online"
                  checked={paymentMethod === "Online"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <span>💳 Online Payment</span>
              </label>

              {paymentMethod === "Online" && (
                <div className="online-payment-box">

                  <h4>Choose Online Payment Type</h4>

                  <div className="online-payment-options">

                    <button
                      type="button"
                      className={onlineMethod === "UPI" ? "active" : ""}
                      onClick={() => setOnlineMethod("UPI")}
                    >
                      📱 UPI
                    </button>

                    <button
                      type="button"
                      className={onlineMethod === "CARD" ? "active" : ""}
                      onClick={() => setOnlineMethod("CARD")}
                    >
                      💳 Card
                    </button>

                    <button
                      type="button"
                      className={onlineMethod === "NETBANKING" ? "active" : ""}
                      onClick={() => setOnlineMethod("NETBANKING")}
                    >
                      🏦 Net Banking
                    </button>

                  </div>

                  {onlineMethod === "UPI" && (
                    <div className="payment-detail">
                      <h4>Pay using UPI</h4>
                      <p>Google Pay | PhonePe | Paytm | BHIM</p>
                      <input
                        type="text"
                        placeholder="Demo UPI ID (example@upi)"
                      />
                    </div>
                  )}

                  {onlineMethod === "CARD" && (
                    <div className="payment-detail">
                      <h4>Debit / Credit Card</h4>
                      <input
                        type="text"
                        placeholder="Demo card number"
                      />
                      <div className="card-input-row">
                        <input
                          type="text"
                          placeholder="MM/YY"
                        />
                        <input
                          type="text"
                          placeholder="Demo CVV"
                        />
                      </div>
                      <p>Demo only. Never enter real card details.</p>
                    </div>
                  )}

                  {onlineMethod === "NETBANKING" && (
                    <div className="payment-detail">
                      <h4>Select Your Bank</h4>
                      <select
                        value={selectedBank}
                        onChange={(e) => setSelectedBank(e.target.value)}
                      >
                        <option value="">Choose Bank</option>
                        <option value="SBI">State Bank of India</option>
                        <option value="HDFC">HDFC Bank</option>
                        <option value="ICICI">ICICI Bank</option>
                        <option value="AXIS">Axis Bank</option>
                        <option value="PNB">Punjab National Bank</option>
                      </select>
                    </div>
                  )}

                  <p className="demo-payment-info">
                    Demo payment only — no real money will be charged.
                  </p>

                </div>
              )}
            </div>


            <button type="submit" disabled={loading}>
              {loading ? "Placing Order..." : "Place Order"}
            </button>
        </form>

        <Link to="/cart">← Back to Cart</Link>
      </div>
    </div>
  );
}

export default Checkout;
