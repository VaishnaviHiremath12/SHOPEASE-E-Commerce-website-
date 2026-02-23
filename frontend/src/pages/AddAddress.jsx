import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FiUser, FiSmartphone, FiMapPin, FiHome, FiBriefcase } from "react-icons/fi";
import { LuMapPin, LuBuilding2 } from "react-icons/lu";

const getToken = () => localStorage.getItem("token");

function AddAddress({ showToast }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get("id"); // 👈 edit id from URL

  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    address_line: "",
    city: "",
    state: "",
    pincode: "",
    type: "Home",
    is_default: 0,
  });

  // 🔹 LOAD ADDRESS IF EDIT MODE (SAFE)
  useEffect(() => {
    const token = getToken();
    if (!token) {
      navigate("/login");
      return;
    }

    if (!editId) return;

    fetch("http://127.0.0.1:8000/addresses", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => {
        if (res.status === 401) {
          navigate("/login");
          return [];
        }
        return res.json();
      })
      .then((data) => {
        if (!Array.isArray(data)) return;

        const addr = data.find((a) => String(a.id) === String(editId));
        if (!addr) return;

        setForm({
          full_name: addr.full_name || "",
          phone: addr.phone || "",
          address_line: addr.address_line || "",
          city: addr.city || "",
          state: addr.state || "",
          pincode: addr.pincode || "",
          type: addr.type || "Home",
          is_default: addr.is_default || 0,
        });
      })
      .catch(console.error);
  }, [editId, navigate]);

  // 🔹 HANDLE INPUT (UNCHANGED)
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === "checkbox" ? (checked ? 1 : 0) : value,
    });
  };

  // 🔹 SAVE / UPDATE (SAFE, UNCHANGED LOGIC)
  const saveAddress = async () => {
    const token = getToken();
    if (!token) {
      navigate("/login");
      return;
    }

    const url = editId
      ? `http://127.0.0.1:8000/address/${editId}`
      : "http://127.0.0.1:8000/address";

    const method = editId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(form),
    });

    if (res.status === 401) {
      navigate("/login");
      return;
    }

    if (res.ok) {
      if (showToast) showToast(editId ? "Address updated successfully" : "Address added successfully", "success");
      navigate("/account/addresses");
    } else {
      if (showToast) showToast("Failed to save address", "error");
      else alert("Failed to save address");
    }
  };

  return (
    <div className="bg-pastel-white/50 min-h-screen px-4 pb-20 font-sans antialiased">
      <div className="max-w-xl mx-auto">
        <div className="mb-8 animate-fadeIn">
          <h2 className="text-4xl font-black text-gray-900 tracking-tight mb-3">
            {editId ? "Edit Address" : "Add New Address"}
          </h2>
          <p className="text-gray-400 font-medium text-lg">
            {editId ? "Keep your delivery details up to date." : "Add a new spot for your future deliveries."}
          </p>
        </div>

        <div className="bg-white rounded-none p-8 shadow-[0_32px_80px_-16px_rgba(0,0,0,0.06)] border border-pastel-lavender/30 animate-slideUp relative overflow-hidden">
          {/* DECORATIVE ELEMENTS */}
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-pastel-lavender/20 rounded-full blur-3xl opacity-50" />
          <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-pastel-blue/20 rounded-full blur-3xl opacity-50" />

          <div className="space-y-4 relative z-10">
            {/* ADDRESS TYPE RADIO BUTTONS */}
            <div className="flex gap-4 mb-6">
              {[
                { label: "Home", value: "Home", icon: <FiHome /> },
                { label: "Work", value: "Work", icon: <FiBriefcase /> },
              ].map((opt) => (
                <label
                  key={opt.value}
                  className={`
                    flex-1 flex items-center justify-center gap-2 py-3 rounded-none border cursor-pointer transition-all
                    ${form.type === opt.value
                      ? "bg-gray-900 text-white border-gray-900 shadow-lg"
                      : "bg-white text-gray-500 border-pastel-lavender/30 hover:bg-pastel-grey/20"}
                  `}
                >
                  <input
                    type="radio"
                    name="type"
                    value={opt.value}
                    checked={form.type === opt.value}
                    onChange={handleChange}
                    className="hidden"
                  />
                  <span className="text-lg">{opt.icon}</span>
                  <span className="text-xs font-black uppercase tracking-widest">{opt.label}</span>
                </label>
              ))}
            </div>

            {[
              { name: "full_name", placeholder: "Full Name", icon: <FiUser /> },
              { name: "phone", placeholder: "Mobile Number", icon: <FiSmartphone /> },
              { name: "address_line", placeholder: "Street / Area", icon: <FiMapPin /> },
              { name: "city", placeholder: "City", icon: <LuBuilding2 /> },
              { name: "pincode", placeholder: "Pincode", icon: <LuMapPin /> },
            ].map((field) => (
              <div key={field.name} className="relative group">
                <span className="absolute left-5 top-1/2 -translate-y-1/2 text-lg text-gray-400 group-focus-within:text-gray-900 transition-colors">
                  {field.icon}
                </span>
                <input
                  name={field.name}
                  value={form[field.name]}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                  className="
                    w-full pl-14 pr-6 py-3 rounded-none
                    bg-pastel-grey/30 border border-transparent
                    text-gray-800 text-sm font-medium placeholder-gray-400
                    transition-all duration-300
                    focus:bg-white focus:border-pastel-lavender focus:ring-4 focus:ring-pastel-lavender/10
                    outline-none
                  "
                />
              </div>
            ))}

            <div className="relative group">
              <span className="absolute left-5 top-1/2 -translate-y-1/2 text-lg text-gray-400 group-focus-within:text-gray-900 transition-colors">
                <LuMapPin />
              </span>
              <input
                name="state"
                value={form.state}
                onChange={handleChange}
                placeholder="State"
                className="
                  w-full pl-14 pr-6 py-3 rounded-none
                  bg-pastel-grey/30 border border-transparent
                  text-gray-800 text-sm font-medium placeholder-gray-400
                  transition-all duration-300
                  focus:bg-white focus:border-pastel-lavender focus:ring-4 focus:ring-pastel-lavender/10
                  outline-none
                "
              />
            </div>

            <label className="flex items-center gap-4 cursor-pointer group py-2">
              <div className="relative">
                <input
                  type="checkbox"
                  name="is_default"
                  checked={form.is_default === 1}
                  onChange={handleChange}
                  className="peer hidden"
                />
                <div className="w-6 h-6 rounded-none border-2 border-pastel-lavender peer-checked:bg-gray-900 peer-checked:border-gray-900 transition-all duration-300" />
                <svg className="absolute top-1 left-1 w-4 h-4 text-white opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4">
                  <path d="M20 6L9 17L4 12" />
                </svg>
              </div>
              <span className="text-sm font-black text-gray-500 uppercase tracking-widest group-hover:text-gray-900 transition-colors">Set as default address</span>
            </label>

            <div className="pt-4 flex gap-4">
              <button
                onClick={() => navigate("/account/addresses")}
                className="flex-1 py-3.5 rounded-full font-black text-[10px] uppercase tracking-widest border-2 border-pastel-lavender/30 text-gray-400 hover:text-gray-900 hover:border-gray-900 transition-all active:scale-[0.98]"
              >
                Cancel
              </button>
              <button
                onClick={saveAddress}
                className="
                  flex-[2] py-3.5
                  bg-gray-900 text-white
                  rounded-full font-black text-[10px] uppercase tracking-widest
                  hover:bg-gray-800
                  hover:shadow-2xl hover:shadow-black/10
                  active:scale-[0.98]
                  transition-all
                "
              >
                {editId ? "Update Address" : "Save Address"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AddAddress;