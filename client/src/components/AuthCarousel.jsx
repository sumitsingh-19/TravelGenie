import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  Play,
  Pause,
  Sparkles,
} from "lucide-react";
import indiaImage from "../assets/images/india.jpg";

export const AUTH_SLIDES = [
  {
    id: "india",
    image: indiaImage,
    location: "Agra, India",
    badge: "UNESCO Heritage",
    headline: "Plan Smarter, Travel Better",
    subtitle: "Timeless wonders, majestic palaces & cultural heritage",
    color: "from-amber-500/20",
  },
  {
    id: "paris",
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1600&q=85",
    location: "Paris, France",
    badge: "City of Light",
    headline: "Elegance in Every Boulevard",
    subtitle: "Golden hour over the Seine, iconic monuments & haute cuisine",
    color: "from-rose-500/20",
  },
  {
    id: "kyoto",
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1600&q=85",
    location: "Kyoto, Japan",
    badge: "Cultural Capital",
    headline: "Harmony of Past & Future",
    subtitle: "Peaceful bamboo groves, historic torii shrines & cherry blossoms",
    color: "from-purple-500/20",
  },
  {
    id: "bali",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1600&q=85",
    location: "Bali, Indonesia",
    badge: "Island of Gods",
    headline: "Tropical Island Sanctuary",
    subtitle: "Emerald rice terraces, spiritual water temples & serene sunsets",
    color: "from-emerald-500/20",
  },
  {
    id: "swiss",
    image: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=1600&q=85",
    location: "Zermatt, Switzerland",
    badge: "Alpine Wonder",
    headline: "Breathtaking Mountain Horizons",
    subtitle: "Majestic snow-capped Matterhorn & crystal alpine lakes",
    color: "from-blue-500/20",
  },
  {
    id: "santorini",
    image: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1600&q=85",
    location: "Santorini, Greece",
    badge: "Cycladic Paradise",
    headline: "Sun-Drenched Aegean Dreams",
    subtitle: "Whitewashed cliffside villas, blue domes & endless horizons",
    color: "from-cyan-500/20",
  },
];

