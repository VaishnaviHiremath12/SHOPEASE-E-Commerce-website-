import { FaUser, FaHeart, FaShoppingCart, FaHome } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import Logo from "./Logo";

function Navbar({
  category,
  setCategory,
  subcategory,
  setSubcategory,
  search,
  setSearch,
  cart = [],
  wishlist = [],
  hideSearch = false,
  hideCategory = false,
  isAdmin = false,
}) {
  const navigate = useNavigate();
  const [openAccount, setOpenAccount] = useState(false);
  const [openUserMenu, setOpenUserMenu] = useState(false);
  const accountRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (accountRef.current && !accountRef.current.contains(event.target)) {
        setOpenAccount(false);
        setOpenUserMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = wishlist.length;

  const token = localStorage.getItem("token");
  let email = "";
  if (token) {
    try {
      email = JSON.parse(atob(token.split(".")[1])).sub;
    } catch { }
  }

  return (
    <>
      {/* 🌫️ SLEEK DARK GRADIENT NAVBAR */}
      <nav
        className="
          fixed top-0 left-0 w-full z-50 px-8 py-2.5
          bg-gradient-to-r from-gray-900 via-gray-800 to-gray-700
          border-b border-white/10
          transition-all duration-500
          shadow-2xl
        "
      >
        {/* 🔹 TOP ROW */}
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-12">

          {/* BRAND WITH LOGO */}
          <div
            className="flex items-center gap-4 cursor-pointer group"
            onClick={() => navigate(isAdmin ? "/admin" : "/home")}
          >
            {/* Logo with hover animation */}
            <div className="transform transition-transform duration-700 group-hover:rotate-[360deg] group-hover:scale-110">
              <Logo className="w-10 h-10" />
            </div>

            {/* Brand Name */}
            <h1 className="text-2xl font-black text-white tracking-[-0.05em] uppercase">
              SHOPEASE
            </h1>
          </div>

          {/* 🔍 SEARCH — DESKTOP ONLY */}
          {!hideSearch && (
            <div className="hidden lg:flex flex-1 justify-center max-w-2xl px-12">
              <div className="relative w-full group">
                <input
                  type="text"
                  placeholder="Discover exclusive collections..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="
                    w-full
                    rounded-2xl px-8 py-1.5 text-sm
                    bg-white/10 text-white
                    border border-white/5
                    placeholder-gray-400
                    transition-all duration-500
                    focus:outline-none focus:ring-4 focus:ring-white/10 focus:bg-white/20
                    group-hover:bg-white/15
                    shadow-sm
                  "
                />
                <div className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-white transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                </div>
              </div>
            </div>
          )}


          {/* DESKTOP ICONS */}
          <div className="hidden sm:flex items-center gap-10 text-xl text-gray-300 relative">
            {isAdmin ? (
              // 🛡️ ADMIN CONTROLS
              <div className="flex items-center gap-4">
                <button
                  onClick={() => navigate("/admin/add-product")}
                  className="bg-white text-gray-900 px-5 py-2 rounded-full text-sm font-bold hover:bg-gray-200 transition-colors shadow-lg"
                >
                  + Add Product
                </button>
                <button
                  onClick={() => {
                    localStorage.removeItem("token");
                    navigate("/login");
                  }}
                  className="bg-red-500/10 text-red-500 border border-red-500/20 px-5 py-2 rounded-full text-sm font-bold hover:bg-red-500 hover:text-white transition-all"
                >
                  Logout
                </button>
              </div>
            ) : (
              // 👤 USER ICONS
              <>
                <div
                  className="p-2.5 rounded-full hover:bg-white/10 transition-all cursor-pointer hover:scale-110 active:scale-90"
                  onClick={() => navigate("/home")}
                >
                  <FaHome className="hover:text-white" />
                </div>

                {/* ❤️ WISHLIST */}
                <div
                  className="relative p-2.5 rounded-full hover:bg-red-400/10 transition-all cursor-pointer hover:scale-110 active:scale-90 group"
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
                  className="relative p-2.5 rounded-full hover:bg-blue-400/10 transition-all cursor-pointer hover:scale-110 active:scale-90 group"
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
                <div className="relative" ref={accountRef}>
                  <div
                    className={`p-2.5 rounded-full transition-all cursor-pointer hover:scale-110 active:scale-90 ${openAccount ? 'bg-white/20 text-white' : 'hover:bg-white/10'}`}
                    onClick={() => {
                      setOpenAccount(!openAccount);
                      setOpenUserMenu(false);
                    }}
                  >
                    <FaUser />
                  </div>

                  {openAccount && (
                    <div className="absolute right-0 mt-6 w-60 bg-gray-900/95 backdrop-blur-2xl border border-white/10 rounded-none shadow-2xl py-3 text-sm text-gray-300 animate-slideUp overflow-hidden">
                      <div className="px-6 py-4 border-b border-white/5 mb-2">
                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Signed in as</p>
                        <p className="font-black text-white truncate">{email}</p>
                      </div>

                      <button
                        onClick={() => {
                          navigate("/account/orders");
                          setOpenAccount(false);
                        }}
                        className="w-full text-left px-6 py-3.5 font-bold uppercase tracking-widest text-[10px] text-gray-400 hover:bg-white/10 hover:text-white transition-all"
                      >
                        Your Orders
                      </button>

                      <button
                        onClick={() => {
                          navigate("/account/addresses");
                          setOpenAccount(false);
                        }}
                        className="w-full text-left px-6 py-3.5 font-bold uppercase tracking-widest text-[10px] text-gray-400 hover:bg-white/10 hover:text-white transition-all"
                      >
                        Your Addresses
                      </button>

                      <div className="h-px bg-white/5 mx-6 my-2" />

                      {/* YOUR ACCOUNT */}
                      <div
                        className="relative"
                        onMouseEnter={() => setOpenUserMenu(true)}
                        onMouseLeave={() => setOpenUserMenu(false)}
                        onClick={() => {
                          navigate("/account/profile");
                          setOpenAccount(false);
                        }}
                      >
                        <div className="px-6 py-3.5 font-bold uppercase tracking-widest text-[10px] text-gray-400 hover:bg-white/10 hover:text-white cursor-pointer flex justify-between items-center transition-all">
                          Profile Settings
                          <span className="text-[8px] opacity-30">▶</span>
                        </div>

                        {openUserMenu && (
                          <div className="absolute top-0 right-full mr-3 w-64 bg-gray-800 border border-white/10 rounded-none shadow-2xl py-3 animate-fadeIn">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                localStorage.removeItem("token");
                                setOpenAccount(false);
                                setOpenUserMenu(false);
                                navigate("/login");
                              }}
                              className="w-full text-left px-6 py-4 text-red-400 font-black uppercase tracking-widest text-[10px] hover:bg-red-500/10 transition-all"
                            >
                              Logout from Session
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        {/* 🔍 SEARCH — MOBILE ONLY */}
        {!hideSearch && (
          <div className="lg:hidden mt-3 px-4 pb-2 w-full">
            <div className="relative w-full group">
              <input
                type="text"
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="
                    w-full
                    rounded-2xl px-4 py-1.5 text-sm
                    bg-white/10 text-white
                    border border-white/5
                    placeholder-gray-400
                    transition-all duration-500
                    focus:outline-none focus:ring-2 focus:ring-white/10 focus:bg-white/20
                    shadow-sm
                  "
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              </div>
            </div>
          </div>
        )
        }
      </nav >

      {/* 🏷️ CENTERED CATEGORY BAR — HOME PAGE ONLY */}
      {!hideCategory && (
        <div
          className={`fixed left-0 w-full z-40 px-8 py-1.5 bg-white/90 backdrop-blur-xl border-b border-gray-100 animate-fadeIn ${!hideSearch ? "top-[115px]" : "top-[60px] lg:top-[55px]"
            } lg:top-[55px]`}
        >
          <div className="max-w-7xl mx-auto flex justify-center">
            <div className="flex items-center gap-8">
              {["ALL", "MEN", "WOMEN"].map((cat) => {
                const subCategories = {
                  WOMEN: ["Indian", "Western", "Makeup", "Footware", "Handbags"],
                  MEN: ["Topware", "Bottomware", "Footware", "Fashion Accessories", "Sports and Active Wear"]
                };

                return (
                  <div key={cat} className="relative group">
                    <button
                      onClick={() => {
                        setCategory(cat);
                        // Reset subcategory when main category is clicked
                        if (setSubcategory) setSubcategory(null);
                        if (isAdmin) {
                          navigate("/admin");
                        } else {
                          navigate("/home");
                        }
                      }}
                      className={`
                        text-[11px] font-black tracking-[0.25em] transition-all duration-300 relative py-3
                        ${category === cat
                          ? "text-gray-900"
                          : "text-gray-400 hover:text-gray-900"
                        }
                      `}
                    >
                      {cat}
                      {category === cat && (
                        <span className="absolute bottom-1 left-0 w-full h-0.5 bg-gray-900 rounded-full" />
                      )}
                    </button>

                    {/* 🔽 SUB-CATEGORIES DROPDOWN */}
                    {subCategories[cat] && (
                      <div
                        className="
                          absolute top-full left-1/2 -translate-x-1/2 pt-2
                          opacity-0 invisible group-hover:opacity-100 group-hover:visible
                          transition-all duration-300 transform origin-top
                        "
                      >
                        <div className="w-56 bg-white border border-gray-100 shadow-xl rounded-xl overflow-hidden p-2 flex flex-col gap-1">
                          {subCategories[cat].map((sub) => (
                            <button
                              key={sub}
                              className="text-left px-4 py-2.5 text-[10px] font-black uppercase tracking-widest text-gray-500 hover:bg-gray-50 hover:text-gray-900 rounded-lg transition-colors"
                              onClick={(e) => {
                                e.stopPropagation();
                                setCategory(cat);
                                if (setSubcategory) setSubcategory(sub);
                                if (isAdmin) {
                                  navigate("/admin");
                                } else {
                                  navigate("/home");
                                }
                              }}
                            >
                              {sub}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Navbar;