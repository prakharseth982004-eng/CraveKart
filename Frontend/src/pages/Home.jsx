
import { useState } from "react";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import Categories from "../components/Categories";
import RestaurantCard from "../components/RestaurantCard";
import FoodCard from "../components/FoodCard";
import SpecialOffers from "../components/SpecialOffers";
import Footer from "../components/Footer";

function Home() {
  const [searchTerm, setSearchTerm] = useState("");

  return (
    <>
      <Navbar />

      <main>
        <Hero
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
        />

        <Categories />
        <RestaurantCard />

        <FoodCard searchTerm={searchTerm} />

        <SpecialOffers />
        <Footer />
      </main>
    </>
  );
}

export default Home;
