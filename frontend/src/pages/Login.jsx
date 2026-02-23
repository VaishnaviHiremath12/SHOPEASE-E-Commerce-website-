import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LuEye, LuEyeOff } from "react-icons/lu";
import Logo from "../components/Logo";

function Login({ showToast }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Register Modal State
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [regFirstName, setRegFirstName] = useState("");
  const [regLastName, setRegLastName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhoneNumber, setRegPhoneNumber] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [regShowPassword, setRegShowPassword] = useState(false);
  const [regShowConfirmPassword, setRegShowConfirmPassword] = useState(false);
  const [regOtp, setRegOtp] = useState("");
  const [regLoading, setRegLoading] = useState(false);

  const handleRegSendOtp = async () => {
    if (!regEmail) {
      if (showToast) showToast("Please enter your email first.", "error");
      return;
    }
    setRegLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: regEmail }),
      });
      const data = await res.json();
      if (res.ok) {
        if (showToast) showToast("OTP sent to your email!", "success");
      } else {
        if (showToast) showToast(data.detail || "Failed to send OTP", "error");
      }
    } catch (err) {
      if (showToast) showToast("Error sending OTP", "error");
    } finally {
      setRegLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (regPassword !== regConfirmPassword) {
      if (showToast) showToast("Passwords do not match", "error");
      return;
    }
    setRegLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          first_name: regFirstName,
          last_name: regLastName,
          email: regEmail,
          password: regPassword,
          confirm_password: regConfirmPassword,
          role: "user",
          otp: regOtp,
          phone_number: regPhoneNumber,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (showToast) showToast(data.detail || "Registration failed", "error");
        return;
      }
      if (showToast) showToast("Registered successfully 🎉", "success");
      setShowRegisterModal(false);
      // Optional: fill email in login form
      setEmail(regEmail);
    } catch (err) {
      if (showToast) showToast("Something went wrong", "error");
    } finally {
      setRegLoading(false);
    }
  };

  // Forgot Password State
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetStep, setResetStep] = useState(1);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotOtp, setForgotOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [loadingReset, setLoadingReset] = useState(false);

  const handleSendResetOtp = async (e) => {
    e.preventDefault();
    if (!forgotEmail) {
      if (showToast) showToast("Please enter your email", "error");
      return;
    }
    setLoadingReset(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail }),
      });
      const data = await res.json();
      if (res.ok) {
        if (showToast) showToast("OTP sent to your email!", "success");
        setResetStep(2);
      } else {
        if (showToast) showToast(data.detail || "Failed to send OTP", "error");
      }
    } catch (err) {
      if (showToast) showToast("Error sending OTP", "error");
    } finally {
      setLoadingReset(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmNewPassword) {
      if (showToast) showToast("Passwords do not match", "error");
      return;
    }
    setLoadingReset(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: forgotEmail,
          otp: forgotOtp,
          new_password: newPassword,
          confirm_password: confirmNewPassword,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        if (showToast) showToast("Password reset successfully! Login now.", "success");
        setShowForgotModal(false);
        setResetStep(1);
        setForgotEmail("");
        setForgotOtp("");
        setNewPassword("");
        setConfirmNewPassword("");
      } else {
        if (showToast) showToast(data.detail || "Failed to reset password", "error");
      }
    } catch (err) {
      if (showToast) showToast("Error resetting password", "error");
    } finally {
      setLoadingReset(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("http://127.0.0.1:8000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        console.error("LOGIN ERROR:", data);
        if (showToast) showToast(data.detail || "Login failed", "error");
        else alert(data.detail || "Login failed");
        return;
      }

      // ✅ CRITICAL LINE (UNCHANGED)
      localStorage.setItem("token", data.access_token);

      // ✅ FIX: CLEAR PREVIOUS USER DATA
      localStorage.removeItem("cart");
      localStorage.removeItem("wishlist");

      console.log("TOKEN SAVED:", data.access_token);

      // Decode JWT to check role
      const token = data.access_token;
      const base64Url = token.split(".")[1];
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join("")
      );

      const payload = JSON.parse(jsonPayload);
      const userRole = payload.role;

      if (showToast) showToast("Welcome back! 👋", "success");

      setTimeout(() => {
        if (userRole === "admin") {
          navigate("/admin");
        } else {
          navigate("/home");
        }
      }, 500);

    } catch (err) {
      console.error("LOGIN FAILED:", err);
      if (showToast) showToast("Login failed", "error");
      else alert("Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-pastel-white p-6 font-sans antialiased">
      <div className="w-full max-w-md bg-white rounded-[32px] p-6 shadow-[0_32px_80px_-16px_rgba(0,0,0,0.08)] border border-pastel-lavender/30 animate-slideUp relative overflow-hidden">

        {/* DECORATIVE ELEMENT */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-pastel-lavender/20 rounded-full blur-3xl opacity-50" />
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-pastel-pink/20 rounded-full blur-3xl opacity-50" />

        {/* BRAND */}
        <div className="flex items-center justify-center gap-2 mb-2">
          <Logo className="w-8 h-8" />
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">SHOPEASE</h1>
        </div>
        <p className="text-gray-400 text-sm mb-6 text-center font-medium">Welcome back! Please enter your details.</p>


        {/* ROLE TOGGLE */}


        <form onSubmit={handleLogin} className="space-y-4 relative z-10">
          <div className="space-y-2">
            <label className="text-[12px] font-bold text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
            <input
              type="email"
              placeholder="name@example.com"
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLogin(e)}
              required
              className="
                w-full
                rounded-xl px-5 py-3 text-sm
                bg-pastel-grey/30 text-gray-800
                border border-transparent
                placeholder-gray-400
                transition-all duration-300
                focus:outline-none focus:ring-2 focus:ring-pastel-lavender focus:bg-white focus:border-pastel-lavender
              "
            />
          </div>

          <div className="space-y-2">
            <label className="text-[12px] font-bold text-gray-400 uppercase tracking-widest ml-1">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleLogin(e)}
                required
                className="
                  w-full
                  rounded-xl px-5 py-3 text-sm
                  bg-pastel-grey/30 text-gray-800
                  border border-transparent
                  placeholder-gray-400
                  transition-all duration-300
                  focus:outline-none focus:ring-2 focus:ring-pastel-lavender focus:bg-white focus:border-pastel-lavender
                "
              />
              <span
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-5 top-1/2 -translate-y-1/2 cursor-pointer text-gray-400 hover:text-gray-600 transition-colors p-1"
              >
                {showPassword ? <LuEyeOff size={20} /> : <LuEye size={20} />}
              </span>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowForgotModal(true)}
              className="text-xs font-bold text-gray-400 hover:text-gray-900 transition-colors"
            >
              Forgot Password?
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="
                w-full py-3 bg-gray-900 text-white rounded-full
                font-bold text-sm tracking-wide
                transition-all duration-300
                hover:bg-gray-800 hover:shadow-xl hover:shadow-black/10
                disabled:opacity-50 disabled:cursor-not-allowed
                flex items-center justify-center gap-2
              "
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : "Sign in"}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-gray-500 font-medium">
          New to ShopEase?{" "}
          <button
            onClick={() => setShowRegisterModal(true)}
            className="text-gray-900 font-bold hover:underline decoration-pastel-lavender decoration-2 underline-offset-4"
          >
            Create an account
          </button>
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
      </div >

      {/* FORGOT PASSWORD MODAL */}
      {
        showForgotModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-[32px] p-8 w-full max-w-sm shadow-2xl relative animate-slideUp">
              <button
                onClick={() => setShowForgotModal(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-900 transition-colors"
              >
                ✕
              </button>

              <h2 className="text-2xl font-black text-gray-900 mb-2 text-center">
                {resetStep === 1 ? "Forgot Password" : "Reset Password"}
              </h2>
              <p className="text-gray-400 text-xs mb-6 text-center font-medium">
                {resetStep === 1
                  ? "Enter your email to receive an OTP."
                  : `Enter the OTP sent to ${forgotEmail}`}
              </p>

              {resetStep === 1 ? (
                <form onSubmit={handleSendResetOtp} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
                    <input
                      type="email"
                      placeholder="name@example.com"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      required
                      className="w-full rounded-xl px-4 py-3 text-sm bg-pastel-grey/30 border border-transparent focus:outline-none focus:ring-2 focus:ring-pastel-lavender focus:bg-white transition-all"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loadingReset}
                    className="w-full py-3 bg-gray-900 text-white rounded-full font-bold text-sm tracking-wide transition-all hover:bg-gray-800 disabled:opacity-50"
                  >
                    {loadingReset ? "Sending..." : "Send OTP"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">OTP</label>
                    <input
                      type="text"
                      placeholder="123456"
                      value={forgotOtp}
                      onChange={(e) => setForgotOtp(e.target.value)}
                      required
                      className="w-full rounded-xl px-4 py-3 text-sm bg-pastel-grey/30 border border-transparent focus:outline-none focus:ring-2 focus:ring-pastel-mint focus:bg-white transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">New Password</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      className="w-full rounded-xl px-4 py-3 text-sm bg-pastel-grey/30 border border-transparent focus:outline-none focus:ring-2 focus:ring-pastel-lavender focus:bg-white transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Confirm Password</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      required
                      className="w-full rounded-xl px-4 py-3 text-sm bg-pastel-grey/30 border border-transparent focus:outline-none focus:ring-2 focus:ring-pastel-lavender focus:bg-white transition-all"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loadingReset}
                    className="w-full py-3 bg-gray-900 text-white rounded-full font-bold text-sm tracking-wide transition-all hover:bg-gray-800 disabled:opacity-50"
                  >
                    {loadingReset ? "Resetting..." : "Reset Password"}
                  </button>
                </form>
              )}
            </div>
          </div>
        )
      }

      {/* REGISTER MODAL */}
      {
        showRegisterModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="bg-white rounded-[32px] p-6 w-full max-w-lg shadow-2xl relative animate-slideUp my-8">
              <button
                onClick={() => setShowRegisterModal(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-900 transition-colors z-20"
              >
                ✕
              </button>

              <h2 className="text-2xl font-black text-gray-900 mb-2 text-center">Create Account</h2>
              <p className="text-gray-400 text-xs mb-6 text-center font-medium">Join us and start shopping today.</p>

              <form onSubmit={handleRegister} className="space-y-3 relative z-10">
                <div className="flex gap-4">
                  <div className="space-y-2 flex-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">First Name</label>
                    <input
                      type="text"
                      placeholder="John"
                      value={regFirstName}
                      onChange={(e) => setRegFirstName(e.target.value)}
                      required
                      className="w-full rounded-xl px-4 py-2.5 text-sm bg-pastel-grey/30 border border-transparent focus:outline-none focus:ring-2 focus:ring-pastel-mint focus:bg-white focus:border-pastel-mint transition-all"
                    />
                  </div>
                  <div className="space-y-2 flex-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Last Name</label>
                    <input
                      type="text"
                      placeholder="Doe"
                      value={regLastName}
                      onChange={(e) => setRegLastName(e.target.value)}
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
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    required
                    className="w-full rounded-xl px-4 py-2.5 text-sm bg-pastel-grey/30 border border-transparent focus:outline-none focus:ring-2 focus:ring-pastel-blue focus:bg-white focus:border-pastel-blue transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Phone Number</label>
                  <input
                    type="tel"
                    placeholder="123-456-7890"
                    value={regPhoneNumber}
                    onChange={(e) => setRegPhoneNumber(e.target.value)}
                    required
                    className="w-full rounded-xl px-4 py-2.5 text-sm bg-pastel-grey/30 border border-transparent focus:outline-none focus:ring-2 focus:ring-pastel-blue focus:bg-white focus:border-pastel-blue transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Password</label>
                  <div className="relative">
                    <input
                      type={regShowPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      required
                      className="w-full rounded-xl px-4 py-2.5 text-sm bg-pastel-grey/30 border border-transparent focus:outline-none focus:ring-2 focus:ring-pastel-lavender focus:bg-white focus:border-pastel-lavender transition-all"
                    />
                    <span onClick={() => setRegShowPassword(!regShowPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-gray-400">
                      {regShowPassword ? <LuEyeOff size={18} /> : <LuEye size={18} />}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Confirm Password</label>
                  <div className="relative">
                    <input
                      type={regShowConfirmPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={regConfirmPassword}
                      onChange={(e) => setRegConfirmPassword(e.target.value)}
                      required
                      className="w-full rounded-xl px-4 py-2.5 text-sm bg-pastel-grey/30 border border-transparent focus:outline-none focus:ring-2 focus:ring-pastel-lavender focus:bg-white focus:border-pastel-lavender transition-all"
                    />
                    <span onClick={() => setRegShowConfirmPassword(!regShowConfirmPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-gray-400">
                      {regShowConfirmPassword ? <LuEyeOff size={18} /> : <LuEye size={18} />}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">OTP</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Enter OTP"
                      value={regOtp}
                      onChange={(e) => setRegOtp(e.target.value)}
                      required
                      className="w-full rounded-xl px-4 py-2.5 text-sm bg-pastel-grey/30 border border-transparent focus:outline-none focus:ring-2 focus:ring-pastel-mint focus:bg-white focus:border-pastel-mint transition-all flex-1"
                    />
                    <button
                      type="button"
                      onClick={handleRegSendOtp}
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
                  disabled={regLoading}
                  className="w-full py-3 bg-gray-900 text-white rounded-full font-bold text-sm tracking-wide transition-all duration-300 hover:bg-gray-800 hover:shadow-xl disabled:opacity-50 mt-2"
                >
                  {regLoading ? "Creating account..." : "Register Now"}
                </button>
              </form>

              <p className="mt-4 text-center text-xs text-gray-500 font-medium">
                Already have an account?{" "}
                <button onClick={() => setShowRegisterModal(false)} className="text-gray-900 font-bold hover:underline decoration-pastel-blue decoration-2 underline-offset-4">
                  Login here
                </button>
              </p>
            </div>
          </div>
        )
      }
    </div >
  );
}

export default Login;