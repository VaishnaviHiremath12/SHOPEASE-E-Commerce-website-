import { useNavigate } from "react-router-dom";

function AccountHome() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-pastel-white/50 pt-16 pb-20 px-6 font-sans">
      {/* 🔹 ACCOUNT HEADER */}
      <div className="max-w-4xl mx-auto mb-8 animate-fadeIn">
        <h2 className="text-3xl font-black text-gray-900 tracking-tight mb-2">Your Account</h2>
        <p className="text-gray-400 font-medium text-sm">
          Manage your orders, addresses and profile settings with ease.
        </p>
      </div>

      {/* 🔹 ACCOUNT OPTIONS */}
      <div className="max-w-4xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* PROFILE */}
          <div
            onClick={() => navigate("/account/profile")}
            className="
              bg-white
              rounded-none
              p-6
              cursor-pointer
              shadow-[0_20px_50px_rgba(0,0,0,0.03)]
              hover:shadow-[0_30px_60px_rgba(0,0,0,0.08)]
              transition-all duration-500
              border border-pastel-lavender/20
              group
            "
          >
            <div className="w-12 h-12 bg-pastel-lavender/30 rounded-full flex items-center justify-center mb-5 group-hover:bg-pastel-lavender/50 transition-colors duration-500">
              <span className="text-xl">👤</span>
            </div>
            <h3 className="text-lg font-black text-gray-800 mb-1.5 group-hover:text-gray-900">Your Profile</h3>
            <p className="text-gray-400 text-[13px] font-medium leading-relaxed">
              View and edit your personal information and security settings.
            </p>
          </div>

          {/* ORDERS */}
          <div
            onClick={() => navigate("/account/orders")}
            className="
              bg-white
              rounded-none
              p-6
              cursor-pointer
              shadow-[0_20px_50px_rgba(0,0,0,0.03)]
              hover:shadow-[0_30px_60px_rgba(0,0,0,0.08)]
              transition-all duration-500
              border border-pastel-pink/20
              group
            "
          >
            <div className="w-12 h-12 bg-pastel-pink/30 rounded-full flex items-center justify-center mb-5 group-hover:bg-pastel-pink/50 transition-colors duration-500">
              <span className="text-xl">📦</span>
            </div>
            <h3 className="text-lg font-black text-gray-800 mb-1.5 group-hover:text-gray-900">Your Orders</h3>
            <p className="text-gray-400 text-[13px] font-medium leading-relaxed">
              Track your deliveries, view history and manage returns.
            </p>
          </div>

          {/* ADDRESSES */}
          <div
            onClick={() => navigate("/account/addresses")}
            className="
              bg-white
              rounded-none
              p-6
              cursor-pointer
              shadow-[0_20px_50px_rgba(0,0,0,0.03)]
              hover:shadow-[0_30px_60px_rgba(0,0,0,0.08)]
              transition-all duration-500
              border border-pastel-blue/20
              group
            "
          >
            <div className="w-12 h-12 bg-pastel-blue/30 rounded-full flex items-center justify-center mb-5 group-hover:bg-pastel-blue/50 transition-colors duration-500">
              <span className="text-xl">📍</span>
            </div>
            <h3 className="text-lg font-black text-gray-800 mb-1.5 group-hover:text-gray-900">Your Addresses</h3>
            <p className="text-gray-400 text-[13px] font-medium leading-relaxed">
              Add, edit or remove delivery addresses for faster checkout.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AccountHome;