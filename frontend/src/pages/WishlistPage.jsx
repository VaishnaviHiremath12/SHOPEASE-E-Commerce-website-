import { FaHeart, FaShoppingCart } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

function WishlistPage({
  wishlist,
  products,
  toggleWishlist,
  addToCart,
  search,
}) {
  const navigate = useNavigate();

  // ✅ Get wishlist products
  const wishlistProducts = products.filter((p) =>
    wishlist.includes(p.id)
  );

  // ✅ Apply search
  const filteredWishlist = wishlistProducts.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase())
  );

  // ✅ EMPTY STATE
  if (wishlist.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-6 animate-fadeIn">
        <div className="w-24 h-24 bg-pastel-pink/20 rounded-full flex items-center justify-center mb-6 text-4xl">
          ❤️
        </div>
        <h3 className="text-3xl font-black text-gray-900 tracking-tight mb-3">
          Your Wishlist is Empty
        </h3>
        <p className="text-gray-400 font-medium text-lg max-w-xs mx-auto">
          Start saving your favorite items to keep track of them here!
        </p>

      </div>
    );
  }

  // ✅ SEARCH RESULT EMPTY
  if (filteredWishlist.length === 0) {
    return (
      <div className="text-center py-20 px-6 animate-fadeIn">
        <h3 className="text-2xl font-black text-gray-900 tracking-tight">No items found</h3>
        <p className="text-gray-400 font-medium mt-2">Try searching for something else in your wishlist.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 pb-20 font-sans text-gray-900 min-h-screen">
      <div className="flex items-center justify-between py-6 border-b border-gray-200 mb-6">
        <h2 className="text-xl font-bold uppercase tracking-wide">My Wishlist</h2>
        <span className="text-xs font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
          {filteredWishlist.length} Items
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
        {filteredWishlist.map((product) => (
          <div key={product.id} className="group relative border border-gray-100 hover:border-gray-200 transition-colors">

            {/* IMAGE */}
            <div
              className="relative w-full aspect-[4/5] bg-white overflow-hidden cursor-pointer border border-gray-100"
              onClick={() => navigate(`/product/${product.id}`)}
            >
              <img
                src={`http://127.0.0.1:8000${product.image}`}
                alt={product.name}
                className="w-full h-full object-contain p-4 mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
              />

              {/* REMOVE BUTTON */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleWishlist(product.id);
                }}
                className="absolute top-2 right-2 w-8 h-8 flex items-center justify-center bg-white rounded-full shadow-sm text-gray-400 hover:text-red-500 transition-colors"
              >
                <FaHeart size={14} className="text-red-500" />
              </button>
            </div>

            {/* DETAILS */}
            <div className="p-3">
              <h3
                className="text-sm font-bold text-gray-900 truncate mb-1 cursor-pointer hover:underline"
                onClick={() => navigate(`/product/${product.id}`)}
              >
                {product.name}
              </h3>
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-gray-500">{product.category}</p>
                <p className="text-sm font-bold text-gray-900">₹{product.price}</p>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  addToCart(product);
                }}
                className="w-full mt-3 py-3 bg-gray-900 text-white text-[10px] font-bold uppercase tracking-widest rounded-full hover:bg-gray-800 transition-colors"
              >
                Add to Cart
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default WishlistPage;