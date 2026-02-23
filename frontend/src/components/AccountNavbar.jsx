import { FaUser, FaHeart, FaShoppingCart, FaHome } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import Logo from "./Logo";

function AccountNavbar({ cart = [], wishlist = [] }) {
  const navigate = useNavigate();
  const [openAccount, setOpenAccount] = useState(false);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = wishlist.length;

  return (
    <nav
      className="
        fixed top-0 left-0 w-full z-50 px-8 py-3.5
        bg-gradient-to-r from-gray-900 via-gray-800 to-gray-700
        border-b border-white/10
        shadow-2xl
      "
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">

        {/* BRAND WITH LOGO */}
        <div
          className="flex items-center gap-4 cursor-pointer group"
          onClick={() => navigate("/home")}
        >
          <div className="transform transition-transform duration-700 group-hover:rotate-[360deg] group-hover:scale-110">
            <Logo className="w-10 h-10" />
          </div>

          <h1 className="text-2xl font-black text-white tracking-[-0.05em] uppercase">
            SHOPEASE
          </h1>
        </div>

        {/* ICONS (DESKTOP) */}
        <div className="hidden sm:flex items-center gap-10 text-xl text-gray-300 relative">
          <div
            className="p-2.5 rounded-2xl hover:bg-white/10 transition-all cursor-pointer hover:scale-110 active:scale-90"
            onClick={() => navigate("/home")}
          >
            <FaHome className="hover:text-white" />
          </div>

          {/* ❤️ WISHLIST */}
          <div
            className="relative p-2.5 rounded-2xl hover:bg-red-400/10 transition-all cursor-pointer hover:scale-110 active:scale-90 group"
            onClick={() => navigate("/wishlist")}
          >
            <FaHeart className="group-hover:text-red-400 transition-colors" />
            {wishlistCount > 0 && (
              <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-black w-4 h-4 flex items-center justify-center rounded-full ring-2 ring-gray-800">
                {wishlistCount}
              </span>
            )}
          </div>

          {/* 🛒 CART */}
          <div
            className="relative p-2.5 rounded-2xl hover:bg-blue-400/10 transition-all cursor-pointer hover:scale-110 active:scale-90 group"
            onClick={() => navigate("/cart")}
          >
            <FaShoppingCart className="group-hover:text-blue-400 transition-colors" />
            {cartCount > 0 && (
              <span className="absolute top-0 right-0 bg-blue-500 text-white text-[10px] font-black w-4 h-4 flex items-center justify-center rounded-full ring-2 ring-gray-800">
                {cartCount}
              </span>
            )}
          </div>

          {/* ACCOUNT DROPDOWN */}
          <div className="relative">
            <div
              className={`p-2.5 rounded-2xl transition-all cursor-pointer hover:scale-110 active:scale-90 ${openAccount ? 'bg-white/20 text-white' : 'hover:bg-white/10'}`}
              onClick={() => setOpenAccount(!openAccount)}
            >
              <FaUser />
            </div>

            {openAccount && (
              <div className="absolute right-0 mt-6 w-60 bg-gray-900/95 backdrop-blur-2xl border border-white/10 rounded-[30px] shadow-2xl py-3 text-sm text-gray-300 animate-slideUp overflow-hidden">
                <button
                  onClick={() => {
                    navigate("/account/orders");
                    setOpenAccount(false);
                  }}
                  className="w-full text-left px-6 py-4 font-bold uppercase tracking-widest text-[10px] text-gray-400 hover:bg-white/10 hover:text-white transition-all"
                >
                  Your Orders
                </button>

                <div className="h-px bg-white/5 mx-6 my-2" />

                <button
                  onClick={() => {
                    navigate("/account/profile");
                    setOpenAccount(false);
                  }}
                  className="w-full text-left px-6 py-4 font-bold uppercase tracking-widest text-[10px] text-gray-400 hover:bg-white/10 hover:text-white transition-all"
                >
                  Your Account
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default AccountNavbar;