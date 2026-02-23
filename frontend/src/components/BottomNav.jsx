import { FaHeart, FaShoppingCart, FaUser, FaHome } from "react-icons/fa";
import { useNavigate, useLocation } from "react-router-dom";
import { useState, useRef, useEffect } from "react";

function BottomNav({ cart = [], wishlist = [] }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [openAccount, setOpenAccount] = useState(false);
  const [openUserMenu, setOpenUserMenu] = useState(false);
  const accountRef = useRef(null);

  // Cart count (UNCHANGED)
  const cartCount = Array.isArray(cart)
    ? cart.reduce((sum, item) => sum + (item.quantity || 1), 0)
    : 0;

  // Wishlist count (UNCHANGED)
  const wishlistCount = Array.isArray(wishlist) ? wishlist.length : 0;

  // 🔹 USER EMAIL FROM TOKEN
  const token = localStorage.getItem("token");
  let email = "";
  if (token) {
    try {
      email = JSON.parse(atob(token.split(".")[1])).sub;
    } catch { }
  }

  // ✅ CLOSE DROPDOWN ON OUTSIDE CLICK
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setOpenAccount(false);
        setOpenUserMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-lg border-t border-pastel-lavender/30 flex justify-around py-2.5 md:hidden shadow-[0_-4px_20px_rgba(0,0,0,0.03)] px-2">

      {/* HOME */}
      <button
        onClick={() => navigate("/home")}
        className={`flex flex-col items-center justify-center w-16 py-1 rounded-full transition-all duration-300 ${location.pathname === "/home" ? "bg-pastel-lavender/30 text-gray-900" : "text-gray-400 hover:text-gray-600"
          }`}
      >
        <FaHome className={`text-xl mb-1 transition-transform duration-300 ${location.pathname === "/home" ? "scale-110" : ""}`} />
        <span className="text-[10px] font-bold tracking-tight uppercase">Home</span>
      </button>

      {/* WISHLIST */}
      <button
        onClick={() => navigate("/wishlist")}
        className={`flex flex-col items-center justify-center w-16 py-1 rounded-full transition-all duration-300 relative ${location.pathname === "/wishlist" ? "bg-pastel-pink/30 text-gray-900" : "text-gray-400 hover:text-gray-600"
          }`}
      >
        <FaHeart className={`text-xl mb-1 transition-transform duration-300 ${location.pathname === "/wishlist" ? "scale-110 text-red-400" : ""}`} />
        <span className="text-[10px] font-bold tracking-tight uppercase">Wishlist</span>
        {wishlistCount > 0 && (
          <span className="absolute top-1 right-2 bg-red-400 text-white text-[8px] font-bold w-4 h-4 flex items-center justify-center rounded-full ring-2 ring-white">
            {wishlistCount}
          </span>
        )}
      </button>

      {/* CART */}
      <button
        onClick={() => navigate("/cart")}
        className={`flex flex-col items-center justify-center w-16 py-1 rounded-full transition-all duration-300 relative ${location.pathname === "/cart" ? "bg-pastel-blue/30 text-gray-900" : "text-gray-400 hover:text-gray-600"
          }`}
      >
        <FaShoppingCart className={`text-xl mb-1 transition-transform duration-300 ${location.pathname === "/cart" ? "scale-110 text-blue-400" : ""}`} />
        <span className="text-[10px] font-bold tracking-tight uppercase">Cart</span>
        {cartCount > 0 && (
          <span className="absolute top-1 right-2 bg-blue-400 text-white text-[8px] font-bold w-4 h-4 flex items-center justify-center rounded-full ring-2 ring-white">
            {cartCount}
          </span>
        )}
      </button>

      {/* ACCOUNT */}
      <div
        ref={accountRef}
        className="relative flex flex-col items-center"
      >
        <button
          onClick={() => {
            setOpenAccount((prev) => !prev);
            setOpenUserMenu(false);
          }}
          className={`flex flex-col items-center justify-center w-16 py-1 rounded-full transition-all duration-300 ${location.pathname.startsWith("/account")
            ? "bg-pastel-lavender/40 text-gray-900"
            : "text-gray-400 hover:text-gray-600"
            }`}
        >
          <FaUser className={`text-xl mb-1 transition-transform duration-300 ${location.pathname.startsWith("/account") ? "scale-110" : ""}`} />
          <span className="text-[10px] font-bold tracking-tight uppercase">Account</span>
        </button>

        {/* ACCOUNT DROPDOWN */}
        <div
          className={`
            absolute bottom-20 right-0 w-48 bg-white/95 backdrop-blur-lg border border-pastel-lavender/50 rounded-2xl shadow-xl py-2
            transform transition-all duration-300 ease-out
            ${openAccount
              ? "opacity-100 translate-y-0 scale-100 pointer-events-auto"
              : "opacity-0 translate-y-4 scale-90 pointer-events-none"
            }
          `}
        >
          <div className="px-5 py-3 text-gray-400 text-[10px] font-bold uppercase tracking-widest border-b border-pastel-lavender/20 mb-1">
            Menu
          </div>

          <button
            onClick={() => {
              navigate("/account/orders");
              setOpenAccount(false);
            }}
            className="w-full text-left px-5 py-3 text-sm font-medium text-gray-700 hover:bg-pastel-lavender/20 active:bg-pastel-lavender/30 transition-colors"
          >
            Your Orders
          </button>

          <button
            onClick={() => {
              navigate("/account/addresses");
              setOpenAccount(false);
            }}
            className="w-full text-left px-5 py-3 text-sm font-medium text-gray-700 hover:bg-pastel-lavender/20 active:bg-pastel-lavender/30 transition-colors"
          >
            Your Addresses
          </button>

          <button
            onClick={() => {
              navigate("/account/profile");
              setOpenAccount(false);
            }}
            className="w-full text-left px-5 py-3 text-sm font-medium text-gray-700 hover:bg-pastel-lavender/20 active:bg-pastel-lavender/30 transition-colors"
          >
            Your Account
          </button>

          <div className="h-px bg-pastel-lavender/30 mx-4 my-1" />

          {/* ✅ LOGOUT */}
          <button
            onClick={() => {
              localStorage.removeItem("token");
              setOpenAccount(false);
              navigate("/login");
            }}
            className="w-full text-left px-5 py-3 text-sm font-bold text-red-500 hover:bg-red-50 active:bg-red-100 transition-colors"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}

export default BottomNav;