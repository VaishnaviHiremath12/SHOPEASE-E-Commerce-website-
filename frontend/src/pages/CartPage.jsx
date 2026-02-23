import { getToken } from "../utils/auth";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function CartPage({ cart, setCart, search, showToast }) {
  const navigate = useNavigate();

  // ✅ SIZE MODAL STATE
  const [showSizeModal, setShowSizeModal] = useState(false);
  const [activeItem, setActiveItem] = useState(null);
  const [tempSize, setTempSize] = useState("");

  // 🔹 FILTER CART USING SEARCH
  const filteredCart = cart.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  // 🔹 TOTAL
  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  // 🔹 UPDATE QUANTITY
  const updateQuantity = async (productId, newQty, size) => {
    const token = getToken();
    if (!token) return;

    if (newQty <= 0) {
      await fetch(`http://127.0.0.1:8000/cart/${productId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      setCart((prev) => {
        const updated = prev.filter((item) => item.id !== productId);
        localStorage.setItem("cart", JSON.stringify(updated));
        return updated;
      });
      return;
    }

    try {
      const res = await fetch(
        `http://127.0.0.1:8000/cart/${productId}?quantity=${newQty}&size=${size || ""}`,
        {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!res.ok) {
        const errorData = await res.json();
        if (showToast) showToast(errorData.detail || "Cannot update quantity", "error");
        else alert(errorData.detail || "Cannot update quantity");
        return;
      }

      setCart((prev) =>
        prev.map((item) =>
          item.id === productId && item.size === size
            ? { ...item, quantity: newQty }
            : item
        )
      );
    } catch (err) {
      console.error(err);
    }
  };

  // 🔹 REMOVE ITEM
  const removeItem = async (productId) => {
    const token = getToken();
    if (!token) return;

    await fetch(`http://127.0.0.1:8000/cart/${productId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    setCart((prev) => {
      const updated = prev.filter((item) => item.id !== productId);
      localStorage.setItem("cart", JSON.stringify(updated));
      return updated;
    });
  };

  // ✅ SIZE OPTIONS
  const getSizes = (item) => {
    const text = `${item.name} ${item.category} ${item.subcategory || ''}`.toLowerCase();

    if (text.includes("bag") || text.includes("makeup") || text.includes("beauty")) return ["Free Size"];

    if (
      text.includes("shoe") ||
      text.includes("footwear") ||
      text.includes("sandal") ||
      text.includes("heel")
    ) {
      return ["6UK", "7UK", "8UK", "9UK", "10UK"];
    }

    return ["XS", "S", "M", "L", "XL", "XXL"];
  };

  // ✅ OPEN SIZE MODAL
  const openSizeModal = (item) => {
    setActiveItem(item);
    setTempSize(item.size);
    setShowSizeModal(true);
  };

  // ✅ APPLY SIZE CHANGE
  const applySizeChange = () => {
    setCart((prev) =>
      prev.map((item) =>
        item.id === activeItem.id && item.size === activeItem.size
          ? { ...item, size: tempSize }
          : item
      )
    );

    setShowSizeModal(false);
    setActiveItem(null);
  };

  // 🔹 EMPTY STATE
  if (cart.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-6 animate-fadeIn">
        <div className="w-24 h-24 bg-pastel-grey/50 rounded-none flex items-center justify-center mb-6 text-4xl">
          🛒
        </div>
        <h3 className="text-3xl font-black text-gray-900 tracking-tight mb-3">
          Your cart is empty
        </h3>
        <p className="text-gray-400 font-medium text-lg max-w-xs mx-auto">
          Looks like you haven't added anything yet. Start shopping to find something you love!
        </p>

      </div>
    );
  }

  return (
    <>
      <div className="max-w-6xl mx-auto px-4 pb-20 font-sans text-gray-900 min-h-screen">
        <div className="flex items-center justify-between py-6 border-b border-gray-200 mb-8">
          <h2 className="text-xl font-bold uppercase tracking-wide">Shopping Bag</h2>
          <span className="text-xs font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
            {cart.length} Items
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* ITEMS LIST */}
          <div className="lg:col-span-2 space-y-0 border-t border-gray-100 divide-y divide-gray-100">
            {filteredCart.map((item) => (
              <div
                key={`${item.id}-${item.size}`}
                className="flex gap-6 py-6 group"
              >
                {/* IMAGE */}
                <div
                  className="w-24 h-32 bg-white overflow-hidden cursor-pointer shrink-0 border border-gray-100"
                  onClick={() => navigate(`/product/${item.id}`)}
                >
                  <img
                    src={`http://127.0.0.1:8000${item.image}`}
                    alt={item.name}
                    className="w-full h-full object-contain mix-blend-multiply p-2 transition-transform duration-500 group-hover:scale-105"
                  />
                </div>

                {/* DETAILS */}
                <div className="flex-1 min-w-0 flex flex-col justify-between py-1">
                  <div>
                    <div className="flex justify-between items-start mb-1">
                      <h4
                        className="text-sm font-bold text-gray-900 truncate cursor-pointer hover:underline"
                        onClick={() => navigate(`/product/${item.id}`)}
                      >
                        {item.name}
                      </h4>
                      <p className="text-sm font-bold text-gray-900">₹{item.price}</p>
                    </div>
                    <p className="text-xs text-gray-500 capitalize">{item.category}</p>

                    {item.size && (
                      <button
                        onClick={() => openSizeModal(item)}
                        className="mt-2 text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-1 rounded uppercase tracking-wider hover:bg-gray-200 transition-colors"
                      >
                        Size: <span className="text-gray-900">{item.size}</span>
                      </button>
                    )}
                  </div>

                  {/* ACTIONS */}
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center border border-gray-200 rounded">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1, item.size)}
                          className="w-8 h-8 flex items-center justify-center font-bold text-gray-400 hover:text-gray-900 hover:bg-gray-50 transition-colors"
                        >
                          -
                        </button>
                        <span className="w-8 text-center text-xs font-bold text-gray-900">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1, item.size)}
                          className="w-8 h-8 flex items-center justify-center font-bold text-gray-400 hover:text-gray-900 hover:bg-gray-50 transition-colors"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-[10px] font-bold text-gray-400 uppercase tracking-widest hover:text-red-500 transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* SUMMARY */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 sticky top-28 shadow-sm border border-gray-100">
              <h3 className="text-lg font-bold text-gray-900 mb-6 uppercase tracking-wide">Order Summary</h3>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-bold text-gray-900">₹{total}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Shipping</span>
                  <span className="text-green-600 font-bold text-xs uppercase">Free</span>
                </div>
                <div className="h-px bg-gray-200 my-2" />
                <div className="flex justify-between text-base font-bold text-gray-900">
                  <span>Total</span>
                  <span>₹{total}</span>
                </div>
              </div>

              <button
                onClick={() => navigate("/checkout")}
                className="w-full bg-gray-900 text-white py-3.5 rounded-full font-bold text-xs uppercase tracking-[0.2em] hover:bg-gray-800 transition-colors"
              >
                Checkout
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ✅ SIZE BOTTOM POPUP WITH SMOOTH SLIDE */}
      <div
        className={`fixed inset-0 z-[9999] transition-all duration-500 ${showSizeModal ? "visible backdrop-blur-sm bg-black/20" : "invisible"
          }`}
        onClick={() => setShowSizeModal(false)}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className={`
            absolute bottom-0 left-0 w-full bg-white rounded-none p-10
            transform transition-transform duration-500 cubic-bezier(0.16, 1, 0.3, 1)
            ${showSizeModal ? "translate-y-0 shadow-[0_-20px_50px_rgba(0,0,0,0.1)]" : "translate-y-full"}
          `}
          style={{
            paddingBottom: "calc(3rem + env(safe-area-inset-bottom))",
          }}
        >
          <div className="flex justify-between items-center mb-10">
            <div>
              <h3 className="font-black text-2xl text-gray-900 tracking-tight">Select Size</h3>
              <p className="text-gray-400 font-medium text-sm mt-1">Choose your preference</p>
            </div>
            <button
              onClick={() => setShowSizeModal(false)}
              className="w-10 h-10 bg-pastel-grey/50 rounded-full flex items-center justify-center text-gray-500 hover:bg-pastel-grey/80 transition-all font-bold"
            >
              ✕
            </button>
          </div>

          <div className="flex gap-4 flex-wrap mb-10">
            {activeItem &&
              getSizes(activeItem).map((size) => (
                <button
                  key={size}
                  onClick={() => setTempSize(size)}
                  className={`min-w-[70px] h-[70px] rounded-full border-2 text-sm font-black transition-all duration-300 ${tempSize === size
                    ? "bg-gray-900 border-gray-900 text-white shadow-xl shadow-black/20 scale-110"
                    : "bg-white border-pastel-lavender/30 text-gray-400 hover:border-gray-900 hover:text-gray-900"
                    }`}
                >
                  {size}
                </button>
              ))}
          </div>

          <button
            onClick={applySizeChange}
            className="w-full bg-gray-900 text-white py-4 rounded-full text-base font-black tracking-widest hover:bg-gray-800 transition-all"
          >
            CONFIRM SELECTION
          </button>
        </div>
      </div>
    </>
  );
}

export default CartPage;