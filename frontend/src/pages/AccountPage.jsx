import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import StarRating from "../components/StarRating";
import { generatePDFInvoice } from "../utils/invoiceUtils";

const getToken = () => localStorage.getItem("token");

function AccountPage({ showToast }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [orders, setOrders] = useState([]);

  // Cancel Order State
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelLoading, setCancelLoading] = useState(false);

  const handleCancelOrder = async () => {
    if (!cancelReason) {
      if (showToast) showToast("Please provide a reason", "error");
      return;
    }
    setCancelLoading(true);
    const token = getToken();
    try {
      const res = await fetch(`http://127.0.0.1:8000/orders/${selectedOrder}/cancel`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ reason: cancelReason }),
      });
      const data = await res.json();
      if (res.ok) {
        if (showToast) showToast("Order cancelled successfully", "success");
        setShowCancelModal(false);
        setCancelReason("");
        // Auto refresh to update stocks globally
        setTimeout(() => {
          window.location.reload();
        }, 500);
      } else {
        if (showToast) showToast(data.detail || "Failed to cancel order", "error");
      }
    } catch (err) {
      if (showToast) showToast("Something went wrong", "error");
    } finally {
      setCancelLoading(false);
    }
  };

  useEffect(() => {
    const token = getToken();
    if (!token) {
      navigate("/login");
      return;
    }

    const payload = JSON.parse(atob(token.split(".")[1]));
    setEmail(payload.sub);

    const loadOrders = async () => {
      try {
        // 🔹 Fetch orders
        const ordersRes = await fetch("http://127.0.0.1:8000/orders", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const ordersData = await ordersRes.json();

        // 🔹 Fetch products (for image)
        const productsRes = await fetch("http://127.0.0.1:8000/products");
        const productsData = await productsRes.json();

        // 🔹 Fetch addresses
        const addressRes = await fetch("http://127.0.0.1:8000/addresses", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const addressesData = await addressRes.json();

        // Safe Arrays
        const safeOrders = Array.isArray(ordersData) ? ordersData : [];
        const safeProducts = Array.isArray(productsData) ? productsData : [];
        const safeAddresses = Array.isArray(addressesData) ? addressesData : [];

        console.log("Orders:", safeOrders);

        // 🔹 Merge image + address into orders
        const enrichedOrders = safeOrders.map((order) => ({
          ...order,
          address: safeAddresses.find((addr) => addr.id === order.address_id) || order.address || null,
          items: Array.isArray(order.items) ? order.items.map((item) => {
            const product = safeProducts.find((p) => p.id == item.product_id);
            return {
              ...item,
              image: product?.image || null,
              price: product?.price || 0,
              product_name: product?.name || item.product_name || "Product",
            };
          }) : [],
        }));

        setOrders(enrichedOrders);
      } catch (err) {
        console.error("Failed to load orders:", err);
        setOrders([]);
      }
    };

    loadOrders();
  }, [navigate]);

  // ✅ LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-pastel-white/50 pb-20 px-6 font-sans antialiased pt-6">

      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-xl font-bold text-gray-900 uppercase tracking-wide">My Orders</h2>
          <span className="text-xs font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
            {orders.length} Orders
          </span>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-20 bg-white border border-dashed border-gray-200">
            <div className="text-4xl mb-4">📦</div>
            <p className="text-gray-400 text-sm font-medium">No orders placed yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="bg-white border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow"
              >
                {/* ORDER HEADER - COMPACT */}
                <div className="flex justify-between items-start border-b border-gray-100 pb-4 mb-4">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="text-sm font-bold text-gray-900">Order #{order.user_specific_id || order.id}</span>
                      {order.status && order.status !== 'pending' && (
                        <span className={`
                          text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded
                          ${order.status === 'cancelled' ? 'bg-red-50 text-red-600' :
                            order.status === 'delivered' ? 'bg-green-50 text-green-600' :
                              'bg-blue-50 text-blue-600'}
                        `}>
                          {order.status}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 font-medium">
                      Placed on {new Date(order.created_at).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                  <div className="text-right flex flex-col items-end gap-2">
                    <p className="text-sm font-bold text-gray-900">₹{order.total_amount}</p>

                    <div className="flex gap-2">
                      <button
                        onClick={() => generatePDFInvoice(order)}
                        className="text-[10px] font-bold text-indigo-500 hover:text-indigo-700 uppercase tracking-widest border border-indigo-100 px-2 py-1 rounded hover:bg-indigo-50 transition-colors"
                      >
                        Invoice
                      </button>

                      {(order.status === 'pending' || !order.status) && (
                        <button
                          onClick={() => {
                            setSelectedOrder(order.id);
                            setShowCancelModal(true);
                          }}
                          className="text-[10px] font-bold text-red-500 hover:text-red-700 uppercase tracking-widest border border-red-100 px-2 py-1 rounded hover:bg-red-50 transition-colors"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* ORDER ITEMS - COMPACT LIST */}
                <div className="space-y-4">
                  {order.items.map((item, i) => (
                    <div key={i} className="flex gap-4 items-start">
                      {/* IMAGE */}
                      <div className="w-16 h-16 bg-gray-50 border border-gray-100 rounded p-1 flex items-center justify-center shrink-0">
                        {item.image ? (
                          <img
                            src={`http://127.0.0.1:8000${item.image}`}
                            alt={item.product_name}
                            className="w-full h-full object-contain mix-blend-multiply"
                          />
                        ) : (
                          <span className="text-xl">🎁</span>
                        )}
                      </div>

                      {/* DETAILS */}
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start">
                          <h4 className="text-sm font-bold text-gray-900 truncate pr-2" title={item.product_name}>
                            {item.product_name}
                          </h4>
                          {item.size && (
                            <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded uppercase">
                              Size: {item.size}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 font-medium mt-0.5">Qty: {item.quantity}</p>

                        {/* RATING */}
                        <div className="mt-2">
                          <StarRating
                            orderId={order.id}
                            productId={item.product_id}
                            showToast={showToast}
                            size={14}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* ADDRESS - VERY COMPACT */}
                <div className="mt-4 pt-3 border-t border-gray-50 flex items-center gap-2 text-xs text-gray-400">
                  <span className="font-bold uppercase tracking-widest">Delivered to:</span>
                  <span className="font-medium text-gray-600 truncate">
                    {order.address ? `${order.address.address_line}, ${order.address.city}` : "Address not available"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CANCEL ORDER MODAL */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[32px] p-6 w-full max-w-sm shadow-2xl relative animate-slideUp">
            <button
              onClick={() => setShowCancelModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-900 transition-colors"
            >
              ✕
            </button>
            <h2 className="text-2xl font-black text-gray-900 mb-2 text-center">Cancel Order</h2>
            <p className="text-gray-400 text-xs mb-6 text-center font-medium">Please tell us why you are cancelling.</p>

            <textarea
              className="w-full h-24 rounded-xl p-4 text-sm bg-pastel-grey/30 border border-transparent focus:outline-none focus:ring-2 focus:ring-pastel-lavender focus:bg-white transition-all mb-4 resize-none"
              placeholder="Reason for cancellation..."
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
            />

            <button
              onClick={handleCancelOrder}
              disabled={cancelLoading}
              className="w-full py-3 bg-red-500 text-white rounded-full font-bold text-sm tracking-wide transition-all hover:bg-red-600 shadow-xl shadow-red-500/20 disabled:opacity-50"
            >
              {cancelLoading ? "Cancelling..." : "Confirm Cancellation"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AccountPage;