import { useParams, useNavigate } from "react-router-dom";
import { FaHeart, FaShoppingCart } from "react-icons/fa";
import { useState, useEffect } from "react";

function ProductDetails({
  products,
  cart,
  wishlist,
  toggleWishlist,
  addToCart,
  showToast,
}) {
  const { id } = useParams();
  const navigate = useNavigate();
  const product = products.find((p) => p.id === Number(id));

  // ❗ START WITH NO SIZE SELECTED
  const [selectedSize, setSelectedSize] = useState("");

  const isFashionAccessory = product?.category?.toLowerCase() === 'men' && product?.subcategory?.toLowerCase() === 'fashion accessories';
  const isMakeup = product?.category?.toLowerCase().includes('makeup') || product?.subcategory?.toLowerCase().includes('makeup');

  useEffect(() => {
    if (isFashionAccessory || isMakeup) {
      setSelectedSize("Free Size");
    }
  }, [isFashionAccessory, isMakeup]);

  if (!product) return null;

  // ✅ SIZE LOGIC (UNCHANGED)
  const getSizes = () => {
    const text = `${product.name} ${product.category}`.toLowerCase();

    if (
      text.includes("bag") ||
      text.includes("handbag") ||
      text.includes("shoulder")
    ) {
      return ["Free Size"];
    }

    if (
      text.includes("footwear") ||
      text.includes("shoe") ||
      text.includes("sandal") ||
      text.includes("heel") ||
      text.includes("slipper") ||
      text.includes("boots")
    ) {
      return ["UK 4", "UK 5", "UK 6", "UK 7", "UK 8"];
    }

    return ["XS", "S", "M", "L", "XL", "XXL"];
  };

  const sizes = getSizes();

  // 📦 STOCK LOGIC
  let stock = {};
  try {
    stock = JSON.parse(product.count_in_stock || '{}');
  } catch (e) {
    stock = {};
  }

  const currentStock = selectedSize ? (stock[selectedSize] || 0) : 0;
  const isOutOfStock = selectedSize && currentStock === 0;

  return (
    <div className="w-full min-h-screen bg-pastel-white/30 pb-10 px-6 font-sans antialiased">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col lg:grid lg:grid-cols-12 gap-8 items-start">

          {/* LEFT: IMAGE GALLERY */}
          <div className="lg:col-span-5 w-full lg:sticky lg:top-24">
            <div className="bg-white rounded-none p-4 shadow-[0_24px_70px_rgba(0,0,0,0.04)] border border-pastel-lavender/30 overflow-hidden group">
              <div className="aspect-square bg-pastel-grey/20 rounded-none flex items-center justify-center p-8 overflow-hidden">
                <img
                  src={`http://127.0.0.1:8000${product.image}`}
                  alt={product.name}
                  className="
                    w-full
                    h-full
                    object-contain
                    mix-blend-multiply
                    transition-transform
                    duration-1000
                    ease-out
                    group-hover:scale-110
                  "
                />
              </div>
            </div>
          </div>

          {/* RIGHT: DETAILS */}
          <div className="lg:col-span-7 flex flex-col gap-4 w-full">
            <div className="animate-fadeIn">
              <div className="flex items-center gap-3 mb-2">
                <span className="bg-pastel-lavender/50 text-gray-600 text-[9px] font-black uppercase tracking-[0.2em] px-2 py-1 rounded-none border border-pastel-lavender/30">
                  New Collection
                </span>
                <div className="flex text-yellow-400 text-[10px]">
                  {"★★★★★".split("").map((s, i) => <span key={i}>{s}</span>)}
                </div>
              </div>

              <h1 className="text-2xl lg:text-3xl font-black text-gray-900 tracking-tight leading-tight mb-2">
                {product.name}
              </h1>

              <div className="flex items-baseline gap-3 mb-4">
                <span className="text-xl font-black text-gray-900 tracking-tight">₹{product.price}</span>
                <span className="text-gray-400 font-bold line-through text-sm">₹{Math.floor(product.price * 1.3)}</span>
                <span className="text-emerald-600 font-black text-xs uppercase tracking-widest">(30% OFF)</span>
              </div>

              <p className="text-gray-500 font-medium text-sm leading-relaxed border-l-4 border-pastel-lavender/50 pl-4">
                {product.description}
              </p>
            </div>

            {/* SIZE SELECTION */}
            {!isFashionAccessory && !isMakeup && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Select Size</h3>
                  <button className="text-[10px] font-bold text-gray-900 underline underline-offset-4 decoration-pastel-lavender decoration-2">Size Guide</button>
                </div>

                <div className="flex gap-2 flex-wrap">
                  {sizes.map((size) => {
                    const qty = stock[size] || 0;
                    const isOOS = qty === 0;

                    return (
                      <button
                        key={size}
                        onClick={() => !isOOS && setSelectedSize(size)}
                        disabled={isOOS}
                        className={`
                        min-w-[40px] h-[40px] rounded-full border-2 text-[10px] font-black transition-all duration-300 relative
                        ${selectedSize === size
                            ? "bg-gray-900 border-gray-900 text-white shadow-xl shadow-black/20 scale-110"
                            : isOOS
                              ? "bg-gray-100 border-gray-200 text-gray-300 cursor-not-allowed decoration-slice"
                              : "bg-white border-pastel-lavender/30 text-gray-400 hover:border-gray-900 hover:text-gray-900"
                          }
                        `}
                      >
                        {size}
                        {isOOS && <div className="absolute inset-0 flex items-center justify-center"><div className="w-full h-[1.5px] bg-gray-300 -rotate-45"></div></div>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ACTION BUTTONS */}
            <div className="flex flex-col gap-2 pt-2">
              <div className="flex flex-row gap-3">
                <button
                  onClick={async () => {
                    if (!selectedSize) {
                      if (showToast) showToast("Please select a size", "error");
                      else alert("Please select a size");
                      return;
                    }
                    if (isOutOfStock) return;

                    const success = await addToCart(product, selectedSize);
                    if (success) {
                      setTimeout(() => {
                        navigate("/cart");
                      }, 500);
                    }
                  }}
                  disabled={isOutOfStock || (isFashionAccessory || isMakeup ? false : !selectedSize)}
                  className={`
                    flex-1
                    py-3
                    rounded-full
                    font-black
                    text-xs
                    tracking-widest
                    flex
                    items-center
                    justify-center
                    gap-2
                    transition-all
                    ${isOutOfStock
                      ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                      : "bg-gray-900 text-white hover:bg-gray-800 hover:shadow-2xl hover:shadow-black/10 active:scale-[0.98]"
                    }
                    `}
                >
                  <FaShoppingCart size={14} />
                  {isOutOfStock ? "OUT OF STOCK" : "ADD TO CART"}
                </button>

                <button
                  onClick={() => toggleWishlist(product.id)}
                  className={`
                    w-12 h-12 flex items-center justify-center transition-all duration-300 border-2 rounded-full
                    ${wishlist.includes(product.id)
                      ? "bg-red-50 border-red-100 text-red-500 scale-105"
                      : "bg-white border-pastel-lavender/30 text-gray-400 hover:border-red-400 hover:text-red-400"
                    }
                    `}
                >
                  <FaHeart size={18} />
                </button>
              </div>

              {selectedSize && !isOutOfStock && currentStock < 5 && (
                <p className="text-[10px] font-bold text-red-500 pl-1 animate-pulse">
                  🔥 Hurry! Only {currentStock} left in stock!
                </p>
              )}
            </div>

            {/* USP SECTION */}
            <div className="grid grid-cols-2 gap-6 pt-6 border-t border-pastel-lavender/20">
              <div className="flex items-start gap-3">
                <span className="text-xl mt-0.5">🚚</span>
                <div>
                  <h4 className="text-[10px] font-black text-gray-900 uppercase tracking-widest">Free Shipping</h4>
                  <p className="text-gray-400 text-[9px] font-medium mt-0.5">On orders above ₹999</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-xl mt-0.5">🔄</span>
                <div>
                  <h4 className="text-[10px] font-black text-gray-900 uppercase tracking-widest">Easy Returns</h4>
                  <p className="text-gray-400 text-[9px] font-medium mt-0.5">30 days return policy</p>
                </div>
              </div>
            </div>


          </div>
        </div>

        {/* RELATED PRODUCTS */}
        <div className="mt-10 border-t border-gray-100 pt-6">
          <h2 className="text-lg font-black text-gray-900 uppercase tracking-wide mb-4">You May Also Like</h2>
          <div className="grid grid-cols-3 lg:grid-cols-5 gap-4">
            {products
              .filter((p) => {
                if (p.id === product.id) return false;

                // 1. If it's a Makeup item, show other Makeup items (regardless of exact category name)
                if (isMakeup) {
                  return (
                    p.category?.toLowerCase().includes('makeup') ||
                    p.subcategory?.toLowerCase().includes('makeup')
                  );
                }

                // 2. If it has a subcategory, match by that (e.g. "Jeans" -> "Jeans")
                if (product.subcategory) {
                  return p.subcategory === product.subcategory;
                }

                // 3. Fallback to main Category (e.g. "Men" -> "Men")
                return p.category === product.category;
              })
              .slice(0, 5)
              .map((related) => (
                <div
                  key={related.id}
                  onClick={() => {
                    navigate(`/product/${related.id}`);
                    window.scrollTo(0, 0);
                  }}
                  className="group cursor-pointer"
                >
                  <div className="bg-white aspect-[4/5] overflow-hidden mb-2 relative">
                    <img
                      src={`http://127.0.0.1:8000${related.image}`}
                      alt={related.name}
                      className="w-full h-full object-contain mix-blend-multiply p-2 transition-transform duration-700 group-hover:scale-110"
                    />
                  </div>
                  <h3 className="text-xs font-bold text-gray-900 truncate">{related.name}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">₹{related.price}</p>
                </div>
              ))}
          </div>
        </div>

      </div>
    </div>
  );
}

export default ProductDetails;