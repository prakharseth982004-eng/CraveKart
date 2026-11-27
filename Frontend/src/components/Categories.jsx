
import "./Categories.css";

const categories = [
  {
    name: "Pizza",
    image:
        "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400",
    description: "Cheesy & delicious",
  },
  {
    name: "Burger",
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400",
    description: "Juicy & tasty",
  },
  {
  name: "Biryani",
  image:"https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=400",
  description: "Fragrant & flavorful",
  },
  {

    name: "Chinese",
    image:
      "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400",
    description: "Hot & spicy",
  },
  {
    name: "South Indian",
    image:
      "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400",
    description: "Fresh & crispy",
  },
  {
    name: "Desserts",
    image:
      "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400",
    description: "Sweet cravings",
  },
];

function Categories() {
  return (
    <section className="categories-section" id="categories">
      <div className="section-heading">
        <div>
          <span className="section-tag">EXPLORE MENU</span>
          <h2>Popular Categories</h2>
          <p>Explore delicious food from our popular categories.</p>
        </div>
      </div>

      <div className="categories-grid">
        {categories.map((category, index) => (
          <div className="category-card" key={index}>
            <img src={category.image} alt={category.name} />

            <div className="category-info">
              <h3>{category.name}</h3>
              <p>{category.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Categories;
