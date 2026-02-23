import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AddressModal from "../components/AddressModal";
import { FiTrash2 } from "react-icons/fi";

const getToken = () => localStorage.getItem("token");

function AddressPage({ showToast }) {
  const [addresses, setAddresses] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const navigate = useNavigate();

  // 🔹 LOAD ADDRESSES
  const loadAddresses = async () => {
    const res = await fetch("http://127.0.0.1:8000/addresses", {
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    const data = await res.json();
    setAddresses(Array.isArray(data) ? data : []);
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  // ✏️ OPEN MODAL FOR EDIT
  const openEditModal = (addr) => {
    setEditingAddress(addr);
    setShowModal(true);
  };

  // ➕ OPEN MODAL FOR ADD
  const openAddModal = () => {
    setEditingAddress(null);
    setShowModal(true);
  };

  // 🔴 DELETE
  const deleteAddress = async (id) => {
    const res = await fetch(`http://127.0.0.1:8000/address/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    if (res.ok) {
      loadAddresses();
      if (showToast) showToast("Address deleted successfully", "success");
    } else {
      const errorData = await res.json();
      const msg = `Unable to remove address: ${errorData.detail || "This address might be linked to an existing order."}`;
      if (showToast) showToast(msg, "error");
      else alert(msg);
    }
  };

  // ⭐ SET DEFAULT
  const setDefault = async (a) => {
    const res = await fetch(`http://127.0.0.1:8000/address/${a.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`,
      },
      body: JSON.stringify({
        full_name: a.full_name,
        phone: a.phone,
        address_line: a.address_line,
        city: a.city,
        state: a.state,
        pincode: a.pincode,
        is_default: 1,
      }),
    });

    if (res.ok) {
      if (showToast) showToast("Default address updated", "success");
      loadAddresses();
    }
  };

  // 💾 SAVE ADDRESS (FROM MODAL)
  const handleSaveAddress = async (formData) => {
    const token = getToken();
    const url = editingAddress
      ? `http://127.0.0.1:8000/address/${editingAddress.id}`
      : "http://127.0.0.1:8000/address";

    const method = editingAddress ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        if (showToast) showToast(editingAddress ? "Address updated" : "Address added", "success");
        setShowModal(false);
        loadAddresses();
      } else {
        if (showToast) showToast("Failed to save address", "error");
      }
    } catch (err) {
      console.error(err);
      if (showToast) showToast("Something went wrong", "error");
    }
  };

  return (
    <div className="min-h-screen bg-pastel-white/50 pb-20 px-4 pt-6 font-sans">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-xl font-bold text-gray-900 uppercase tracking-wide">Saved Addresses</h2>
          <button
            onClick={openAddModal}
            className="text-xs font-bold text-blue-600 border border-blue-600 px-4 py-2 rounded sm:hidden uppercase tracking-widest"
          >
            Add New
          </button>
          <button
            onClick={openAddModal}
            className="hidden sm:block text-xs font-bold text-blue-600 border border-blue-200 bg-blue-50 px-6 py-3 hover:bg-blue-100 transition-colors uppercase tracking-widest"
          >
            + Add New Address
          </button>
        </div>

        <div className="space-y-4">
          {addresses.map((a) => (
            <div
              key={a.id}
              className={`bg-white border p-6 flex items-start gap-4 transition-all
                        ${a.is_default === 1 ? 'border-gray-300 shadow-sm' : 'border-gray-100'}
                    `}
            >
              {/* RADIO BUTTON (DEFAULT SELECTION) */}
              <div className="pt-1">
                <input
                  type="radio"
                  name="default_address"
                  checked={a.is_default === 1}
                  onChange={() => setDefault(a)}
                  className="w-4 h-4 text-gray-900 border-gray-300 focus:ring-gray-900 cursor-pointer"
                />
              </div>

              <div className="flex-1">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-3">
                    <h3 className="font-bold text-gray-900 text-sm">{a.full_name}</h3>
                    {a.is_default === 1 && (
                      <span className="text-[10px] font-bold text-gray-400 uppercase">(Default)</span>
                    )}
                  </div>
                  <span className="text-[10px] font-bold text-green-600 border border-green-200 bg-green-50 px-2 py-0.5 rounded uppercase tracking-widest">
                    {a.type || "HOME"}
                  </span>
                </div>

                <div className="text-xs text-gray-600 space-y-1 mb-4 leading-relaxed font-medium">
                  <p>{a.address_line}</p>
                  <p>{a.city}</p>
                  <p>{a.state} - {a.pincode}</p>
                  <p className="mt-2 font-bold text-gray-800">Mobile: {a.phone}</p>
                </div>

                {/* ACTIONS */}
                <div className="flex items-center gap-4 border-t border-gray-100 pt-4">
                  {a.is_default === 1 && (
                    <div className="bg-gray-100 text-gray-500 text-[10px] font-bold px-4 py-2 uppercase tracking-widest cursor-default">
                      Delivering Here
                    </div>
                  )}

                  <button
                    onClick={() => openEditModal(a)}
                    className="text-[10px] font-bold text-gray-900 border border-gray-200 px-4 py-2 hover:bg-gray-50 transition-colors uppercase tracking-widest"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => deleteAddress(a.id)}
                    className="ml-auto text-gray-400 hover:text-red-500 transition-colors p-2 border border-transparent hover:border-red-100 rounded"
                  >
                    <FiTrash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}

          {addresses.length === 0 && (
            <div className="text-center py-20 bg-white border border-dashed border-gray-200">
              <p className="text-gray-400 text-sm font-medium">No addresses saved yet.</p>
            </div>
          )}
        </div>
      </div>

      <AddressModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSave={handleSaveAddress}
        initialData={editingAddress}
        showToast={showToast}
      />
    </div>
  );
}

export default AddressPage;