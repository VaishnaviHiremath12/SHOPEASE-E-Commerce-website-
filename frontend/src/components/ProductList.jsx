import { FaHeart, FaShoppingCart, FaSearch } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

function ProductList({
  category,
  subcategory,
  search,
  products,
  wishlist,
  toggleWishlist,
  addToCart,
  cart = [],
  showToast,
}) {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  // 🔹 FILTERING LOGIC
  const filteredProducts = products.filter((product) => {
    // 1. Parse Search Query for Price Filters
    let searchTerm = search.toLowerCase();
    let maxPrice = Infinity;
    let minPrice = 0;

    // Check for "under 500", "below 500", "< 500"
    const underMatch = searchTerm.match(/(?:under|below|<)\s*(\d+)/);
    if (underMatch) {
      maxPrice = Number(underMatch[1]);
      searchTerm = searchTerm.replace(underMatch[0], "").trim();
    }

    // Check for "above 500", "over 500", "> 500"
    const aboveMatch = searchTerm.match(/(?:above|over|>)\s*(\d+)/);
    if (aboveMatch) {
      minPrice = Number(aboveMatch[1]);
      searchTerm = searchTerm.replace(aboveMatch[0], "").trim();
    }

    // 2. Category Match
    const matchCategory =
      category === "ALL" ||
      product.category?.toUpperCase() === category;

    // 3. Subcategory Match
    const matchSubcategory =
      !subcategory ||
      product.subcategory?.toLowerCase() === subcategory.toLowerCase();

    // 4. Search Match (Multi-word support)
    const searchTokens = searchTerm.split(" ").filter(Boolean);
    const productString = `${product.name} ${product.category} ${product.subcategory || ""}`.toLowerCase();

    // Check if ALL tokens are present in the product string
    const matchSearch = searchTokens.every(token => productString.includes(token));

    // 5. Price Match
    const matchPrice = product.price <= maxPrice && product.price >= minPrice;

    return matchCategory && matchSubcategory && matchSearch && matchPrice;
  });

  const isInCart = (productId) => cart.some((item) => item.id === productId);

  return (
    <div id="products-section" className="w-full pb-20 font-sans antialiased scroll-mt-[180px] md:scroll-mt-[140px]">
      {/* 📦 PRODUCT GRID */}
      {filteredProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-40 bg-white/40 rounded-[60px] border-2 border-dashed border-pastel-lavender/30 animate-pulse">
          <div className="w-24 h-24 bg-pastel-grey/30 rounded-full flex items-center justify-center mb-8">
            <FaSearch className="text-gray-300 text-4xl" />
          </div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight uppercase tracking-widest">No Pieces Discovered</h2>
          <p className="text-gray-400 font-medium text-sm mt-3">Try adjusting your style filters or search terms.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-8 md:gap-12 lg:gap-16">
          {filteredProducts.map((product, index) => {
            const added = isInCart(product.id);
            const isWishlisted = wishlist.includes(product.id);

            return (
              <div
                key={product.id}
                className="group flex flex-col animate-slideUp"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                {/* 🔳 PERFECT SQUARE IMAGE CARD */}
                <div className="relative w-full aspect-square rounded-none overflow-hidden bg-white border border-transparent group-hover:border-pastel-lavender/40 group-hover:shadow-[0_40px_100px_-20px_rgba(0,0,0,0.08)] transition-all duration-700 p-4 flex items-center justify-center">
                  <img
                    src={`http://127.0.0.1:8000${product.image}?v=${product.id}`}
                    alt={product.name}
                    className="w-full h-full object-contain transform transition-transform duration-1000 group-hover:scale-105"
                    onClick={() => navigate(`/product/${product.id}`)}
                  />

                  {/* ❤️ STANDALONE WISHLIST ICON */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!token) {
                        if (showToast) showToast("Please login to add to wishlist ❤️", "error");
                        else alert("Please login to add to wishlist ❤️");
                        navigate("/login");
                        return;
                      }
                      toggleWishlist(product.id);
                    }}
                    className={`
                      absolute top-6 right-6 transition-all duration-500 hover:scale-110 active:scale-90
                      ${isWishlisted ? "text-red-500 drop-shadow-sm" : "text-gray-400/80 hover:text-red-500"}
                    `}
                  >
                    <FaHeart size={22} className={isWishlisted ? "animate-pulse" : ""} />
                  </button>

                  {/* QUICK ADD OVERLAY */}
                  <div className="absolute inset-x-0 bottom-0 p-6 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!token) {
                          if (showToast) showToast("Please login to add to cart 🛒", "error");
                          else alert("Please login to add to cart 🛒");
                          navigate("/login");
                          return;
                        }
                        added ? navigate("/cart") : addToCart(product);
                      }}
                      className={`
                          w-full py-2.5 rounded-full text-[11px] font-black uppercase tracking-[0.2em] shadow-2xl transition-all duration-300
                          ${added
                          ? "bg-pastel-blue text-white hover:bg-blue-500"
                          : "bg-gray-900 text-white hover:bg-gray-800"
                        }
                        `}
                    >
                      {added ? "Go to cart" : "Add to Cart"}
                    </button>
                  </div>
                </div>

                {/* INFO SECTION */}
                <div
                  className="mt-8 px-4 flex flex-col gap-2 cursor-pointer"
                  onClick={() => navigate(`/product/${product.id}`)}
                >
                  <div className="flex justify-between items-center">
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">
                      {product.category}
                    </p>
                    <p className="text-base font-black text-gray-900 tracking-tighter">
                      ₹{product.price}
                    </p>
                  </div>
                  <h3 className="text-sm font-black text-gray-900 leading-tight group-hover:text-pastel-lavender transition-colors duration-300 truncate">
                    {product.name}
                  </h3>
                  <div className="flex items-center gap-1 mt-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <span key={s} className="text-[9px] text-yellow-400">★</span>
                    ))}
                    <span className="text-[9px] font-bold text-gray-300 ml-2">(24)</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default ProductList;