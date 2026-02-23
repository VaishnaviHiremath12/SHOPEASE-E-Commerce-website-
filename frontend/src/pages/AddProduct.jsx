import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import BottomNav from "../components/BottomNav";

function AddProduct({ cart, wishlist, refreshProducts, showToast }) {
    const navigate = useNavigate();
    const { id } = useParams(); // Get product ID from URL if editing
    const isEditMode = Boolean(id);

    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        category: "men",
        subcategory: "",
        price: "",
        description: "",
        image: "", // Store image URL here for edit mode
    });
    const [image, setImage] = useState(null);

    // Dummy state for Navbar
    const [category, setCategory] = useState("ALL");
    const [search, setSearch] = useState("");

    // 📦 STOCK STATE
    const [stock, setStock] = useState({});
    const [sizeInput, setSizeInput] = useState("");
    const [qtyInput, setQtyInput] = useState("");

    const handleAddStock = () => {
        if (!sizeInput || !qtyInput) return;
        setStock({ ...stock, [sizeInput]: parseInt(qtyInput) });
        setSizeInput("");
        setQtyInput("");
    };

    const handleRemoveStock = (size) => {
        const newStock = { ...stock };
        delete newStock[size];
        setStock(newStock);
    };

    // 🛠️ FETCH PRODUCT DETAILS IF EDITING
    useEffect(() => {
        if (isEditMode) {
            fetch(`http://127.0.0.1:8000/products`)
                .then(res => res.json())
                .then(products => {
                    const product = products.find(p => p.id === parseInt(id));
                    if (product) {
                        setFormData({
                            name: product.name,
                            category: product.category?.toLowerCase(),
                            subcategory: product.subcategory || "",
                            price: product.price,
                            description: product.description,
                            image: product.image
                        });
                        // Load Stock
                        try {
                            setStock(JSON.parse(product.count_in_stock || '{}'));
                        } catch (e) {
                            setStock({});
                        }
                    }
                })
                .catch(console.error);
        }
    }, [id, isEditMode]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleImageChange = (e) => {
        setImage(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const token = localStorage.getItem("token");

        try {
            let imageUrl = formData.image;

            // 1. Upload Image (if selected)
            if (image) {
                const imageFormData = new FormData();
                imageFormData.append("file", image);

                const uploadRes = await fetch("http://127.0.0.1:8000/upload-image", {
                    method: "POST",
                    headers: { Authorization: `Bearer ${token}` },
                    body: imageFormData,
                });

                if (!uploadRes.ok) throw new Error("Image upload failed");
                const uploadData = await uploadRes.json();
                imageUrl = uploadData.url;
            } else if (!isEditMode && !imageUrl) {
                throw new Error("Please select an image");
            }

            // 2. Create or Update Product
            const productData = {
                ...formData,
                price: parseInt(formData.price) || 0,
                image: imageUrl,
                count_in_stock: JSON.stringify(stock) // ✅ Send Stock as JSON string
            };

            const url = isEditMode
                ? `http://127.0.0.1:8000/products/${id}`
                : "http://127.0.0.1:8000/products";

            const method = isEditMode ? "PUT" : "POST";

            const res = await fetch(url, {
                method: method,
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(productData),
            });

            const data = await res.json();

            if (!res.ok) {
                console.error("PRODUCT SUBMIT ERROR:", data);
                throw new Error(data.detail || "Operation failed");
            }

            if (refreshProducts) refreshProducts(); // ✅ Refresh product list

            if (showToast) showToast(`Product ${isEditMode ? "updated" : "added"} successfully! 🎉`, "success");
            else alert(`Product ${isEditMode ? "updated" : "added"} successfully! 🎉`);

            navigate("/admin");
        } catch (err) {
            console.error(err);
            if (showToast) showToast(err.message, "error");
            else alert(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            <Navbar
                category={category}
                setCategory={setCategory}
                search={search}
                setSearch={setSearch}
                cart={cart}
                wishlist={wishlist}
                isAdmin={true}
                hideSearch={true}
                hideCategory={true}
            />

            <div className="pt-[140px] flex items-center justify-center p-6">
                <div className="w-full max-w-xl bg-white rounded-3xl p-8 shadow-xl">
                    <div className="flex items-center gap-4 mb-6">
                        <button onClick={() => navigate("/admin")} className="text-xl text-gray-400 hover:text-gray-900 transition-colors">← Back</button>
                    </div>

                    <center>
                        <h2 className="text-2xl font-bold mb-6 text-gray-900">{isEditMode ? "Edit Product" : "Add New Product"}</h2>
                    </center>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <input
                                type="text"
                                name="name"
                                required
                                value={formData.name}
                                onChange={handleChange}
                                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-black placeholder-gray-500"
                                placeholder="Product Name"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1 ml-1">Category</label>
                                <select
                                    name="category"
                                    value={formData.category}
                                    onChange={(e) => {
                                        setFormData({ ...formData, category: e.target.value, subcategory: "" });
                                    }}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-black text-gray-700 bg-white"
                                >
                                    <option value="men">Men</option>
                                    <option value="women">Women</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1 ml-1">Sub-Category</label>
                                <select
                                    name="subcategory"
                                    value={formData.subcategory}
                                    onChange={handleChange}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-black text-gray-700 bg-white"
                                >
                                    <option value="">Select Subcategory</option>
                                    {formData.category?.toLowerCase() === "women" && (
                                        <>
                                            <option value="Indian">Indian</option>
                                            <option value="Western">Western</option>
                                            <option value="Makeup">Makeup</option>
                                            <option value="Footwear">Footwear</option>
                                            <option value="Handbags">Handbags</option>
                                        </>
                                    )}
                                    {formData.category?.toLowerCase() === "men" && (
                                        <>
                                            <option value="Topware">Topware</option>
                                            <option value="Bottomware">Bottomware</option>
                                            <option value="Footwear">Footwear</option>
                                            <option value="Fashion Accessories">Fashion Accessories</option>
                                            <option value="Sports and Active Wear">Sports and Active Wear</option>
                                        </>
                                    )}
                                </select>
                            </div>
                        </div>

                        <div className="relative">
                            <input
                                type="number"
                                name="price"
                                required
                                value={formData.price}
                                onChange={handleChange}
                                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-black placeholder-gray-500"
                                placeholder="Price"
                            />
                        </div>

                        {/* 📦 STOCK MANAGEMENT */}
                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-3">Stock Management</label>

                            <div className="flex gap-2 mb-3">
                                <select
                                    value={sizeInput}
                                    onChange={(e) => setSizeInput(e.target.value)}
                                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm"
                                >
                                    <option value="">Select Size</option>

                                    {/* DYNAMIC SIZES */}
                                    {/* 1. FOOTWEAR */}
                                    {formData.category?.toLowerCase().includes("footwear") ||
                                        formData.subcategory?.toLowerCase().includes("footwear") ||
                                        formData.subcategory?.toLowerCase().includes("footware") ||
                                        formData.subcategory?.toLowerCase().includes("shoe") ? (
                                        <>
                                            <option value="UK 4">UK 4</option>
                                            <option value="UK 5">UK 5</option>
                                            <option value="UK 6">UK 6</option>
                                            <option value="UK 7">UK 7</option>
                                            <option value="UK 8">UK 8</option>
                                        </>
                                    ) : (
                                        /* 2. BAGS / ACCESSORIES */
                                        formData.subcategory?.toLowerCase().includes("bag") ||
                                            formData.subcategory?.toLowerCase().includes("accessories") ||
                                            formData.subcategory?.toLowerCase().includes("makeup") ? (
                                            <option value="Free Size">Free Size</option>
                                        ) : (
                                            /* 3. CLOTHING (DEFAULT) */
                                            <>
                                                <option value="XS">XS</option>
                                                <option value="S">S</option>
                                                <option value="M">M</option>
                                                <option value="L">L</option>
                                                <option value="XL">XL</option>
                                                <option value="XXL">XXL</option>
                                            </>
                                        )
                                    )}
                                </select>
                                <input
                                    type="number"
                                    placeholder="Qty"
                                    value={qtyInput}
                                    onChange={(e) => setQtyInput(e.target.value)}
                                    className="w-20 border border-gray-300 rounded-lg px-3 py-2 text-sm"
                                />
                                <button
                                    type="button"
                                    onClick={handleAddStock}
                                    className="bg-gray-900 text-white px-4 rounded-lg text-sm font-bold hover:bg-black"
                                >
                                    Add
                                </button>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {Object.entries(stock).map(([size, qty]) => (
                                    <div key={size} className="bg-white border border-gray-300 px-3 py-1 rounded-full text-xs font-medium flex items-center gap-2">
                                        <span>{size}: <span className="font-bold">{qty}</span></span>
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveStock(size)}
                                            className="text-red-500 hover:text-red-700 font-bold"
                                        >
                                            ×
                                        </button>
                                    </div>
                                ))}
                                {Object.keys(stock).length === 0 && (
                                    <p className="text-gray-400 text-xs italic">No stock added yet.</p>
                                )}
                            </div>
                        </div>


                        <div>
                            <label className="block text-sm text-gray-500 mb-1 ml-1">Product Image</label>

                            {/* Existing Image Preview */}
                            {formData.image && (
                                <div className="mb-2 p-2 border border-gray-200 rounded-lg bg-gray-50 flex items-center gap-3">
                                    <img src={`http://127.0.0.1:8000${formData.image}`} alt="Current" className="w-12 h-12 object-contain bg-white rounded-md border" />
                                    <div className="text-xs text-gray-500">
                                        <p className="font-semibold text-gray-700">Current Image</p>
                                        <p>Upload new file to replace</p>
                                    </div>
                                </div>
                            )}

                            <input
                                type="file"
                                accept="image/*"
                                required={!isEditMode && !formData.image}
                                onChange={handleImageChange}
                                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-black bg-white"
                            />
                        </div>

                        <div>
                            <textarea
                                name="description"
                                required
                                value={formData.description}
                                onChange={handleChange}
                                rows="4"
                                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-black placeholder-gray-500 resize-none"
                                placeholder="Description"
                            ></textarea>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-[#1a1a2e] text-white py-4 rounded-lg font-bold text-base hover:bg-black transition-colors shadow-md mt-4"
                        >
                            {loading ? (isEditMode ? "Updating..." : "Adding...") : (isEditMode ? "Update Product" : "Add Product")}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default AddProduct;