export default function AuthCarousel({ activePage = "login" }) {
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % AUTH_SLIDES.length);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + AUTH_SLIDES.length) % AUTH_SLIDES.length);
  }, []);

  // Automatic scrolling every 4.8 seconds
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      nextSlide();
    }, 4800);

    return () => clearInterval(timer);
  }, [nextSlide, isPaused]);

  const currentSlide = AUTH_SLIDES[currentIndex];

  return (
    <div
      className="relative w-full h-full overflow-hidden select-none group"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* ========================================================
          BACKGROUND IMAGE STACK (SMOOTH CROSS-FADE)
      ========================================================= */}
      {AUTH_SLIDES.map((slide, idx) => {
        const isActive = idx === currentIndex;
        return (
          <div
            key={slide.id}
            className={`
              absolute inset-0 transition-opacity duration-1000 ease-in-out
              ${isActive ? "opacity-100 z-0 scale-100" : "opacity-0 -z-10 pointer-events-none scale-105"}
              transition-transform duration-[6000ms]
            `}
          >
            <img
              src={slide.image}
              alt={slide.location}
              className="w-full h-full object-cover object-center"
            />
            {/* Ambient Gradient Overlays for Readability & Depth */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/40" />
            <div className={`absolute inset-0 bg-gradient-to-br ${slide.color} to-transparent mix-blend-overlay`} />
          </div>
        );
      })}

      {/* ========================================================
          TOP BRAND LOGO & AUTH TABS
      ========================================================= */}
      <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between p-8 md:p-10">
        <Link
          to="/"
          className="flex items-center gap-2 text-white text-[25px] font-semibold tracking-[-0.5px] hover:opacity-90 transition group/brand"
          title="Return to TravelGenie Home"
        >
          <span>Travel<span className="font-normal text-[#ff735c]">Genie</span></span>
        </Link>

        {/* TOP AUTH TOGGLE PILL BUTTONS */}
        <div className="flex items-center gap-2 p-1 bg-black/30 backdrop-blur-md rounded-full border border-white/20 shadow-lg">
          <button
            type="button"
            onClick={() => navigate("/register")}
            className={`
              px-5 py-2 rounded-full text-[14px] font-medium transition-all duration-200
              ${
                activePage === "register"
                  ? "bg-white text-[#202020] shadow-md font-semibold"
                  : "text-white/85 hover:text-white hover:bg-white/10"
              }
            `}
          >
            Sign Up
          </button>
          <button
            type="button"
            onClick={() => navigate("/login")}
            className={`
              px-5 py-2 rounded-full text-[14px] font-medium transition-all duration-200
              ${
                activePage === "login"
                  ? "bg-white text-[#202020] shadow-md font-semibold"
                  : "text-white/85 hover:text-white hover:bg-white/10"
              }
            `}
          >
            Login
          </button>
        </div>
      </div>

      {/* ========================================================
          MODERN AESTHETIC ARROW BUTTONS (LEFT / RIGHT)
      ========================================================= */}
      <button
        type="button"
        onClick={prevSlide}
        aria-label="Previous destination"
        className="
          absolute left-6 top-1/2 -translate-y-1/2 z-20
          w-12 h-12 rounded-full
          bg-white/20 backdrop-blur-md border border-white/30
          text-white flex items-center justify-center
          hover:bg-white hover:text-[#202020] hover:scale-110 active:scale-95
          shadow-[0_8px_24px_rgba(0,0,0,0.3)]
          transition-all duration-300
          opacity-80 hover:opacity-100
        "
      >
        <ChevronLeft size={24} strokeWidth={2.2} />
      </button>

      <button
        type="button"
        onClick={nextSlide}
        aria-label="Next destination"
        className="
          absolute right-6 top-1/2 -translate-y-1/2 z-20
          w-12 h-12 rounded-full
          bg-white/20 backdrop-blur-md border border-white/30
          text-white flex items-center justify-center
          hover:bg-white hover:text-[#202020] hover:scale-110 active:scale-95
          shadow-[0_8px_24px_rgba(0,0,0,0.3)]
          transition-all duration-300
          opacity-80 hover:opacity-100
        "
      >
        <ChevronRight size={24} strokeWidth={2.2} />
      </button>

      {/* ========================================================
          BOTTOM CONTENT: DESTINATION INFO & CONTROLS DOCK
      ========================================================= */}
      <div className="absolute bottom-0 left-0 right-0 z-20 p-8 md:p-10 flex flex-col gap-5">
        {/* DESTINATION HEADLINE & BADGE */}
        <div className="space-y-2 max-w-[500px]">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/20 text-white text-[12px] font-medium shadow-sm">
              <MapPin size={12} className="text-[#ff573d]" />
              {currentSlide.location}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-[#ff573d]/90 backdrop-blur-md text-white text-[11px] font-semibold tracking-wide uppercase">
              {currentSlide.badge}
            </span>
          </div>

          <h2 className="text-white text-[28px] md:text-[34px] font-bold leading-tight tracking-[-0.6px] drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]">
            {currentSlide.headline}
          </h2>

          <p className="text-white/80 text-[14px] md:text-[15px] leading-relaxed drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)]">
            {currentSlide.subtitle}
          </p>
        </div>

        {/* BOTTOM CONTROLS DOCK (DOTS, COUNTER, PAUSE/PLAY) */}
        <div className="flex items-center justify-between pt-2 border-t border-white/15">
          {/* SLIDE INDICATOR PILLS */}
          <div className="flex items-center gap-2">
            {AUTH_SLIDES.map((slide, idx) => {
              const isActive = idx === currentIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`
                    h-2 rounded-full transition-all duration-300
                    ${
                      isActive
                        ? "w-8 bg-[#ff573d] shadow-[0_0_12px_rgba(255,87,61,0.7)]"
                        : "w-2 bg-white/40 hover:bg-white/80 hover:w-3"
                    }
                  `}
                />
              );
            })}
          </div>

          {/* SLIDE COUNTER & AUTO-PLAY TOGGLE */}
          <div className="flex items-center gap-2.5">
            <span className="text-[12px] font-mono tracking-wider text-white/85 bg-black/30 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/15">
              0{currentIndex + 1} / 0{AUTH_SLIDES.length}
            </span>

            <button
              type="button"
              onClick={() => setIsPaused(!isPaused)}
              title={isPaused ? "Resume auto-scroll" : "Pause auto-scroll"}
              className="
                w-7 h-7 rounded-full bg-black/30 backdrop-blur-md border border-white/20
                text-white/80 hover:text-white hover:bg-black/50
                flex items-center justify-center transition
              "
            >
              {isPaused ? <Play size={11} fill="currentColor" /> : <Pause size={11} fill="currentColor" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
