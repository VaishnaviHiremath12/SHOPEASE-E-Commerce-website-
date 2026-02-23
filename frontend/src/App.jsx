import {
  Routes,
  Route,
  useNavigate,
} from "react-router-dom";
import { useState, useEffect, useRef } from "react";

import Navbar from "./components/Navbar";
import BottomNav from "./components/BottomNav";
import ProductDetails from "./components/ProductDetails";
import ScrollToTop from "./components/ScrollToTop";
import Toast from "./components/Toast";

import Home from "./pages/Home";
import WishlistPage from "./pages/WishlistPage";
import CartPage from "./pages/CartPage";
import Register from "./pages/Register";
import Login from "./pages/Login";

import AccountHome from "./pages/AccountHome";
import AccountPage from "./pages/AccountPage";
import AddressPage from "./pages/AddressPage";
import AddAddress from "./pages/AddAddress";
import ProfilePage from "./pages/ProfilePage";
import CheckoutPage from "./pages/CheckoutPage";
import AdminDashboard from "./pages/AdminDashboard";
import AddProduct from "./pages/AddProduct";

const getToken = () => localStorage.getItem("token");

/* ================= USER SCOPED STORAGE KEY ================= */
const getUserKey = (prefix) => {
  const token = localStorage.getItem("token");
  if (!token) return null;

  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return `${prefix}_${payload.sub}`; // sub = email
  } catch {
    return null;
  }
};

/* ================= AUTH GUARD (UNCHANGED) ================= */
function RequireAuth({ children }) {
  const navigate = useNavigate();

  useEffect(() => {
    if (!getToken()) {
      navigate("/login");
    }
  }, [navigate]);

  return children;
}

