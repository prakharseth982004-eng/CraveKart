
import { Star, Clock, MapPin } from "lucide-react";
import "./RestaurantCard.css";

const restaurants = [
  {
    name: "Burger House",
    cuisine: "Burgers, Fast Food",
    rating: "4.8",
    time: "20-25 min",
    price: "₹200 for two",
    image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600",
  },
  {
    name: "Pizza Palace",
    cuisine: "Pizza, Italian",
    rating: "4.6",
    time: "25-30 min",
    price: "₹350 for two",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600",
  },
  {
    name: "Biryani Blues",
    cuisine: "Biryani, North Indian",
    rating: "4.7",
    time: "30-35 min",
    price: "₹300 for two",
    image: "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=400",
  },
  {
    name: "Chinese Wok",
    cuisine: "Chinese, Asian",
    rating: "4.5",
    time: "20-30 min",
    price: "₹250 for two",
    image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600",
  },
];

function RestaurantCard() {
  return (
    <section className="restaurants-section" id="restaurants">
      <div className="restaurant-heading">
        <span className="section-tag">TOP RESTAURANTS</span>
        <h2>Popular Restaurants</h2>
        <p>Discover the best restaurants near you.</p>
      </div>

      <div className="restaurant-grid">
        {restaurants.map((restaurant, index) => (
          <div className="restaurant-card" key={index}>
            <div className="restaurant-image">
              <img src={restaurant.image} alt={restaurant.name} />
              <span className="offer-tag">Popular Choice</span>
            </div>

            <div className="restaurant-details">
              <h3>{restaurant.name}</h3>
              <p className="cuisine">{restaurant.cuisine}</p>

              <div className="restaurant-meta">
                <span className="rating">
                  <Star size={15} fill="currentColor" />
                  {restaurant.rating}
                </span>

                <span>
                  <Clock size={15} />
                  {restaurant.time}
                </span>
              </div>

              <div className="restaurant-bottom">
                <span>{restaurant.price}</span>
                <span><MapPin size={14} /> Nearby</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default RestaurantCard;
