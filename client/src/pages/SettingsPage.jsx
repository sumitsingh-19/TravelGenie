import { useState } from "react";
import {
  User,
  CheckCircle,
  Save,
  Compass,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

function SettingsPage() {
  const { user, updateUserProfile } = useAuth();

  const [activeTab, setActiveTab] = useState("profile"); // "profile" | "preferences"

  const [formData, setFormData] = useState({
    name: user?.name || "Traveler",
    email: user?.email || "user@travelgenie.com",
    homeCurrency: "INR (₹)",
    defaultPace: "Balanced",
    defaultBudget: "35000",
    dietary: "Vegetarian",
  });

  const [toast, setToast] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    updateUserProfile({ name: formData.name });
    setToast("Settings saved successfully!");
    setTimeout(() => setToast(""), 3000);
  };

  const tabs = [
    { id: "profile", label: "Profile", icon: User },
    { id: "preferences", label: "Travel Preferences", icon: Compass },
  ];

  return (
    <div className="max-w-[950px] mx-auto space-y-8 pb-16">
      {/* PAGE HEADER */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[11px] font-bold text-[#ff573d] uppercase tracking-wider bg-[#ff573d]/10 px-2.5 py-0.5 rounded-full">
            Preferences & Account
          </span>
        </div>
        <h1 className="text-[30px] md:text-[34px] font-extrabold text-[#202020] dark:text-white tracking-tight">
          Settings & Profile
        </h1>
        <p className="text-[14px] text-[#777] dark:text-[#94a3b8]">
          Manage your traveler profile, default itinerary pacing, currency, and dietary preferences
        </p>
      </div>

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-[14px] font-semibold rounded-2xl flex items-center gap-2 shadow-xs animate-in fade-in">
          <CheckCircle size={18} className="shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* ========================================================
          ORGANIZED TAB NAVIGATION
      ========================================================= */}
      <div className="flex items-center gap-2 border-b border-[#eae5db] dark:border-[#222731] pb-2 overflow-x-auto no-print">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 rounded-2xl text-[14px] font-bold flex items-center gap-2 transition shrink-0 cursor-pointer ${
                isActive
                  ? "bg-[#ff573d] text-white shadow-[0_4px_14px_rgba(255,87,61,0.28)]"
                  : "bg-white dark:bg-[#14171f] text-[#666] dark:text-[#cbd5e1] border border-[#eaeaea] dark:border-[#262c38] hover:bg-[#fafafa] dark:hover:bg-[#1a1f29]"
              }`}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* ========================================================
            TAB 1: USER PROFILE
        ========================================================= */}
        {activeTab === "profile" && (
          <div className="bg-white dark:bg-[#14171f] rounded-[28px] border border-[#eae5db] dark:border-[#222731] p-6 md:p-8 shadow-xs space-y-6 animate-in fade-in duration-200">
            <div className="flex items-center gap-3 pb-4 border-b border-[#eee] dark:border-[#222731]">
              <div className="w-11 h-11 rounded-2xl bg-[#ff573d]/10 text-[#ff573d] flex items-center justify-center shrink-0">
                <User size={22} />
              </div>
              <div>
                <h3 className="text-[18px] font-bold text-[#202020] dark:text-white">User Profile</h3>
                <p className="text-[12px] text-[#777] dark:text-[#94a3b8]">Your identity across itineraries and group travel invites</p>
              </div>
            </div>

            {/* AVATAR BADGE */}
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#fafafa] dark:bg-[#181d26] border border-[#eee] dark:border-[#252e3d]">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#ff573d] to-[#ff8c42] text-white flex items-center justify-center text-[22px] font-black shadow-md shrink-0">
                {formData.name ? formData.name.charAt(0).toUpperCase() : "T"}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="text-[16px] font-bold text-[#202020] dark:text-white truncate">
                    {formData.name}
                  </h4>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                    Verified Traveler
                  </span>
                </div>
                <p className="text-[12px] text-[#777] dark:text-[#94a3b8] truncate mt-0.5">
                  {formData.email}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="text-[13px] font-bold text-[#333] dark:text-[#cbd5e1]">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full h-[48px] px-4 rounded-xl border border-[#d5d5d5] dark:border-[#282f3a] bg-white dark:bg-[#1e232c] text-[#202020] dark:text-white text-[14px] outline-none focus:border-[#ff573d] mt-1.5 transition"
                />
              </div>

              <div>
                <label className="text-[13px] font-bold text-[#333] dark:text-[#cbd5e1]">
                  Email Address
                </label>
                <input
                  type="email"
                  disabled
                  value={formData.email}
                  className="w-full h-[48px] px-4 rounded-xl border border-[#e5e5e5] dark:border-[#282f3a] bg-[#f9f9f9] dark:bg-[#181c24] text-[#777] dark:text-[#64748b] text-[14px] outline-none mt-1.5 cursor-not-allowed"
                />
                <span className="text-[11px] text-[#999] dark:text-[#64748b] mt-1 inline-block">
                  Managed via authentication credentials
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-[#eee] dark:border-[#222731] flex justify-end">
              <button
                type="submit"
                className="h-[46px] px-7 rounded-full bg-[#ff573d] text-white text-[14px] font-bold flex items-center gap-2 hover:bg-[#f44d33] shadow-xs transition cursor-pointer"
              >
                <Save size={16} />
                <span>Save Profile</span>
              </button>
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 2: TRAVEL PREFERENCES
        ========================================================= */}
        {activeTab === "preferences" && (
          <div className="bg-white dark:bg-[#14171f] rounded-[28px] border border-[#eae5db] dark:border-[#222731] p-6 md:p-8 shadow-xs space-y-6 animate-in fade-in duration-200">
            <div className="flex items-center gap-3 pb-4 border-b border-[#eee] dark:border-[#222731]">
              <div className="w-11 h-11 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <Compass size={22} />
              </div>
              <div>
                <h3 className="text-[18px] font-bold text-[#202020] dark:text-white">Travel Parameters</h3>
                <p className="text-[12px] text-[#777] dark:text-[#94a3b8]">Default itinerary generator pacing, currency, and dietary constraints</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="text-[13px] font-bold text-[#333] dark:text-[#cbd5e1]">
                  Default Trip Pacing
                </label>
                <select
                  value={formData.defaultPace}
                  onChange={(e) => setFormData({ ...formData, defaultPace: e.target.value })}
                  className="w-full h-[48px] px-3.5 rounded-xl border border-[#d5d5d5] dark:border-[#282f3a] bg-white dark:bg-[#1e232c] text-[#202020] dark:text-white text-[14px] outline-none focus:border-[#ff573d] mt-1.5 transition"
                >
                  <option value="Relaxed">Relaxed (2-3 stops/day, low fatigue)</option>
                  <option value="Balanced">Balanced (4-5 stops/day, standard itinerary)</option>
                  <option value="Packed">Packed (6+ stops/day, maximum sights)</option>
                  <option value="Adventure">Adventure (Active, outdoor hiking & trails)</option>
                </select>
                <span className="text-[11px] text-[#888] dark:text-[#718096] mt-1 inline-block">
                  Sets default density for new itinerary generations
                </span>
              </div>

              <div>
                <label className="text-[13px] font-bold text-[#333] dark:text-[#cbd5e1]">
                  Primary Display Currency
                </label>
                <select
                  value={formData.homeCurrency}
                  onChange={(e) => setFormData({ ...formData, homeCurrency: e.target.value })}
                  className="w-full h-[48px] px-3.5 rounded-xl border border-[#d5d5d5] dark:border-[#282f3a] bg-white dark:bg-[#1e232c] text-[#202020] dark:text-white text-[14px] outline-none focus:border-[#ff573d] mt-1.5 transition"
                >
                  <option value="INR (₹)">Indian Rupee (INR ₹)</option>
                  <option value="USD ($)">US Dollar (USD $)</option>
                  <option value="EUR (€)">Euro (EUR €)</option>
                </select>
                <span className="text-[11px] text-[#888] dark:text-[#718096] mt-1 inline-block">
                  All activity costs and budgets format in this currency
                </span>
              </div>

              <div>
                <label className="text-[13px] font-bold text-[#333] dark:text-[#cbd5e1]">
                  Default Budget Tier
                </label>
                <select
                  value={formData.defaultBudget}
                  onChange={(e) => setFormData({ ...formData, defaultBudget: e.target.value })}
                  className="w-full h-[48px] px-3.5 rounded-xl border border-[#d5d5d5] dark:border-[#282f3a] bg-white dark:bg-[#1e232c] text-[#202020] dark:text-white text-[14px] outline-none focus:border-[#ff573d] mt-1.5 transition"
                >
                  <option value="20000">Backpacker (₹20,000 / trip)</option>
                  <option value="35000">Standard / Moderate (₹35,000 / trip)</option>
                  <option value="75000">Comfort & Premium (₹75,000 / trip)</option>
                  <option value="150000">Luxury (₹1,50,000+ / trip)</option>
                </select>
              </div>

              <div>
                <label className="text-[13px] font-bold text-[#333] dark:text-[#cbd5e1]">
                  Dietary Preferences
                </label>
                <select
                  value={formData.dietary}
                  onChange={(e) => setFormData({ ...formData, dietary: e.target.value })}
                  className="w-full h-[48px] px-3.5 rounded-xl border border-[#d5d5d5] dark:border-[#282f3a] bg-white dark:bg-[#1e232c] text-[#202020] dark:text-white text-[14px] outline-none focus:border-[#ff573d] mt-1.5 transition"
                >
                  <option value="Vegetarian">Vegetarian (No meat)</option>
                  <option value="Vegan">Vegan (100% plant-based)</option>
                  <option value="Halal">Halal friendly</option>
                  <option value="Gluten-Free">Gluten-Free</option>
                  <option value="No Restrictions">No Dietary Restrictions</option>
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-[#eee] dark:border-[#222731] flex justify-end">
              <button
                type="submit"
                className="h-[46px] px-7 rounded-full bg-[#ff573d] text-white text-[14px] font-bold flex items-center gap-2 hover:bg-[#f44d33] shadow-xs transition cursor-pointer"
              >
                <Save size={16} />
                <span>Save Travel Preferences</span>
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}

export default SettingsPage;