function App() {
  const navigate = useNavigate();

  const [category, setCategory] = useState("ALL");
  const [subcategory, setSubcategory] = useState(null);
  const [search, setSearch] = useState("");

  const [products, setProducts] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [cart, setCart] = useState([]);
  const [toast, setToast] = useState({ show: false, message: "", type: "success" });

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
  };

  const closeToast = () => {
    setToast({ ...toast, show: false });
  };

  const cartHydrated = useRef(false);
  const wishlistHydrated = useRef(false);

  /* ================= RESET & RE-HYDRATE ON AUTH CHANGE ================= */
  useEffect(() => {
    const token = getToken();

    if (!token) {
      setCart([]);
      setWishlist([]);
      cartHydrated.current = true;
      wishlistHydrated.current = true;
      return;
    }

    // 1. Fetch Wishlist from Backend
    fetch("http://127.0.0.1:8000/wishlist", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (res.status === 401) {
          localStorage.removeItem("token");
          return [];
        }
        return res.json();
      })
      .then((data) => {
        // Map to IDs for simple state management in UI
        const ids = Array.isArray(data) ? data.map((item) => item.product.id) : [];
        setWishlist(ids);
        wishlistHydrated.current = true;
      })
      .catch((err) => {
        console.error("Wishlist Sync Failed:", err);
        setWishlist([]);
        wishlistHydrated.current = true;
      });

    // 2. Fetch Cart from Backend
    fetch("http://127.0.0.1:8000/cart", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (res.status === 401) {
          localStorage.removeItem("token");
          return [];
        }
        return res.json();
      })
      .then((data) => {
        const items = Array.isArray(data) ? data.map((item) => ({
          ...item.product,
          quantity: item.quantity,
          size: item.size
        })) : [];
        setCart(items);
        cartHydrated.current = true;
      })
      .catch((err) => {
        console.error("Cart Sync Failed:", err);
        setCart([]);
        cartHydrated.current = true;
      });

  }, [getToken()]);

  /* ================= PRODUCTS ================= */
  const fetchProducts = () => {
    fetch("http://127.0.0.1:8000/products")
      .then((res) => res.json())
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch(console.error);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  /* ================= SAVE CART (USER SCOPED) ================= */
  useEffect(() => {
    if (!cartHydrated.current) return;
    const key = getUserKey("cart");
    if (!key) return;

    localStorage.setItem(key, JSON.stringify(cart));
  }, [cart]);

  /* ================= SAVE WISHLIST (USER SCOPED) ================= */
  useEffect(() => {
    if (!wishlistHydrated.current) return;
    const key = getUserKey("wishlist");
    if (!key) return;

    localStorage.setItem(key, JSON.stringify(wishlist));
  }, [wishlist]);

  /* ================= ❤️ WISHLIST (UNCHANGED LOGIC) ================= */
  const toggleWishlist = async (productId) => {
    const token = getToken();

    if (!token) {
      showToast("Please login to add products to your wishlist", "error");
      navigate("/login");
      return false;
    }

    if (wishlist.includes(productId)) {
      // 1. Remove from Backend
      await fetch(`http://127.0.0.1:8000/wishlist/${productId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      // 2. Update State
      setWishlist((prev) => prev.filter((id) => id !== productId));
      showToast("Removed from wishlist 💔", "success");
    } else {
      // 1. Add to Backend
      await fetch("http://127.0.0.1:8000/wishlist", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ product_id: productId }),
      });
      // 2. Update State
      setWishlist((prev) => [...prev, productId]);
      showToast("Added to wishlist ❤️", "success");
    }

    return true;
  };

  /* ================= ADD TO CART (UNCHANGED LOGIC) ================= */
  const addToCart = async (product, size) => {
    const token = getToken();

    if (!token) {
      showToast("Please login to add to cart 🛒", "error");
      navigate("/login");
      return false;
    }

    if (!size) {
      navigate(`/product/${product.id}`);
      return false;
    }

    // 1. Sync with Backend
    try {
      const res = await fetch("http://127.0.0.1:8000/cart", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          product_id: product.id,
          quantity: 1,
          size: size,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        showToast(errorData.detail || "Failed to add to cart", "error");
        return false;
      }

      // 2. Update Local State (Only if backend success)
      setCart((prev) => {
        const exists = prev.find(
          (p) => p.id === product.id && p.size === size
        );

        if (exists) {
          return prev.map((p) =>
            p.id === product.id && p.size === size
              ? { ...p, quantity: p.quantity + 1 }
              : p
          );
        }

        return [...prev, { ...product, size, quantity: 1 }];
      });

      showToast("Added to your bag", "success");
      return true;

    } catch (err) {
      console.error("Cart Sync Failed:", err);
      showToast("Network error. Please try again.", "error");
      return false;
    }
  };

  return (
    <>
      <ScrollToTop />
      {toast.show && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={closeToast}
        />
      )}

      <Routes>
        <Route path="/" element={<Login showToast={showToast} />} />
        <Route path="/register" element={<Register showToast={showToast} />} />
        <Route path="/login" element={<Login showToast={showToast} />} />

        {/* HOME */}
        <Route
          path="/home"
          element={
            <>
              <Navbar
                category={category}
                setCategory={setCategory}
                subcategory={subcategory}
                setSubcategory={setSubcategory}
                search={search}
                setSearch={setSearch}
                cart={cart}
                wishlist={wishlist}
              />
              <main className="pt-[180px] lg:pt-[160px] pb-20">
                <Home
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
              </main>
              <BottomNav cart={cart} wishlist={wishlist} />
            </>
          }
        />

        {/* PRODUCT DETAILS */}
        <Route
          path="/product/:id"
          element={
            <>
              <Navbar hideSearch hideCategory cart={cart} wishlist={wishlist} />
              <main className="pt-[80px] pb-20">
                <ProductDetails
                  products={products}
                  cart={cart}
                  wishlist={wishlist}
                  toggleWishlist={toggleWishlist}
                  addToCart={addToCart}
                  showToast={showToast}
                />
              </main>
              <BottomNav cart={cart} wishlist={wishlist} />
            </>
          }
        />

        {/* WISHLIST */}
        <Route
          path="/wishlist"
          element={
            <>
              <Navbar hideSearch hideCategory cart={cart} wishlist={wishlist} />
              <main className="pt-[80px] pb-20">
                <WishlistPage
                  wishlist={wishlist}
                  setWishlist={setWishlist}
                  products={products}
                  toggleWishlist={toggleWishlist}
                  addToCart={addToCart}
                  search={search}
                />
              </main>
              <BottomNav cart={cart} wishlist={wishlist} />
            </>
          }
        />

        {/* CART */}
        <Route
          path="/cart"
          element={
            <>
              <Navbar hideSearch hideCategory cart={cart} wishlist={wishlist} />
              <main className="pt-[80px] pb-20">
                <CartPage cart={cart} setCart={setCart} search={search} showToast={showToast} />
              </main>
              <BottomNav cart={cart} wishlist={wishlist} />
            </>
          }
        />

        {/* PROTECTED ROUTES */}
        <Route
          path="/account"
          element={
            <RequireAuth>
              <>
                <Navbar hideSearch hideCategory cart={cart} wishlist={wishlist} />
                <main className="pt-[65px] pb-20">
                  <AccountHome />
                </main>
                <BottomNav cart={cart} wishlist={wishlist} />
              </>
            </RequireAuth>
          }
        />

        <Route
          path="/account/profile"
          element={
            <RequireAuth>
              <>
                <Navbar hideSearch hideCategory cart={cart} wishlist={wishlist} />
                <main className="pt-[65px] pb-20">
                  <ProfilePage showToast={showToast} />
                </main>
                <BottomNav cart={cart} wishlist={wishlist} />
              </>
            </RequireAuth>
          }
        />

        <Route
          path="/account/orders"
          element={
            <RequireAuth>
              <>
                <Navbar hideSearch hideCategory cart={cart} wishlist={wishlist} />
                <main className="pt-[65px] pb-20">
                  <AccountPage showToast={showToast} />
                </main>
                <BottomNav cart={cart} wishlist={wishlist} />
              </>
            </RequireAuth>
          }
        />

        <Route
          path="/account/addresses"
          element={
            <RequireAuth>
              <>
                <Navbar hideSearch hideCategory cart={cart} wishlist={wishlist} />
                <main className="pt-[65px] pb-20">
                  <AddressPage showToast={showToast} />
                </main>
                <BottomNav cart={cart} wishlist={wishlist} />
              </>
            </RequireAuth>
          }
        />

        <Route
          path="/account/addresses/add"
          element={
            <RequireAuth>
              <>
                <Navbar hideSearch hideCategory cart={cart} wishlist={wishlist} />
                <main className="pt-[65px] pb-20">
                  <AddAddress showToast={showToast} />
                </main>
                <BottomNav cart={cart} wishlist={wishlist} />
              </>
            </RequireAuth>
          }
        />

        <Route
          path="/checkout"
          element={
            <RequireAuth>
              <CheckoutPage
                cart={cart}
                setCart={setCart}
                wishlist={wishlist}
                showToast={showToast}
                refreshProducts={fetchProducts}
              />
            </RequireAuth>
          }
        />

        {/* ADMIN ROUTES */}
        <Route
          path="/admin"
          element={
            <AdminDashboard
              products={products}
              cart={cart}
              wishlist={wishlist}
              refreshProducts={fetchProducts}
              showToast={showToast}
            />
          }
        />
        <Route path="/admin/add-product" element={<AddProduct cart={cart} wishlist={wishlist} refreshProducts={fetchProducts} showToast={showToast} />} />
        <Route path="/admin/edit-product/:id" element={<AddProduct cart={cart} wishlist={wishlist} refreshProducts={fetchProducts} showToast={showToast} />} />
      </Routes>
    </>
  );
}

export default App;