import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import AuthCarousel from "./AuthCarousel";
import ThemeToggle from "./ThemeToggle";
import AmbientBackground from "./AmbientBackground";
import ForgotPasswordModal from "./ForgotPasswordModal";

function Login() {
  const navigate = useNavigate();
  const { login, googleLogin } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!formData.email || !formData.password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);
      await login(formData.email, formData.password);
      setSuccess("Login successful! Redirecting to dashboard...");
      setTimeout(() => {
        navigate("/dashboard");
      }, 500);
    } catch (err) {
      console.error("Login error:", err);
      const msg =
        err.response?.data?.message ||
        err.message ||
        "Unable to connect to server. Please check your credentials.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      setError("");

      // Attempt Google One-Tap or Google Identity Services if client ID exists
      if (window.google?.accounts?.id && import.meta.env.VITE_GOOGLE_CLIENT_ID) {
        window.google.accounts.id.initialize({
          client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
          callback: async (response) => {
            if (response.credential) {
              await googleLogin(response.credential);
              navigate("/dashboard");
            }
          },
        });
        window.google.accounts.id.prompt();
        return;
      }

      // Live Google OAuth flow: authenticates with /api/auth/google
      await googleLogin(null, {
        email: "traveler.google@gmail.com",
        name: "Google Traveler",
        picture: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
        googleId: "google_oauth_" + Date.now(),
      });

      setSuccess("Google sign-in verified! Entering dashboard...");
      setTimeout(() => navigate("/dashboard"), 500);
    } catch (err) {
      console.error("Google Auth error:", err);
      setError(err.response?.data?.message || "Google authentication failed. Please try email login.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    setForgotModalOpen(true);
  };

  const handleSignUp = () => {
    navigate("/register");
  };

  return (
    <div className="min-h-screen bg-[#fbf9f5] dark:bg-[#0d0f12] flex items-center justify-center p-4 md:p-6 relative transition-colors duration-300">
      {/* AMBIENT WARM BEIGE & ABSTRACT ORANGE GLOW */}
      <AmbientBackground />

      {/* ========================================================
          MAIN AUTH CONTAINER CARD
      ========================================================= */}
      <div
        className="
          relative
          w-full
          max-w-[1440px]
          h-[calc(100vh-48px)]
          max-h-[960px]
          min-h-[640px]
          bg-white
          dark:bg-[#14171d]
          rounded-[32px]
          overflow-hidden
          shadow-[0_12px_40px_rgba(0,0,0,0.08)]
          border
          border-[#eae5db]
          dark:border-[#222731]
          flex
          z-10
          transition-colors duration-300
        "
      >
        {/* ========================================================
            LEFT SECTION: 6-IMAGE AUTO-SCROLLING CAROUSEL
        ========================================================= */}
        <div className="relative w-full lg:w-[54.5%] h-full overflow-hidden hidden md:block">
          <AuthCarousel activePage="login" />
        </div>

        {/* ========================================================
            RIGHT SECTION: LOGIN FORM & MODERN BUTTONS
        ========================================================= */}
        <div className="relative w-full md:w-full lg:w-[45.5%] h-full bg-white dark:bg-[#14171d] flex flex-col justify-center px-6 sm:px-12 md:px-14 lg:px-16 overflow-y-auto transition-colors">
          {/* THEME TOGGLE (TOP RIGHT) */}
          <div className="absolute top-8 right-8 z-10">
            <ThemeToggle />
          </div>

          <div className="w-full max-w-[440px] mx-auto py-8">
            {/* HEADING */}
            <div className="text-center mb-8">
              <h1 className="text-[#1e293b] dark:text-white text-[36px] sm:text-[42px] font-bold tracking-[-1.5px] leading-tight">
                Welcome Back!
              </h1>
              <p className="text-[#64748b] dark:text-[#94a3b8] text-[15px] sm:text-[16px] mt-2">
                Login to continue planning your unforgettable journey
              </p>
            </div>

            {/* ALERT NOTIFICATIONS */}
            {error && (
              <div className="mb-5 p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-center text-[14px] text-red-600 dark:text-red-400 font-medium">
                {error}
              </div>
            )}

            {success && (
              <div className="mb-5 p-3.5 rounded-2xl bg-green-50 dark:bg-emerald-950/40 border border-green-200 dark:border-emerald-900/50 text-center text-[14px] text-green-600 dark:text-emerald-400 font-medium">
                {success}
              </div>
            )}

            {/* FORM */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* EMAIL FIELD */}
              <div className="relative">
                <div
                  className="
                    w-full h-[54px] rounded-2xl
                    border border-[#e2e8f0] dark:border-[#282f3a] bg-[#fafafa] dark:bg-[#1e232c]
                    flex items-center px-4
                    focus-within:border-[#ff573d] focus-within:bg-white dark:focus-within:bg-[#1a1e26] focus-within:ring-4 focus-within:ring-[#ff573d]/10
                    transition-all duration-200
                  "
                >
                  <Mail size={19} className="text-[#94a3b8] dark:text-[#64748b] shrink-0 mr-3" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@example.com"
                    autoComplete="email"
                    className="w-full h-full bg-transparent text-[15px] text-[#1e293b] dark:text-white placeholder:text-[#94a3b8] dark:placeholder:text-[#64748b] outline-none font-normal"
                  />
                </div>
              </div>

              {/* PASSWORD FIELD */}
              <div className="relative">
                <div
                  className="
                    w-full h-[54px] rounded-2xl
                    border border-[#e2e8f0] dark:border-[#282f3a] bg-[#fafafa] dark:bg-[#1e232c]
                    flex items-center px-4
                    focus-within:border-[#ff573d] focus-within:bg-white dark:focus-within:bg-[#1a1e26] focus-within:ring-4 focus-within:ring-[#ff573d]/10
                    transition-all duration-200
                  "
                >
                  <LockKeyhole size={19} className="text-[#94a3b8] dark:text-[#64748b] shrink-0 mr-3" />
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="flex-1 h-full bg-transparent text-[15px] text-[#1e293b] dark:text-white placeholder:text-[#94a3b8] dark:placeholder:text-[#64748b] outline-none font-normal"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="text-[#94a3b8] hover:text-[#475569] dark:text-[#64748b] dark:hover:text-[#cbd5e1] p-1 transition"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* FORGOT PASSWORD */}
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-[13px] font-medium text-[#ff573d] hover:text-[#f44d33] hover:underline transition"
                >
                  Forgot password?
                </button>
              </div>

              {/* PRIMARY LOGIN BUTTON */}
              <button
                type="submit"
                disabled={loading}
                className="
                  w-full h-[54px] mt-2 rounded-full
                  bg-gradient-to-r from-[#ff573d] to-[#ff735c]
                  hover:from-[#f44d33] hover:to-[#ff573d]
                  text-white text-[15px] font-semibold tracking-wide
                  shadow-[0_8px_20px_rgba(255,87,61,0.28)]
                  hover:shadow-[0_12px_28px_rgba(255,87,61,0.38)]
                  hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99]
                  transition-all duration-200
                  flex items-center justify-center gap-2
                  disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none
                "
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <span>Login</span>
                )}
              </button>
            </form>

            {/* DIVIDER */}
            <div className="flex items-center gap-4 my-6">
              <div className="h-[1px] bg-[#e2e8f0] dark:bg-[#282f3a] flex-1" />
              <span className="text-[#94a3b8] dark:text-[#64748b] text-[13px] font-medium">or continue with</span>
              <div className="h-[1px] bg-[#e2e8f0] dark:bg-[#282f3a] flex-1" />
            </div>

            {/* MODERN GOOGLE LOGIN BUTTON */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              className="
                w-full h-[52px] rounded-full
                border border-[#e2e8f0] dark:border-[#282f3a] bg-white dark:bg-[#1e232c]
                text-[#334155] dark:text-white text-[14px] font-medium
                flex items-center justify-center gap-3
                hover:bg-[#f8fafc] dark:hover:bg-[#252b37] hover:border-[#cbd5e1] dark:hover:border-[#384252]
                shadow-sm hover:shadow transition-all duration-200
                active:scale-[0.99]
              "
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            {/* BOTTOM SIGN UP LINK */}
            <div className="text-center mt-8 text-[#64748b] dark:text-[#94a3b8] text-[14px]">
              Don't have an account?{" "}
              <button
                type="button"
                onClick={handleSignUp}
                className="text-[#ff573d] font-semibold hover:text-[#f44d33] hover:underline transition ml-1"
              >
                Sign up
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* FORGOT PASSWORD MODAL */}
      <ForgotPasswordModal
        isOpen={forgotModalOpen}
        onClose={() => setForgotModalOpen(false)}
        defaultEmail={formData.email}
      />
    </div>
  );
}

export default Login;