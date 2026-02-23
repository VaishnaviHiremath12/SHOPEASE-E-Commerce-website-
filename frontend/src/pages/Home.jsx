import Hero from "../components/Hero";
import ProductList from "../components/ProductList";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

function Home({
  category,
  subcategory,
  search,
  products,
  wishlist,
  toggleWishlist,
  addToCart,
  cart,
  showToast,
}) {
  return (
    <div className="w-full min-h-screen bg-pastel-white/30 pb-20">
      <div className="max-w-7xl mx-auto px-6">
        {/* ⭐ PREMIUM HERO SECTION */}
        {!search && category === "ALL" && <Hero />}

        {/* 📦 PRODUCT COLLECTION */}
        <div className="animate-fadeIn" style={{ animationDelay: '300ms' }}>
          <ProductList
            category={category}
            subcategory={subcategory}
            search={search}
            products={products}
            wishlist={wishlist}
            toggleWishlist={toggleWishlist}
            addToCart={addToCart}
            cart={cart}
            showToast={showToast}
          />
        </div>
      </div>
    </div>
  );
}

export default Home;