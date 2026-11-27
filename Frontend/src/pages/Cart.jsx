
import { ShoppingBag, Plus, Minus, Trash2, ArrowLeft } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "./Cart.css";

function Cart() {
  const { cartItems, cartTotal, removeFromCart, updateQuantity } = useCart();
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (user && token) {
      navigate("/checkout");
    } else {
      navigate("/login", {
        state: { from: "/checkout" }
      });
    }
  };

  return (
    <>
      <Navbar />

      <section className="cart-page">
        <div className="cart-header">
          <h1>My Shopping Cart</h1>
          <p>Review your delicious food selection.</p>
        </div>

        {cartItems.length === 0 ? (
          <div className="empty-cart">
            <ShoppingBag size={65} />
            <h2>Your cart is empty!</h2>
            <p>Looks like you haven't added anything yet.</p>
            <Link to="/" className="continue-btn">
              <ArrowLeft size={17} /> Explore Food
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-items">
              {cartItems.map((item) => (
                <div className="cart-item" key={item.id}>
                  <img src={item.image} alt={item.name} />

                  <div className="cart-item-info">
                    <h3>{item.name}</h3>
                    <p>{item.category}</p>
                    <strong>₹{item.price}</strong>
                  </div>

                  <div className="cart-quantity">
                    <button
                      onClick={() =>
                        updateQuantity(item.id, item.quantity - 1)
                      }
                    >
                      <Minus size={15} />
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      onClick={() =>
                        updateQuantity(item.id, item.quantity + 1)
                      }
                    >
                      <Plus size={15} />
                    </button>
                  </div>

                  <div className="cart-item-total">
                    <strong>
                      ₹{item.price * item.quantity}
                    </strong>

                    <button
                      className="remove-btn"
                      onClick={() => removeFromCart(item.id)}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <h2>Order Summary</h2>

              <div className="summary-row">
                <span>Items</span>
                <span>
                  {cartItems.reduce(
                    (total, item) => total + item.quantity,
                    0
                  )}
                </span>
              </div>

              <div className="summary-row">
                <span>Subtotal</span>
                <span>₹{cartTotal}</span>
              </div>

              <div className="summary-row">
                <span>Delivery Fee</span>
                <span>Free</span>
              </div>

              <div className="summary-total">
                <strong>Total</strong>
                <strong>₹{cartTotal}</strong>
              </div>

              <button
                className="checkout-btn"
                onClick={handleCheckout}
              >
                Proceed to Checkout
              </button>

              <Link to="/" className="continue-shopping">
                Continue Shopping
              </Link>
            </div>
          </div>
        )}
      </section>
    </>
  );
}

export default Cart;
