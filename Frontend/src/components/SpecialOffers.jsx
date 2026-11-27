import { Tag, ArrowRight } from "lucide-react";
import "./SpecialOffers.css";

function SpecialOffers() {
  return (
    <section className="offers-section" id="offers">
      <div className="offers-heading">
        <span>DEALS YOU'LL LOVE</span>
        <h2>Special Offers 🎉</h2>
        <p>Enjoy delicious food with exciting discounts.</p>
      </div>

      <div className="offers-container">
        <div className="offer-card offer-orange">
          <div className="offer-content">
            <span className="offer-tag"><Tag size={15} /> LIMITED OFFER</span>
            <h3>Get 50% OFF</h3>
            <p>On your first food order.</p>
            <strong>Use Code: CRAVE50</strong>
          </div>
          <img
            src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500"
            alt="Delicious burger"
          />
        </div>

        <div className="offer-card offer-cream">
          <div className="offer-content">
            <span className="offer-tag"><Tag size={15} /> SPECIAL DEAL</span>
            <h3>Free Delivery</h3>
            <p>On orders above ₹299.</p>
            <strong>Use Code: FREEDEL</strong>
          </div>
          <img
            src="https://images.unsplash.com/photo-1579751626657-72bc17010498?w=500"
            alt="Delicious pizza"
          />
        </div>
      </div>
    </section>
  );
}

export default SpecialOffers;