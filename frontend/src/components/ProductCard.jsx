import { FaHeart, FaShoppingCart } from "react-icons/fa";

function ProductCard({ name, price, image, onAddCart, onWishlist, liked }) {
  return (
    <div
      className="bg-white rounded-none p-4 shadow-sm border border-pastel-grey/50 flex flex-col group hover:shadow-xl hover:-translate-y-1 transition-all duration-500 overflow-hidden relative"
    >
      {/* IMAGE */}
      <div className="relative overflow-hidden rounded-none h-[280px] bg-pastel-grey/30 p-4">
        <img
          src={image}
          alt={name}
          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-700"
        />

        {/* ❤️ STANDALONE WISHLIST ICON */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onWishlist();
          }}
          className={`absolute top-4 right-4 transition-all duration-300 ${liked
            ? "text-red-500 scale-110"
            : "text-gray-400/80 hover:text-red-500"
            }`}
        >
          <FaHeart size={18} className={liked ? "scale-110" : ""} />
        </button>
      </div>

      {/* INFO */}
      <div className="mt-4 px-1">
        <h4 className="text-[15px] font-bold text-gray-800 line-clamp-1 group-hover:text-gray-900 transition-colors">
          {name}
        </h4>
        <div className="flex items-center justify-between mt-2">
          <p className="text-[17px] font-black text-gray-900 tracking-tight">₹{price}</p>

          {/* 🛒 QUICK ADD CART */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAddCart();
            }}
            className="p-2.5 bg-pastel-lavender/30 text-gray-700 rounded-full hover:bg-gray-900 hover:text-white transition-all duration-300"
          >
            <FaShoppingCart size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;