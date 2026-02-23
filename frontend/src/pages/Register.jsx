import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { LuEye, LuEyeOff } from "react-icons/lu";

function Register({ showToast }) {
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async () => {
    if (!email) {
      if (showToast) showToast("Please enter your email first.", "error");
      else alert("Please enter your email first.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        if (showToast) showToast("OTP sent to your email!", "success");
        else alert("OTP sent to your email!");
      } else {
        if (showToast) showToast(data.detail || "Failed to send OTP", "error");
        else alert(data.detail || "Failed to send OTP");
      }
    } catch (err) {
      console.error(err);
      if (showToast) showToast("Error sending OTP", "error");
      else alert("Error sending OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      if (showToast) showToast("Passwords do not match", "error");
      else alert("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("http://127.0.0.1:8000/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          first_name: firstName,
          last_name: lastName,
          email,
          password,
          confirm_password: confirmPassword,
          role: "user",
          otp,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (showToast) showToast(data.detail || "Registration failed", "error");
        else alert(data.detail || "Registration failed");
        return;
      }

      if (showToast) showToast("Registered successfully 🎉", "success");
      else alert("Registered successfully 🎉");
      navigate("/login");
    } catch (err) {
      console.error("REGISTER ERROR:", err);
      if (showToast) showToast("Something went wrong", "error");
      else alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-pastel-white p-6 font-sans antialiased">
      <div className="w-full max-w-lg bg-white rounded-[32px] p-6 shadow-[0_32px_80px_-16px_rgba(0,0,0,0.08)] border border-pastel-lavender/30 animate-slideUp relative overflow-hidden">

        {/* DECORATIVE ELEMENT */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-pastel-mint/20 rounded-full blur-3xl opacity-50" />
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-pastel-blue/20 rounded-full blur-3xl opacity-50" />

        {/* BRAND */}
        <h1 className="text-3xl font-black text-gray-900 mb-1 text-center tracking-tight">SHOPEASE</h1>
        <p className="text-gray-400 text-sm mb-6 text-center font-medium">Create your account and start shopping.</p>




        <form onSubmit={handleRegister} className="space-y-3 relative z-10">
          <div className="flex gap-4">
            <div className="space-y-2 flex-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">First Name</label>
              <input
                type="text"
                placeholder="John"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
                className="w-full rounded-xl px-4 py-2.5 text-sm bg-pastel-grey/30 border border-transparent focus:outline-none focus:ring-2 focus:ring-pastel-mint focus:bg-white focus:border-pastel-mint transition-all"
              />
            </div>
            <div className="space-y-2 flex-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Last Name</label>
              <input
                type="text"
                placeholder="Doe"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
                className="w-full rounded-xl px-4 py-2.5 text-sm bg-pastel-grey/30 border border-transparent focus:outline-none focus:ring-2 focus:ring-pastel-mint focus:bg-white focus:border-pastel-mint transition-all"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
            <input
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-xl px-4 py-2.5 text-sm bg-pastel-grey/30 border border-transparent focus:outline-none focus:ring-2 focus:ring-pastel-blue focus:bg-white focus:border-pastel-blue transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-xl px-4 py-2.5 text-sm bg-pastel-grey/30 border border-transparent focus:outline-none focus:ring-2 focus:ring-pastel-lavender focus:bg-white focus:border-pastel-lavender transition-all"
              />
              <span onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-gray-400">
                {showPassword ? <LuEyeOff size={18} /> : <LuEye size={18} />}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Confirm Password</label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="w-full rounded-xl px-4 py-2.5 text-sm bg-pastel-grey/30 border border-transparent focus:outline-none focus:ring-2 focus:ring-pastel-lavender focus:bg-white focus:border-pastel-lavender transition-all"
              />
              <span onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-gray-400">
                {showConfirmPassword ? <LuEyeOff size={18} /> : <LuEye size={18} />}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">OTP</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Enter OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
                className="w-full rounded-xl px-4 py-2.5 text-sm bg-pastel-grey/30 border border-transparent focus:outline-none focus:ring-2 focus:ring-pastel-mint focus:bg-white focus:border-pastel-mint transition-all flex-1"
              />
              <button
                type="button"
                onClick={handleSendOtp}
                className="
                    px-4 py-2 bg-gray-200 text-gray-800 rounded-xl
                    font-bold text-xs tracking-wide uppercase
                    transition-all duration-300
                    hover:bg-gray-300 hover:shadow-md
                    whitespace-nowrap
                "
              >
                Get OTP
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gray-900 text-white rounded-full font-bold text-sm tracking-wide transition-all duration-300 hover:bg-gray-800 hover:shadow-xl disabled:opacity-50 mt-2"
          >
            {loading ? "Creating account..." : "Register Now"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500 font-medium">
          Already have an account?{" "}
          <Link to="/login" className="text-gray-900 font-bold hover:underline decoration-pastel-blue decoration-2 underline-offset-4">
            Login here
          </Link>
        </p>

        <button
          onClick={() => {
            localStorage.clear();
            navigate("/home");
          }}
          className="w-full mt-4 text-[11px] font-bold text-gray-400 uppercase tracking-widest hover:text-gray-600 transition-colors"
        >
          Skip sign in
        </button>
      </div>
    </div>
  );
}

export default Register;