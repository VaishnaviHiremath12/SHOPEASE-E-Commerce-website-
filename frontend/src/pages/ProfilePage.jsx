import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiLogOut, FiUser, FiMail, FiPhone, FiEdit2, FiCheck, FiX } from "react-icons/fi";

const getToken = () => localStorage.getItem("token");

function ProfilePage({ showToast }) {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        first_name: "",
        last_name: "",
        phone_number: "",
    });

    useEffect(() => {
        const token = getToken();
        if (!token) {
            navigate("/login");
            return;
        }

        const fetchUserProfile = async () => {
            try {
                const response = await fetch("http://127.0.0.1:8000/user/me", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                if (response.ok) {
                    const data = await response.json();
                    setUser(data);
                    setFormData({
                        first_name: data.first_name || "",
                        last_name: data.last_name || "",
                        phone_number: data.phone_number || "",
                    });
                } else {
                    setError("Failed to fetch user profile");
                }
            } catch (err) {
                console.error("Error fetching profile:", err);
                setError("An error occurred while fetching your profile");
            } finally {
                setLoading(false);
            }
        };

        fetchUserProfile();
    }, [navigate]);

    const handleUpdateProfile = async () => {
        const token = getToken();
        try {
            const response = await fetch("http://127.0.0.1:8000/user/me", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(formData),
            });

            if (response.ok) {
                const updatedUser = await response.json();
                setUser(updatedUser);
                setIsEditing(false);
                if (showToast) showToast("Profile updated successfully", "success");
                else alert("Profile updated successfully");
            } else {
                if (showToast) showToast("Failed to update profile", "error");
                else alert("Failed to update profile");
            }
        } catch (err) {
            console.error("Error updating profile:", err);
            if (showToast) showToast("An error occurred", "error");
            else alert("An error occurred");
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-[50vh]">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-gray-900 border-t-transparent"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center py-20">
                <p className="text-red-500 text-sm font-medium">{error}</p>
                <button onClick={() => navigate("/account")} className="mt-4 text-gray-900 underline text-xs">
                    Back to Account
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white font-sans text-gray-900">
            <div className="max-w-xl mx-auto px-4 py-8">

                {/* HEADER */}
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-gray-900 text-white rounded-full flex items-center justify-center text-2xl font-bold uppercase shrink-0">
                            {user?.first_name?.[0] || user?.email?.[0]}
                        </div>
                        <div>
                            <h1 className="text-xl font-bold uppercase tracking-wide">
                                {user?.first_name} {user?.last_name}
                            </h1>
                            <p className="text-sm text-gray-500 font-medium">{user?.email}</p>
                        </div>
                    </div>

                    {!isEditing && (
                        <button
                            onClick={() => setIsEditing(true)}
                            className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-200 text-gray-400 hover:text-gray-900 hover:border-gray-900 transition-all"
                        >
                            <FiEdit2 size={16} />
                        </button>
                    )}
                </div>

                {/* DETAILS CARD */}
                <div className="space-y-6">
                    <div className="space-y-4">
                        {isEditing ? (
                            <>
                                <div className="grid grid-cols-2 gap-4">
                                    <InputRow
                                        label="First Name"
                                        value={formData.first_name}
                                        onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                                    />
                                    <InputRow
                                        label="Last Name"
                                        value={formData.last_name}
                                        onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                                    />
                                </div>
                                <DetailRow icon={<FiMail />} label="Email Address" value={user?.email} />
                                <InputRow
                                    label="Phone Number"
                                    value={formData.phone_number}
                                    onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                                />

                                <div className="flex gap-3 pt-4">
                                    <button
                                        onClick={handleUpdateProfile}
                                        className="flex-1 bg-gray-900 text-white py-3 rounded text-xs font-bold uppercase tracking-widest hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
                                    >
                                        <FiCheck size={14} />
                                        Save Changes
                                    </button>
                                    <button
                                        onClick={() => {
                                            setIsEditing(false);
                                            setFormData({
                                                first_name: user.first_name || "",
                                                last_name: user.last_name || "",
                                                phone_number: user.phone_number || "",
                                            });
                                        }}
                                        className="flex-1 bg-white border border-gray-200 text-gray-900 py-3 rounded text-xs font-bold uppercase tracking-widest hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                                    >
                                        <FiX size={14} />
                                        Cancel
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <DetailRow icon={<FiUser />} label="Full Name" value={`${user?.first_name || ""} ${user?.last_name || ""}`} />
                                <DetailRow icon={<FiMail />} label="Email Address" value={user?.email} />
                                <DetailRow icon={<FiPhone />} label="Phone Number" value={user?.phone_number || "Not provided"} />
                            </>
                        )}
                    </div>

                    {!isEditing && (
                        <div className="pt-6 border-t border-gray-100">
                            <button
                                onClick={() => {
                                    localStorage.removeItem("token");
                                    navigate("/login");
                                }}
                                className="flex items-center gap-2 text-red-500 font-bold text-xs uppercase tracking-widest hover:text-red-600 transition-colors"
                            >
                                <FiLogOut size={14} />
                                Log Out
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function DetailRow({ icon, label, value }) {
    return (
        <div className="flex items-center gap-4 p-4 border border-gray-100 rounded hover:border-gray-200 transition-colors">
            <div className="text-gray-400">
                {icon}
            </div>
            <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">{label}</p>
                <p className="text-sm font-bold text-gray-900">{value}</p>
            </div>
        </div>
    );
}

function InputRow({ label, value, onChange }) {
    return (
        <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{label}</label>
            <input
                type="text"
                value={value}
                onChange={onChange}
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded text-sm font-bold text-gray-900 focus:outline-none focus:border-gray-900 transition-colors"
            />
        </div>
    );
}

export default ProfilePage;
