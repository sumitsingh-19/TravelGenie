import { Sun, Moon } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

export default function ThemeToggle({ className = "", showLabel = false }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className={`inline-flex items-center gap-2 shrink-0 ${className}`}>
      <button
        type="button"
        role="switch"
        aria-checked={!isDark}
        onClick={toggleTheme}
        title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
        aria-label="Toggle color theme"
        className={`
          relative inline-flex items-center w-[46px] h-[26px] rounded-full p-[3px]
          transition-colors duration-300 ease-out border select-none shrink-0
          focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff573d]/60
          ${
            isDark
              ? "bg-[#1e1e21] border-white/15 hover:border-white/25"
              : "bg-[#ff573d] border-[#ff573d] shadow-[0_4px_14px_rgba(255,87,61,0.4)]"
          }
        `}
      >
        {/* Subtle track icons */}
        <Moon
          size={11}
          className={`absolute left-[6px] transition-opacity duration-300 ${
            isDark ? "opacity-0" : "opacity-80 text-white"
          }`}
        />
        <Sun
          size={11}
          className={`absolute right-[6px] transition-opacity duration-300 ${
            isDark ? "opacity-70 text-amber-300" : "opacity-0"
          }`}
        />

        {/* Sliding circular knob */}
        <span
          className={`
            relative z-10 w-[18px] h-[18px] rounded-full bg-white shadow-sm
            transform transition-transform duration-300 ease-out flex items-center justify-center
            ${isDark ? "translate-x-0" : "translate-x-[20px]"}
          `}
        />
      </button>
      {showLabel && (
        <span className="text-[13px] font-medium tracking-tight text-current">
          {isDark ? "Dark" : "Light"}
        </span>
      )}
    </div>
  );
}
