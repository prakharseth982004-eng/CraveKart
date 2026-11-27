
import { useEffect, useState } from "react";
import { Star, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";
import { Link } from "react-router-dom";
import "./FoodCard.css";

function FoodCard({ searchTerm = "" }) {
  const { addToCart, cartItems, cartCount } = useCart();

  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchFoods = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/foods"
        );

        if (!response.ok) {
          throw new Error("Failed to fetch food items");
        }

        const data = await response.json();

        const formattedFoods = data.foods.map((food) => ({
          ...food,
          id: food._id,
        }));

        setFoods(formattedFoods);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchFoods();
  }, []);

  // Search Filter
  const filteredFoods = foods.filter((food) => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) return true;

    return (
      food.name?.toLowerCase().includes(search) ||
      food.category?.toLowerCase().includes(search) ||
      food.description?.toLowerCase().includes(search)
    );
  });

  return (
    <section className="food-section" id="food">

      <Link to="/cart" className="cart-count-display">
  <ShoppingBag size={20} />
  <span>Cart Items: {cartCount}</span>
</Link>

      <div className="food-heading">
        <span>OUR MENU</span>
        <h2>Popular Dishes</h2>
        <p>Explore our most loved dishes.</p>
      </div>

      {loading && <p>Loading delicious food...</p>}

      {error && <p>{error}</p>}

      {!loading && !error && foods.length === 0 && (
        <p>No food items available.</p>
      )}

      {!loading && !error && foods.length > 0 && (
        <>
          {searchTerm.trim() && (
            <p className="search-result-text">
              {filteredFoods.length > 0
                ? `Found ${filteredFoods.length} food items for "${searchTerm}"`
                : `No food found for "${searchTerm}"`}
            </p>
          )}

          <div className="food-grid">
            {filteredFoods.map((food) => {
              const isAdded = cartItems.some(
                (item) => String(item.id) === String(food.id)
              );

              return (
                <div className="food-card" key={food.id}>
                  <div className="food-image">
                    <img
                      src={food.image}
                      alt={food.name}
                    />
                  </div>

                  <div className="food-info">
                    <span className="food-category">
                      {food.category}
                    </span>

                    <h3>{food.name}</h3>
                    <p>{food.description}</p>

                    <div className="food-rating">
                      <Star
                        size={16}
                        fill="#ffb800"
                        color="#ffb800"
                      />
                      <span>{food.rating}</span>
                    </div>

                    <div className="food-card-bottom">
                      <strong>₹{food.price}</strong>

                      <button
                        className="add-cart-btn"
                        onClick={() => addToCart(food)}
                      >
                        {isAdded ? (
                          <>
                            <ShoppingBag size={16} />
                            Added
                          </>
                        ) : (
                          <>
                            <Plus size={16} />
                            Add
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

    </section>
  );
}

export default FoodCard;
