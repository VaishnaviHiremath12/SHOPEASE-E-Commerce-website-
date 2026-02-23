import { useEffect, useState } from "react";
import { getToken } from "../utils/auth";
import { useNavigate } from "react-router-dom";
import {
  FaHeart,
  FaShoppingCart,
  FaUser,
  FaHome,
} from "react-icons/fa";
import Logo from "../components/Logo";
import BottomNav from "../components/BottomNav";
import Navbar from "../components/Navbar";


function CheckoutPage({ cart = [], setCart, wishlist = [], showToast, refreshProducts }) {
  const [address, setAddress] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();



  // LOAD ADDRESS
  useEffect(() => {
    const loadAddress = async () => {
      const token = getToken();
      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const res = await fetch("http://127.0.0.1:8000/addresses", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setAddress(data.find((a) => a.is_default === 1) || null);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadAddress();
  }, [navigate]);

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const placeOrder = async () => {
    if (cart.length === 0) {
      if (showToast) showToast("Cart is empty", "error");
      else alert("Cart is empty");
      return;
    }

    if (!address) {
      if (showToast) showToast("Please add a delivery address", "error");
      else alert("Please add a delivery address");
      return;
    }

    const token = getToken();
    if (!token) {
      navigate("/login");
      return;
    }

    const res = await fetch("http://127.0.0.1:8000/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        address_id: address.id,
        items: cart.map((item) => ({
          product_id: item.id,
          quantity: item.quantity,
          size: item.size || null,
        })),
      }),
    });

    if (res.ok) {
      setCart([]);
      localStorage.removeItem("cart");
      if (refreshProducts) refreshProducts();
      if (showToast) showToast("Order placed successfully 🎉", "success");
      else alert("Order placed successfully 🎉");
      navigate("/home");
    } else {
      const err = await res.json();
      console.error(err);
      if (showToast) showToast(err.detail || "Failed to place order", "error");
      else alert(err.detail || "Failed to place order");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-pastel-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <>
      <Navbar
        cart={cart}
        wishlist={wishlist}
        hideSearch={true}
        hideCategory={true}
      />

      <div className="min-h-screen bg-white pb-10 px-4 font-sans antialiased pt-24">
        <div className="max-w-lg mx-auto bg-white rounded-none p-6 shadow-sm border border-gray-100 animate-slideUp relative overflow-hidden">

          <h2 className="text-2xl font-black text-gray-900 tracking-tight mb-6 relative z-10">Checkout</h2>

          <div className="space-y-6 relative z-10">
            {/* DELIVERY ADDRESS */}
            <div className="bg-gray-50 rounded-none p-4 border border-gray-100">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em]">Delivery Address</h3>
                <button
                  onClick={() => navigate("/account/addresses")}
                  className="text-[10px] font-bold text-gray-900 underline underline-offset-4 decoration-gray-300 decoration-1"
                >
                  Change
                </button>
              </div>

              {address ? (
                <div className="space-y-1">
                  <p className="font-black text-gray-900 text-sm">{address.full_name}</p>
                  <p className="text-gray-500 font-medium text-xs leading-relaxed">{address.address_line}</p>
                  <p className="text-gray-500 font-medium text-xs">
                    {address.city}, {address.state} - {address.pincode}
                  </p>
                </div>
              ) : (
                <div className="text-center py-2">
                  <p className="text-gray-400 font-medium text-xs mb-2">No default address found</p>
                  <button
                    onClick={() => navigate("/account/addresses")}
                    className="text-[10px] font-black text-gray-900 uppercase tracking-widest bg-white px-3 py-1.5 rounded-full border border-gray-200"
                  >
                    Add Address
                  </button>
                </div>
              )}
            </div>

            {/* PAYMENT METHOD */}
            <div className="bg-gray-50 rounded-none p-4 border border-gray-100">
              <h3 className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] mb-3">Payment Method</h3>
              <div className="flex items-center gap-3">
                <div>
                  <p className="font-black text-gray-900 text-sm">Cash on Delivery</p>
                  <p className="text-gray-400 font-medium text-[9px] uppercase tracking-widest">Pay upon delivery</p>
                </div>
              </div>
            </div>

            {/* ORDER TOTAL */}
            <div className="pt-2 space-y-2">
              <div className="flex justify-between text-gray-400 font-black text-[10px] tracking-wide uppercase">
                <span>Shipping</span>
                <span className="text-emerald-600">Free</span>
              </div>
              <div className="flex justify-between items-center py-3 border-t border-gray-100">
                <span className="text-base font-black text-gray-900 tracking-tight">Order Total</span>
                <span className="text-xl font-black text-gray-900 tracking-tight">₹{total}</span>
              </div>
            </div>

            <button
              onClick={placeOrder}
              disabled={cart.length === 0 || !address}
              className="w-full py-3.5 bg-gray-900 text-white rounded-full font-black text-xs uppercase tracking-widest hover:bg-gray-800 hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              PLACE ORDER
            </button>
          </div>
        </div>
      </div>

      <BottomNav cart={cart} wishlist={wishlist} />
    </>
  );
}

export default CheckoutPage;