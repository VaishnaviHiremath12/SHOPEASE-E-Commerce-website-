import { FaTrash, FaEdit } from "react-icons/fa";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import BottomNav from "../components/BottomNav";

function AdminDashboard({ products, wishlist, cart, refreshProducts, showToast }) {
    const navigate = useNavigate();
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("ALL");
    const [subcategory, setSubcategory] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            navigate("/login");
            return;
        }
        const payload = JSON.parse(atob(token.split(".")[1]));
        if (payload.role !== "admin") {
            navigate("/home");
        }
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/login");
    };

    const handleDelete = async (id, e) => {
        e.stopPropagation();
        if (!window.confirm("Are you sure you want to delete this product?")) return;

        const token = localStorage.getItem("token");
        try {
            const res = await fetch(`http://127.0.0.1:8000/products/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
            });

            if (res.ok) {
                if (showToast) showToast("Product deleted successfully", "success");
                else alert("Product deleted successfully");
                if (refreshProducts) refreshProducts();
            } else {
                const data = await res.json();
                const msg = data.detail || "Failed to delete product";
                if (showToast) showToast(msg, "error");
                else alert(msg);
            }
        } catch (err) {
            console.error(err);
            if (showToast) showToast("Error deleting product", "error");
            else alert("Error deleting product");
        }
    };

    return (
        <div className="w-full min-h-screen bg-gray-50 pb-20">
            <Navbar
                category={category}
                setCategory={setCategory}
                subcategory={subcategory}
                setSubcategory={setSubcategory}
                search={search}
                setSearch={setSearch}
                cart={cart}
                wishlist={wishlist}
                isAdmin={true}
            />

            <main className="pt-[200px] lg:pt-[160px] max-w-7xl mx-auto px-6 pb-24 lg:pb-0">
                <div className="mb-8">
                    <h2 className="text-3xl font-bold text-gray-900">Explore Products</h2>
                    <p className="text-gray-500 mt-2">Manage your inventory and store products.</p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {products
                        .filter((p) => category === "ALL" || p.category.toUpperCase() === category)
                        .filter((p) => !subcategory || p.subcategory?.toLowerCase() === subcategory.toLowerCase())
                        .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
                        .map((product) => (
                            <div key={product.id} className="bg-white border rounded-xl overflow-hidden shadow-sm relative group">
                                <img
                                    src={`http://127.0.0.1:8000${product.image}`}
                                    alt={product.name}
                                    className="w-full h-64 object-contain p-4"
                                />
                                <div className="p-4">
                                    <h4 className="font-semibold text-lg truncate">{product.name}</h4>
                                    <p className="text-gray-500 text-sm mb-1">{product.category}</p>

                                    {/* STOCK SUMMARY */}
                                    <div className="mb-3">
                                        {(() => {
                                            try {
                                                const stock = JSON.parse(product.count_in_stock || '{}');
                                                const total = Object.values(stock).reduce((a, b) => a + Number(b), 0);
                                                return (
                                                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${total > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                        {total > 0 ? `In Stock: ${total}` : 'Out of Stock'}
                                                    </span>
                                                );
                                            } catch (e) {
                                                return <span className="text-xs text-gray-400">Stock: N/A</span>;
                                            }
                                        })()}
                                    </div>

                                    <div className="flex justify-between items-center">
                                        <p className="font-bold text-xl">₹{product.price}</p>

                                        {/* 🛠️ EDIT & DELETE ACTIONS */}
                                        <div className="flex gap-3">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    navigate(`/admin/edit-product/${product.id}`);
                                                }}
                                                className="text-gray-400 hover:text-blue-600 transition-colors"
                                                title="Edit Product"
                                            >
                                                <FaEdit size={18} />
                                            </button>
                                            <button
                                                onClick={(e) => handleDelete(product.id, e)}
                                                className="text-gray-400 hover:text-red-500 transition-colors"
                                                title="Delete Product"
                                            >
                                                <FaTrash size={18} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                </div>
            </main>

            {/* DESKTOP BOTTOM NAV */}
            <div className="hidden lg:block">
                <BottomNav cart={cart} wishlist={wishlist} />
            </div>

            {/* 📱 MOBILE ADMIN BOTTOM BAR */}
            <div className="lg:hidden fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 p-4 flex gap-4 z-50">
                <button
                    onClick={() => navigate("/admin/add-product")}
                    className="flex-1 bg-black text-white py-3 rounded-full font-bold text-sm shadow-lg"
                >
                    + Add Product
                </button>
                <button
                    onClick={handleLogout}
                    className="flex-1 bg-red-50 text-red-500 border border-red-100 py-3 rounded-full font-bold text-sm"
                >
                    Logout
                </button>
            </div>
        </div>
    );
}

export default AdminDashboard;
