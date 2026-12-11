import { Sun, Moon } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

export default function ThemeToggle({ className = "", showLabel = false }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={isDark ? "Switch to Light Mode (Warm Beige)" : "Switch to Dark Mode (Obsidian)"}
      aria-label="Toggle color theme"
      className={`
        relative inline-flex items-center justify-center
        h-10 px-3 rounded-full
        border transition-all duration-300 select-none
        ${
          isDark
            ? "bg-[#1e232d] border-[#303846] text-[#ff735c] hover:border-[#ff735c]/50 hover:bg-[#252b37] shadow-[0_2px_10px_rgba(0,0,0,0.3)]"
            : "bg-white border-[#e5e1d8] text-[#ff573d] hover:border-[#ff573d]/40 hover:bg-[#faf7f2] shadow-xs hover:shadow-sm"
        }
        ${className}
      `}
    >
      <div className="flex items-center gap-2">
        <span className="relative flex items-center justify-center w-5 h-5">
          {isDark ? (
            <Sun size={17} className="transition-transform duration-500 rotate-0 scale-100 text-amber-400" />
          ) : (
            <Moon size={17} className="transition-transform duration-500 rotate-0 scale-100 text-[#ff573d]" />
          )}
        </span>
        {showLabel && (
          <span className="text-[13px] font-medium tracking-tight">
            {isDark ? "Light Mode" : "Dark Mode"}
          </span>
        )}
      </div>
    </button>
  );
}
