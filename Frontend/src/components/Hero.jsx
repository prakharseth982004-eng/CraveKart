
import { Search, ArrowRight } from "lucide-react";

function Hero({ searchTerm, setSearchTerm }) {
  const handleSearch = (e) => {
    e.preventDefault();

    document.getElementById("food")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  const handleExplore = () => {
    setSearchTerm("");

    document.getElementById("food")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  return (
    <section className="hero">
      <video className="hero-video" autoPlay muted loop playsInline>
        <source src="/food-bg.mp4" type="video/mp4" />
      </video>

      <div className="hero-overlay"></div>

      <div className="hero-content hero-layout">

        {/* Left Side */}
        <div className="hero-left">
          <span className="hero-tag">
            GOOD FOOD, GOOD MOOD ❤️
          </span>

          <p>
            Order your favourite meals from the best
            restaurants around you. Fresh food,
            delivered right to your doorstep.🍔🍟
          </p>

          <form className="search-box" onSubmit={handleSearch}>
            <Search size={21} />

            <input
              type="text"
              placeholder="Search pizza, burger..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            <button type="submit">Search</button>
          </form>

          <button className="explore-btn" onClick={handleExplore}>
            Explore Food <ArrowRight size={18} />
          </button>
        </div>

        {/* Right Side - Heading */}
        <div className="hero-heading">
          <h1>
            Delicious Food,
            <br />
            <span>Delivered Fast.</span>
          </h1>
        </div>

      </div>

      <div className="delivery-badge">
        <span>⚡</span>
        <div>
          <strong>Fast Delivery</strong>
          <small>Fresh & hot food</small>
        </div>
      </div>
    </section>
  );
}

export default Hero;
