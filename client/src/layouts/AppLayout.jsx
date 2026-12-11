import { useState } from "react";
import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Compass,
  Sparkles,
  Bookmark,
  CreditCard,
  Bot,
  Settings,
  LogOut,
  Menu,
  X,
  Plus,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import ThemeToggle from "../components/ThemeToggle";
import AmbientBackground from "../components/AmbientBackground";

function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { label: "My Trips", path: "/trips", icon: Compass },
    { label: "Plan a Trip", path: "/trips/new", icon: Sparkles, highlight: true },
    { label: "Saved Places", path: "/saved", icon: Bookmark },
    { label: "Expenses", path: "/expenses", icon: CreditCard },
    { label: "AI Assistant", path: "/assistant", icon: Bot },
    { label: "Settings", path: "/settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#fbf9f5] dark:bg-[#0d0f12] flex relative overflow-x-clip transition-colors duration-300">
      {/* AMBIENT WARM BEIGE & ABSTRACT ORANGE GLOW */}
      <AmbientBackground />

      {/* ========================================================
          DESKTOP SIDEBAR (FIXED TO VIEWPORT)
      ========================================================= */}
      <aside
        className="
          hidden
          lg:flex
          flex-col
          fixed
          left-0
          top-0
          bottom-0
          w-[275px]
          h-screen
          bg-white/90
          dark:bg-[#14171d]/90
          backdrop-blur-md
          border-r
          border-[#eae5db]
          dark:border-[#222731]
          p-6
          z-30
          overflow-y-auto
          transition-colors duration-300
        "
      >
        {/* LOGO & THEME TOGGLE */}
        <div className="mb-8 flex items-center justify-between">
          <div
            onClick={() => navigate("/")}
            className="cursor-pointer flex items-center gap-1 group"
            title="Return to TravelGenie Home"
          >
            <div className="text-[25px] font-semibold tracking-[-0.5px] text-[#202020] dark:text-white transition group-hover:opacity-85">
              Travel<span className="font-normal text-[#ff573d]">Genie</span>
            </div>
          </div>
          <ThemeToggle />
        </div>

        {/* NAVIGATION LINKS */}
        <nav className="flex-1 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              location.pathname === item.path ||
              (item.path !== "/dashboard" && location.pathname.startsWith(item.path));

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={`
                  flex items-center gap-3.5 px-4 py-3 rounded-2xl text-[15px] font-medium transition-all
                  ${
                    item.highlight && !isActive
                      ? "bg-[#ff573d]/10 text-[#ff573d] hover:bg-[#ff573d]/15"
                      : isActive
                      ? "bg-[#ff573d] text-white shadow-[0_4px_14px_rgba(255,87,61,0.28)]"
                      : "text-[#555] dark:text-[#94a3b8] hover:bg-[#f6f2e9] dark:hover:bg-[#1e232c] hover:text-[#202020] dark:hover:text-white"
                  }
                `}
              >
                <Icon size={20} strokeWidth={isActive ? 2.2 : 1.8} />
                <span>{item.label}</span>
                {item.highlight && !isActive && (
                  <span className="ml-auto text-[10px] font-bold uppercase tracking-wider bg-[#ff573d] text-white px-1.5 py-0.5 rounded-md">
                    AI
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* QUICK PLAN BUTTON */}
        <div className="pt-4 border-t border-[#eae5db] dark:border-[#222731]">
          <button
            type="button"
            onClick={() => navigate("/trips/new")}
            className="w-full h-[48px] rounded-full bg-[#202020] dark:bg-[#ff573d] text-white text-[14px] font-medium flex items-center justify-center gap-2 hover:bg-[#333] dark:hover:bg-[#f44d33] shadow-sm hover:shadow transition"
          >
            <Plus size={18} />
            <span>New Itinerary</span>
          </button>
        </div>

        {/* USER PROFILE & LOGOUT */}
        <div className="pt-4 mt-4 border-t border-[#eae5db] dark:border-[#222731] flex items-center justify-between">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#ff573d] to-[#ff8c42] flex items-center justify-center text-white font-semibold text-[15px] shrink-0 shadow-xs">
              {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
            </div>
            <div className="truncate">
              <p className="text-[14px] font-medium text-[#202020] dark:text-white truncate">
                {user?.name || "Traveler"}
              </p>
              <p className="text-[12px] text-[#777] dark:text-[#94a3b8] truncate">
                {user?.email || "user@travelgenie.com"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Logout"
            className="p-2 text-[#777] dark:text-[#94a3b8] hover:text-[#ff573d] rounded-xl hover:bg-[#ff573d]/10 transition"
          >
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      {/* ========================================================
          MOBILE DRAWER / HEADER
      ========================================================= */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white/90 dark:bg-[#14171d]/90 backdrop-blur-md border-b border-[#eae5db] dark:border-[#222731] px-4 flex items-center justify-between z-40 transition-colors">
        <div
          onClick={() => navigate("/")}
          className="cursor-pointer text-[22px] font-semibold tracking-[-0.5px] text-[#202020] dark:text-white"
          title="Return to TravelGenie Home"
        >
          Travel<span className="font-normal text-[#ff573d]">Genie</span>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl text-[#333] dark:text-white hover:bg-[#f6f2e9] dark:hover:bg-[#1e232c]"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex">
          <div className="w-[280px] bg-white dark:bg-[#14171d] border-r border-[#eae5db] dark:border-[#222731] h-full p-6 flex flex-col transition-colors">
            <div className="flex items-center justify-between mb-8">
              <div
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate("/");
                }}
                className="cursor-pointer text-[24px] font-semibold tracking-[-0.5px] text-[#202020] dark:text-white"
                title="Return to TravelGenie Home"
              >
                Travel<span className="font-normal text-[#ff573d]">Genie</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-[#666] dark:text-[#aaa]"
              >
                <X size={20} />
              </button>
            </div>

            <nav className="flex-1 space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3.5 px-4 py-3 rounded-2xl text-[15px] font-medium ${
                      isActive
                        ? "bg-[#ff573d] text-white"
                        : "text-[#555] dark:text-[#94a3b8] hover:bg-[#f6f2e9] dark:hover:bg-[#1e232c]"
                    }`}
                  >
                    <Icon size={20} />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>

            <div className="pt-4 border-t border-[#eae5db] dark:border-[#222731] flex items-center justify-between">
              <span className="text-[14px] text-[#333] dark:text-white font-medium">{user?.name}</span>
              <button
                type="button"
                onClick={handleLogout}
                className="text-red-500 text-[14px] font-medium"
              >
                Logout
              </button>
            </div>
          </div>
          <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* ========================================================
          MAIN CONTENT VIEWPORT
      ========================================================= */}
      <main className="flex-1 flex flex-col min-w-0 pt-16 lg:pt-0 lg:pl-[275px] relative z-10">
        <div className="flex-1 p-5 md:p-8 lg:p-10 max-w-[1500px] w-full mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default AppLayout;
