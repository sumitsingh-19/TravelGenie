import { useState } from "react";
import {
  X,
  KeyRound,
  Mail,
  LockKeyhole,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Eye,
  EyeOff,
  Copy,
  Check,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function ForgotPasswordModal({ isOpen, onClose, defaultEmail = "" }) {
  const { forgotPassword, resetPassword } = useAuth();

  const [step, setStep] = useState(1); // 1 = Request OTP, 2 = Verify OTP & Set Password
  const [email, setEmail] = useState(defaultEmail);
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!email) {
      setError("Please enter your registered email address.");
      return;
    }

    try {
      setLoading(true);
      const res = await forgotPassword(email);
      setGeneratedOtp(res.otp);
      setOtp(res.otp); // Pre-fill for ultra-smooth UX
      setStep(2);
      setSuccessMsg("Verification code generated! Enter your new password below.");
    } catch (err) {
      console.error("Forgot password error:", err);
      setError(err.response?.data?.message || "Failed to generate verification code.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!otp) {
      setError("Please enter the 6-digit verification code.");
      return;
    }

    if (!newPassword || newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      const res = await resetPassword(email, otp, newPassword);
      setSuccessMsg(res.message || "Password reset successful! You can now log in.");
      setTimeout(() => {
        onClose();
        setStep(1);
        setOtp("");
        setNewPassword("");
        setConfirmPassword("");
        setSuccessMsg("");
      }, 2000);
    } catch (err) {
      console.error("Reset password error:", err);
      setError(err.response?.data?.message || "Failed to reset password.");
    } finally {
      setLoading(false);
    }
  };

  const copyCode = () => {
    navigator.clipboard.writeText(generatedOtp);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#12151c] rounded-[28px] max-w-[480px] w-full p-6 sm:p-7 shadow-2xl border border-[#eaeaea] dark:border-[#222731] my-6 relative overflow-hidden">
        {/* Top Glow Ribbon */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-[#ff573d] via-amber-500 to-emerald-500" />

        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#f0f0f0] dark:border-[#222731]">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#ff573d]/10 text-[#ff573d] flex items-center justify-center shadow-inner shrink-0">
              <KeyRound size={22} />
            </div>
            <div>
              <h3 className="text-[20px] font-extrabold text-[#1a1a1a] dark:text-white tracking-tight">
                {step === 1 ? "Forgot Password" : "Reset Your Password"}
              </h3>
              <p className="text-[12px] text-[#666] dark:text-[#94a3b8]">
                {step === 1 ? "We'll verify your email and generate a reset code" : "Set a new secure password for your account"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#f4f4f4] dark:bg-[#1e232c] text-[#666] dark:text-[#aaa] flex items-center justify-center hover:bg-[#e8e8e8] dark:hover:bg-[#28303d] transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* ALERTS */}
        {error && (
          <div className="mt-4 p-3 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-400 text-[13px]">
            {error}
          </div>
        )}
        {successMsg && (
          <div className="mt-4 p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 text-[13px] flex items-center gap-2">
            <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* STEP 1: REQUEST OTP */}
        {step === 1 && (
          <form onSubmit={handleRequestOtp} className="space-y-4 pt-5">
            <div>
              <label className="text-[12px] font-bold uppercase tracking-wider text-[#777] dark:text-[#94a3b8] block mb-1.5">
                Registered Email Address
              </label>
              <div className="relative">
                <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#999]" />
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-[50px] pl-11 pr-4 rounded-2xl border border-[#eaeaea] dark:border-[#2b3342] bg-white dark:bg-[#181d26] text-[14px] text-[#202020] dark:text-white placeholder-[#999] outline-none focus:border-[#ff573d] transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-[50px] rounded-2xl bg-[#ff573d] hover:bg-[#f44d33] text-white text-[14px] font-bold flex items-center justify-center gap-2 shadow-sm hover:shadow transition disabled:opacity-60 cursor-pointer"
            >
              {loading ? (
                <>
                  <Sparkles size={18} className="animate-spin" />
                  <span>Verifying Account...</span>
                </>
              ) : (
                <>
                  <span>Send Reset Code</span>
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>
        )}

        {/* STEP 2: VERIFY OTP & RESET PASSWORD */}
        {step === 2 && (
          <form onSubmit={handleResetPassword} className="space-y-4 pt-4">
            {/* Display Generated OTP badge for instant testability */}
            {generatedOtp && (
              <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 block">
                    Your 6-Digit Verification Code:
                  </span>
                  <span className="text-[20px] font-black text-amber-900 dark:text-amber-200 tracking-widest">
                    {generatedOtp}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={copyCode}
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#202734] border border-amber-200 dark:border-amber-800 text-[12px] font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5 shadow-2xs hover:bg-amber-100 dark:hover:bg-[#263042] transition"
                >
                  {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                  <span>{copied ? "Copied!" : "Copy Code"}</span>
                </button>
              </div>
            )}

            <div>
              <label className="text-[12px] font-bold uppercase tracking-wider text-[#777] dark:text-[#94a3b8] block mb-1.5">
                6-Digit Verification Code
              </label>
              <input
                type="text"
                required
                maxLength={6}
                placeholder="123456"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full h-[50px] px-4 rounded-2xl border border-[#eaeaea] dark:border-[#2b3342] bg-white dark:bg-[#181d26] text-[18px] text-center font-bold tracking-widest text-[#202020] dark:text-white outline-none focus:border-[#ff573d] transition"
              />
            </div>

            <div>
              <label className="text-[12px] font-bold uppercase tracking-wider text-[#777] dark:text-[#94a3b8] block mb-1.5">
                New Password
              </label>
              <div className="relative">
                <LockKeyhole size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#999]" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="At least 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full h-[50px] pl-11 pr-11 rounded-2xl border border-[#eaeaea] dark:border-[#2b3342] bg-white dark:bg-[#181d26] text-[14px] text-[#202020] dark:text-white placeholder-[#999] outline-none focus:border-[#ff573d] transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#999] hover:text-[#555]"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div>
              <label className="text-[12px] font-bold uppercase tracking-wider text-[#777] dark:text-[#94a3b8] block mb-1.5">
                Confirm New Password
              </label>
              <div className="relative">
                <LockKeyhole size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#999]" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full h-[50px] pl-11 pr-4 rounded-2xl border border-[#eaeaea] dark:border-[#2b3342] bg-white dark:bg-[#181d26] text-[14px] text-[#202020] dark:text-white placeholder-[#999] outline-none focus:border-[#ff573d] transition"
                />
              </div>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-1/3 h-[50px] rounded-2xl border border-[#eaeaea] dark:border-[#2b3342] text-[13px] font-bold text-[#666] dark:text-[#aaa] hover:bg-[#f8f8f8] dark:hover:bg-[#1e232c] transition"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 h-[50px] rounded-2xl bg-[#ff573d] hover:bg-[#f44d33] text-white text-[14px] font-bold flex items-center justify-center gap-2 shadow-sm hover:shadow transition disabled:opacity-60 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Sparkles size={18} className="animate-spin" />
                    <span>Updating Password...</span>
                  </>
                ) : (
                  <span>Update Password</span>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
