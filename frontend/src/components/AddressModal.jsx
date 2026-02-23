import { useState, useEffect } from "react";
import { FiX } from "react-icons/fi";

const AddressModal = ({ isOpen, onClose, onSave, initialData = null, showToast }) => {
    const [form, setForm] = useState({
        full_name: "",
        phone: "",
        pincode: "",
        address_line: "",
        city: "",
        state: "",
        type: "Home",
        is_default: 0,
    });

    useEffect(() => {
        if (initialData) {
            setForm({
                full_name: initialData.full_name || "",
                phone: initialData.phone || "",
                pincode: initialData.pincode || "",
                address_line: initialData.address_line || "",
                city: initialData.city || "",
                state: initialData.state || "",
                type: initialData.type || "Home",
                is_default: initialData.is_default || 0,
            });
        } else {
            setForm({
                full_name: "",
                phone: "",
                pincode: "",
                address_line: "",
                city: "",
                state: "",
                type: "Home",
                is_default: 0,
            });
        }
    }, [initialData, isOpen]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        // Validation Logic
        if (name === "full_name") {
            // Only allow letters and spaces
            if (!/^[a-zA-Z\s]*$/.test(value)) return;
        }

        if (name === "phone") {
            // Only allow numbers, max 10
            if (!/^\d*$/.test(value) || value.length > 10) return;
        }

        if (name === "pincode") {
            // Only allow numbers, max 6
            if (!/^\d*$/.test(value) || value.length > 6) return;
        }

        if (name === "city" || name === "state") {
            // Only allow letters and spaces
            if (!/^[a-zA-Z\s]*$/.test(value)) return;
        }

        setForm({
            ...form,
            [name]: type === "checkbox" ? (checked ? 1 : 0) : value,
        });
    };

    const handleSubmit = () => {
        if (!form.full_name || !form.phone || !form.pincode || !form.address_line || !form.city || !form.state) {
            if (showToast) showToast("Please fill all required fields", "error");
            else alert("Please fill all required fields");
            return;
        }
        onSave(form);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fadeIn">
            <div className="bg-white w-full max-w-lg h-[90vh] md:h-auto md:max-h-[90vh] overflow-y-auto rounded-none shadow-2xl animate-slideUp">

                {/* HEADER */}
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <h2 className="text-lg font-bold text-gray-800 uppercase tracking-wide">
                        {initialData ? "Edit Address" : "Add New Address"}
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-900 transition-colors">
                        <FiX size={24} />
                    </button>
                </div>

                <div className="p-6 space-y-8">

                    {/* CONTACT DETAILS */}
                    <div>
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Contact Details</h3>
                        <div className="space-y-4">
                            <input
                                name="full_name"
                                value={form.full_name}
                                onChange={handleChange}
                                placeholder="Name*"
                                className="w-full p-3 border border-gray-300 rounded-md focus:border-gray-900 focus:ring-1 focus:ring-gray-900 outline-none transition-all placeholder:text-gray-400 text-sm font-medium"
                            />
                            <input
                                name="phone"
                                value={form.phone}
                                onChange={handleChange}
                                placeholder="Mobile No*"
                                className="w-full p-3 border border-gray-300 rounded-md focus:border-gray-900 focus:ring-1 focus:ring-gray-900 outline-none transition-all placeholder:text-gray-400 text-sm font-medium"
                            />
                        </div>
                    </div>

                    {/* ADDRESS */}
                    <div>
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Address</h3>
                        <div className="space-y-4">
                            <input
                                name="pincode"
                                value={form.pincode}
                                onChange={handleChange}
                                placeholder="Pin Code*"
                                className="w-full p-3 border border-gray-300 rounded-md focus:border-gray-900 focus:ring-1 focus:ring-gray-900 outline-none transition-all placeholder:text-gray-400 text-sm font-medium"
                            />
                            <input
                                name="address_line"
                                value={form.address_line}
                                onChange={handleChange}
                                placeholder="House Number/Tower/Block*"
                                className="w-full p-3 border border-gray-300 rounded-md focus:border-gray-900 focus:ring-1 focus:ring-gray-900 outline-none transition-all placeholder:text-gray-400 text-sm font-medium"
                            />
                            <div className="flex gap-4">
                                <input
                                    name="city"
                                    value={form.city}
                                    onChange={handleChange}
                                    placeholder="City*"
                                    className="w-full p-3 border border-gray-300 rounded-md focus:border-gray-900 focus:ring-1 focus:ring-gray-900 outline-none transition-all placeholder:text-gray-400 text-sm font-medium"
                                />
                                <input
                                    name="state"
                                    value={form.state}
                                    onChange={handleChange}
                                    placeholder="State*"
                                    className="w-full p-3 border border-gray-300 rounded-md focus:border-gray-900 focus:ring-1 focus:ring-gray-900 outline-none transition-all placeholder:text-gray-400 text-sm font-medium"
                                />
                            </div>
                        </div>
                    </div>

                    {/* SAVE AS */}
                    <div>
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Save Address As</h3>
                        <div className="flex gap-3">
                            {["Home", "Work"].map((type) => (
                                <button
                                    key={type}
                                    onClick={() => setForm({ ...form, type })}
                                    className={`
                                px-6 py-2 rounded-full text-xs font-bold uppercase tracking-widest border transition-all
                                ${form.type === type
                                            ? "bg-gray-900 text-white border-gray-900"
                                            : "bg-white text-gray-600 border-gray-300 hover:border-gray-900"}
                            `}
                                >
                                    {type}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* DEFAULT */}
                    <label className="flex items-center gap-3 cursor-pointer">
                        <input
                            type="checkbox"
                            name="is_default"
                            checked={form.is_default === 1}
                            onChange={handleChange}
                            className="w-5 h-5 text-gray-900 border-gray-300 rounded focus:ring-gray-900"
                        />
                        <span className="text-sm font-medium text-gray-700">Make this my default address</span>
                    </label>

                </div>

                {/* FOOTER */}
                <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify- End">
                    <button
                        onClick={handleSubmit}
                        className="w-full bg-gray-900 text-white py-4 font-bold text-sm uppercase tracking-widest hover:bg-gray-800 transition-colors"
                    >
                        {initialData ? "Update Address" : "Save Address"}
                    </button>
                </div>

            </div>
        </div>
    );
};

export default AddressModal;
