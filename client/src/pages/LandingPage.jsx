import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Sparkles,
  Compass,
  MapPin,
  Calendar,
  CloudSun,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  DollarSign,
  Star,
  Search,
  Users,
  Quote,
  Globe,
  Menu,
  X,
  Check,
  Phone,
  Mail,
} from "lucide-react";
import indiaImage from "../assets/images/india.jpg";
import ThemeToggle from "../components/ThemeToggle";
import AmbientBackground from "../components/AmbientBackground";
import { StarfieldCanvas, WaveLinesCanvas } from "../components/AmbientEffects";
import { saveTripDraft } from "../services/tripDraftStorage";

function LandingPage() {
  const navigate = useNavigate();
  const [destinationInput, setDestinationInput] = useState("");
  const [heroStyle, setHeroStyle] = useState("Adventure");
  const [heroDate, setHeroDate] = useState("");
  const [heroTravelers, setHeroTravelers] = useState(2);
  const [activeSlide, setActiveSlide] = useState(0);
  const [heroParallax, setHeroParallax] = useState({ x: 0, y: 0 });
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);
  const [isDestPaused, setIsDestPaused] = useState(false);
  const [activeReview, setActiveReview] = useState(0);
  const [isReviewPaused, setIsReviewPaused] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const destScrollRef = useRef(null);
  const footerRef = useRef(null);

  const testimonials = [
    {
      name: "Rohan Verma",
      role: "Solo Explorer • Paris",
      quote:
        "When a sudden downpour hit Day 3 near the Eiffel Tower, TravelGenie pushed a live advisory, relocated my afternoon to the Musée d'Orsay, and updated transit without missing a beat.",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80",
      rating: 5,
    },
    {
      name: "Ananya Deshmukh",
      role: "Group Organizer • Goa",
      quote:
        "Coordinating 6 friends with different budgets used to take 50 WhatsApp fights. With the group vote link, everyone upvoted beach clubs and seafood shacks in minutes.",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80",
      rating: 5,
    },
    {
      name: "Siddharth Joshi",
      role: "Food & Culture • Tokyo",
      quote:
        "The budget planner suggested local food stalls and transit passes that saved us over ₹5,200—and stopped us from arriving at Tsukiji on a closed public holiday.",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80",
      rating: 5,
    },
    {
      name: "Meera Nair",
      role: "Scenic Traveler • Kashmir",
      quote:
        "We chose a relaxed pace with minimal walking. The itinerary balanced morning Dal Lake shikaras with Gulmarg gondolas without ever feeling rushed.",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80",
      rating: 5,
    },
  ];

  const heroSlides = [
    {
      name: "Vietnam",
      subtitle: "Explore",
      tagline: "Smart AI itineraries & safety at every stage of your journey",
      image: "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=1920&q=85",
    },
    {
      name: "Kashmir",
      subtitle: "Discover",
      tagline: "Real opening hours, scenic routes & budget-optimized travel plans",
      image: "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1920&q=85",
    },
    {
      name: "Bali",
      subtitle: "Experience",
      tagline: "Personalized day-by-day schedules crafted in seconds",
      image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1920&q=85",
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setFooterVisible(true);
      },
      { threshold: 0.12 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Smooth, slow delta-time auto-scroll for Popular Destinations (pauses on hover/touch)
  useEffect(() => {
    const el = destScrollRef.current;
    if (!el) return;
    let rafId;
    let lastTime = performance.now();
    let carry = 0;

    const step = (now) => {
      const dt = Math.min(50, now - lastTime);
      lastTime = now;

      if (!isDestPaused && el) {
        carry += (dt / 1000) * 24; // gentle 24px/sec glide
        if (carry >= 1) {
          const px = Math.floor(carry);
          carry -= px;
          el.scrollLeft += px;
        }
        const halfWidth = el.scrollWidth / 2;
        if (halfWidth > 0 && el.scrollLeft >= halfWidth) {
          el.scrollLeft -= halfWidth;
        }
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isDestPaused]);

  // Auto-rotate testimonials every 4.5s (pauses on hover/touch)
  useEffect(() => {
    if (isReviewPaused) return;
    const timer = setInterval(() => {
      setActiveReview((prev) => (prev + 1) % testimonials.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isReviewPaused, testimonials.length]);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      const headerOffset = 90;
      const elementPosition = el.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
      try {
        window.history.pushState(null, "", `#${id}`);
      } catch {
        // ignore
      }
    }
  };

  useEffect(() => {
    if (window.location.hash) {
      const id = window.location.hash.replace("#", "");
      const timer = setTimeout(() => {
        scrollToSection(id);
      }, 150);
      return () => clearTimeout(timer);
    }
  }, []);

  const popularDestinations = [
    {
      name: "Paris",
      country: "France",
      category: "international",
      image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80",
      rating: 4.8,
      startingBudget: 45000,
      badge: "Top Pick",
      tags: ["Eiffel Tower", "Louvre", "Café Culture"],
      tagline: "Eiffel views, historic art galleries, and charming candlelit bistros.",
    },
    {
      name: "Bali",
      country: "Indonesia",
      category: "international",
      image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80",
      rating: 4.9,
      startingBudget: 38000,
      badge: "Trending",
      tags: ["Ubud Terraces", "Temples", "Beach Sunsets"],
      tagline: "Emerald rice terraces, cliffside temples, and soothing tropical breezes.",
    },
    {
      name: "Tokyo",
      country: "Japan",
      category: "international",
      image: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80",
      rating: 4.9,
      startingBudget: 65000,
      badge: "Must Visit",
      tags: ["Shinjuku", "Bullet Trains", "Michelin Dining"],
      tagline: "Neon-lit crossings, tranquil shrines, and world-class gastronomy.",
    },
    {
      name: "Kashmir",
      country: "India",
      category: "india",
      image: "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=800&q=80",
      rating: 4.8,
      startingBudget: 22000,
      badge: "Scenic Gem",
      tags: ["Dal Lake Shikara", "Gulmarg Snow", "Pahalgam Valley"],
      tagline: "Dal Lake shikaras, snow-dusted peaks, and alpine flower meadows.",
    },
    {
      name: "Goa",
      country: "India",
      category: "india",
      image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=80",
      rating: 4.7,
      startingBudget: 15000,
      badge: "Budget Friendly",
      tags: ["Sunset Beaches", "Portuguese Villas", "Fresh Seafood"],
      tagline: "Palm-fringed golden beaches, colonial villas, and coastal nightlife.",
    },
    {
      name: "Dubai",
      country: "UAE",
      category: "international",
      image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80",
      rating: 4.7,
      startingBudget: 55000,
      badge: "Luxury",
      tags: ["Burj Khalifa", "Desert Safari", "Marina Cruise"],
      tagline: "Sky-piercing architecture, desert dune safaris, and luxury marina boardwalks.",
    },
  ];

  const filteredDestinations = popularDestinations;

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const dest = destinationInput.trim() || heroSlides[activeSlide].name;
    saveTripDraft({
      destination: dest,
      travelStyle: heroStyle,
      travelers: Number(heroTravelers) || 2,
      ...(heroDate ? { startDate: heroDate } : {}),
    });
    navigate(`/trips/new?destination=${encodeURIComponent(dest)}`);
  };

  const currentHero = heroSlides[activeSlide];

  return (
    <div className="min-h-screen bg-[#efe9df] dark:bg-black text-[#111827] dark:text-white overflow-x-hidden selection:bg-[#ff573d]/20 selection:text-[#ff573d] transition-colors duration-400 relative">
      {/* AMBIENT WARM BEIGE & ABSTRACT ORANGE GLOW */}
      <AmbientBackground />

      {/* ========================================================
          FLOATING PILL NAVBAR (SHINOVAX GLASS PILL + ORANGE ACCENT)
      ========================================================= */}
      <header className="fixed top-3 sm:top-4 left-0 right-0 z-50 px-3 sm:px-6 pointer-events-none">
        <div
          className={`pointer-events-auto max-w-[1320px] mx-auto px-4 sm:px-6 h-14 sm:h-16 rounded-full flex items-center justify-between gap-2 transition-all duration-300 backdrop-blur-xl border ${
            isScrolled
              ? "bg-white/90 dark:bg-[#0c0c0d]/90 border-black/10 dark:border-white/15 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.28)] dark:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.9)]"
              : "bg-black/45 dark:bg-[#0c0c0d]/75 border-white/15 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.45)]"
          }`}
        >
          <div
            onClick={() => navigate("/")}
            className={`cursor-pointer text-[18px] sm:text-[22px] font-bold tracking-[-0.5px] flex items-center gap-2 shrink-0 ${
              isScrolled ? "text-[#111827] dark:text-white" : "text-white"
            }`}
          >
            <span className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#ff573d] to-[#ff8c42] text-white flex items-center justify-center shadow-[0_4px_14px_rgba(255,87,61,0.45)]">
              <Compass size={16} />
            </span>
            <span>Travel<span className="font-normal text-[#ff573d]">Genie</span></span>
          </div>

          <nav
            className={`hidden md:flex items-center gap-7 text-[14px] font-medium ${
              isScrolled ? "text-[#444] dark:text-[#9a9a9a]" : "text-white/85"
            }`}
          >
            <a
              href="#destinations"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("destinations");
              }}
              className="hover:text-[#ff573d] dark:hover:text-white transition-colors"
            >
              Destinations
            </a>
            <a
              href="#features"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("features");
              }}
              className="hover:text-[#ff573d] dark:hover:text-white transition-colors"
            >
              Why TravelGenie
            </a>
            <a
              href="#stories"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("stories");
              }}
              className="hover:text-[#ff573d] dark:hover:text-white transition-colors"
            >
              Stories
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => navigate("/login")}
              className={`hidden sm:inline-flex whitespace-nowrap shrink-0 text-[14px] font-medium transition px-2.5 py-1.5 ${
                isScrolled
                  ? "text-[#222] dark:text-[#e5e5e5] hover:text-[#ff573d]"
                  : "text-white/90 hover:text-[#ff8c42]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => navigate("/register")}
              className="whitespace-nowrap shrink-0 h-[36px] sm:h-[40px] px-4 sm:px-5 rounded-full bg-[#ff573d] text-white text-[13px] sm:text-[14px] font-semibold hover:bg-[#f44d33] hover:-translate-y-[1px] hover:shadow-[0_8px_30px_-6px_rgba(255,87,61,0.65)] active:scale-[0.98] transition-all flex items-center justify-center"
            >
              Get Started<span className="hidden sm:inline">&nbsp;Free</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className={`md:hidden w-10 h-10 rounded-xl flex items-center justify-center border transition ${
                isScrolled
                  ? "bg-black/5 dark:bg-[#1e1e21] border-black/10 dark:border-white/15 text-[#111827] dark:text-white"
                  : "bg-white/10 border-white/20 text-white"
              }`}
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE FULL-SCREEN DRAWER (01 - 04) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-white/95 dark:bg-black/95 backdrop-blur-2xl flex flex-col justify-center px-8 space-y-6 md:hidden animate-fade-up">
          {[
            { num: "01", label: "Destinations", id: "destinations" },
            { num: "02", label: "Why TravelGenie", id: "features" },
            { num: "03", label: "Traveler Stories", id: "stories" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                scrollToSection(item.id);
              }}
              className="flex items-baseline gap-4 text-left group"
            >
              <span className="text-[13px] font-mono text-[#ff573d]">{item.num}</span>
              <span className="text-[28px] font-bold text-[#111827] dark:text-white group-hover:text-[#ff573d] transition">
                {item.label}
              </span>
            </button>
          ))}
          <div className="pt-6 border-t border-black/10 dark:border-white/10 flex gap-3">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/login");
              }}
              className="flex-1 h-12 rounded-full border border-black/15 dark:border-white/20 font-semibold text-[#111827] dark:text-white"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/register");
              }}
              className="flex-1 h-12 rounded-full bg-[#ff573d] text-white font-semibold"
            >
              Get Started
            </button>
          </div>
        </div>
      )}

      {/* ========================================================
          HERO SECTION (TRAVLLA FULL-BLEED LAYOUT — ORANGE THEME + EFFECTS)
      ========================================================= */}
      <section
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const x = ((e.clientX - rect.left) / rect.width - 0.5) * 18;
          const y = ((e.clientY - rect.top) / rect.height - 0.5) * 14;
          setHeroParallax({ x, y });
        }}
        onMouseLeave={() => setHeroParallax({ x: 0, y: 0 })}
        className="relative min-h-[600px] sm:min-h-[660px] lg:min-h-[700px] flex items-center pt-20 pb-28 overflow-hidden"
      >
        {/* Full-bleed nature/waterfall background with Ken Burns slow zoom */}
        <img
          src={currentHero.image}
          alt={currentHero.name}
          className="absolute inset-0 w-full h-full object-cover animate-hero-kenburns transition-opacity duration-1000"
        />
        {/* Warm charcoal gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0807]/90 via-[#140e0b]/55 to-[#0a0807]/80 dark:from-black/90 dark:via-black/55 dark:to-black/85" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0807]/90 via-transparent to-[#0a0807]/50 dark:from-black/95 dark:to-black/55" />

        {/* ShinovaX-style Starfield */}
        <StarfieldCanvas className="absolute inset-0 w-full h-full z-[1] opacity-80" count={140} />

        {/* Animated mist & atmospheric rain streaks (matching Travlla hero effect) */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -bottom-10 left-0 right-0 h-56 bg-gradient-to-t from-white/15 via-white/5 to-transparent blur-2xl animate-hero-mist" />
          {[
            { left: "10%", delay: "0s", dur: "1.6s" },
            { left: "22%", delay: "0.4s", dur: "1.4s" },
            { left: "34%", delay: "0.9s", dur: "1.8s" },
            { left: "48%", delay: "0.2s", dur: "1.5s" },
            { left: "61%", delay: "0.7s", dur: "1.7s" },
            { left: "73%", delay: "0.1s", dur: "1.35s" },
            { left: "84%", delay: "0.6s", dur: "1.65s" },
            { left: "92%", delay: "1.0s", dur: "1.5s" },
          ].map((drop, i) => (
            <span
              key={i}
              className="absolute top-0 w-[1px] h-16 bg-gradient-to-b from-transparent via-white/35 to-transparent"
              style={{
                left: drop.left,
                animation: `heroRainFall ${drop.dur} linear ${drop.delay} infinite`,
              }}
            />
          ))}
        </div>

        {/* Floating travel accent badge (gentle bob + mouse parallax) */}
        <div
          className="hidden lg:flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-white shadow-2xl absolute right-20 top-32 z-20 pointer-events-none transition-transform duration-300"
          style={{
            transform: `translate3d(${-heroParallax.x * 0.8}px, ${-heroParallax.y * 0.8}px, 0)`,
          }}
        >
          <span className="w-8 h-8 rounded-xl bg-[#ff573d] flex items-center justify-center animate-float-gentle">
            <Sparkles size={16} />
          </span>
          <div className="text-left">
            <p className="text-[12px] font-bold leading-tight">AI Route Verified</p>
            <p className="text-[10px] text-white/75">Real Hours & Transit</p>
          </div>
        </div>

        {/* Right-edge floating INFO tab */}
        <button
          type="button"
          onClick={() => scrollToSection("features")}
          className="hidden sm:flex fixed right-0 top-1/2 -translate-y-1/2 z-40 bg-[#ff573d] hover:bg-[#f44d33] text-white text-[11px] font-bold tracking-[2px] px-2 py-4 rounded-l-lg shadow-lg transition"
          style={{ writingMode: "vertical-rl", textOrientation: "mixed" }}
        >
          INFO
        </button>

        <div className="relative z-10 max-w-[1320px] w-full mx-auto px-6">
          <div className="flex items-center justify-between gap-8">
            <div
              key={currentHero.name}
              className="max-w-[660px] space-y-5 transition-transform duration-300"
              style={{
                transform: `translate3d(${heroParallax.x * 0.35}px, ${heroParallax.y * 0.35}px, 0)`,
              }}
            >
            <p
              className="text-[28px] sm:text-[36px] text-[#ff8c42] italic leading-none tracking-wide animate-fade-up"
              style={{ fontFamily: "'Caveat', cursive", animationDelay: "0.05s" }}
            >
              {currentHero.subtitle}
            </p>

            <h1
              className="text-[64px] sm:text-[86px] md:text-[104px] font-bold text-white leading-[0.95] drop-shadow-[0_6px_24px_rgba(0,0,0,0.45)] animate-fade-up"
              style={{ fontFamily: "'Caveat', cursive", animationDelay: "0.15s" }}
            >
              {currentHero.name}
            </h1>

            <p
              className="text-[16px] sm:text-[18px] text-white/90 font-medium max-w-[520px] leading-relaxed animate-fade-up"
              style={{ animationDelay: "0.25s" }}
            >
              {currentHero.tagline}
            </p>

            <div className="pt-2 animate-fade-up" style={{ animationDelay: "0.35s" }}>
              <button
                type="button"
                onClick={() => navigate(`/trips/new?destination=${encodeURIComponent(currentHero.name)}`)}
                className="h-[48px] px-7 rounded-full bg-[#ff573d] hover:bg-[#f44d33] text-white text-[15px] font-semibold inline-flex items-center gap-2 shadow-[0_10px_28px_rgba(255,87,61,0.35)] hover:scale-[1.03] active:scale-[0.98] transition"
              >
                <span>Plan Your Trip</span>
                <ArrowRight size={17} />
              </button>
            </div>

            {/* Slide switcher dots */}
            <div className="pt-4 flex items-center gap-2">
              {heroSlides.map((slide, idx) => (
                <button
                  key={slide.name}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  className={`h-2 rounded-full transition-all ${
                    idx === activeSlide ? "w-8 bg-[#ff573d]" : "w-2 bg-white/40 hover:bg-white/70"
                  }`}
                  aria-label={`Show ${slide.name}`}
                />
              ))}
            </div>
          </div>

            {/* Floating travel accent badge aligned to right of 1320px container */}
            <div
              className="hidden lg:flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-white shadow-2xl pointer-events-none transition-transform duration-300 shrink-0"
              style={{
                transform: `translate3d(${-heroParallax.x * 0.8}px, ${heroParallax.y * 0.8}px, 0)`,
              }}
            >
              <span className="w-9 h-9 rounded-xl bg-[#ff573d] flex items-center justify-center animate-float-gentle">
                <Sparkles size={17} />
              </span>
              <div className="text-left">
                <p className="text-[12.5px] font-bold leading-tight">AI Route Verified</p>
                <p className="text-[11px] text-white/75">Real Hours & Transit</p>
              </div>
            </div>
          </div>

          {/* Bottom-right FOLLOW US bar aligned inside container */}
          <div className="hidden md:flex items-center gap-4 justify-end pt-6 text-white/85 text-[12px] font-semibold tracking-[2px]">
            <span>FOLLOW US</span>
            <span className="w-12 h-[1px] bg-white/45" />
            <div className="flex items-center gap-3 text-white">
              <a href="#destinations" onClick={(e) => { e.preventDefault(); scrollToSection("destinations"); }} className="hover:text-[#ff573d] transition" aria-label="Explore">
                <Globe size={15} />
              </a>
              <a href="#features" onClick={(e) => { e.preventDefault(); scrollToSection("features"); }} className="hover:text-[#ff573d] transition" aria-label="Features">
                <Compass size={15} />
              </a>
              <a href="#stories" onClick={(e) => { e.preventDefault(); scrollToSection("stories"); }} className="hover:text-[#ff573d] transition" aria-label="Community">
                <Users size={15} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          OVERLAPPING TRAVLLA-STYLE 5-COLUMN SEARCH / FILTER BAR
      ========================================================= */}
      <div className="relative z-30 max-w-[1320px] mx-auto px-6 -mt-14 mb-10">
        <form
          onSubmit={handleSearchSubmit}
          className="bg-white dark:bg-[#14171d] rounded-2xl border border-[#eaeaea] dark:border-[#242a35] shadow-[0_20px_50px_rgba(0,0,0,0.12)] p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 items-center"
        >
          {/* Location */}
          <div className="lg:col-span-3 flex items-center gap-3 px-3 py-2 rounded-xl bg-[#faf7f2] dark:bg-[#1a1f28] border border-transparent focus-within:border-[#ff573d] transition">
            <MapPin size={20} className="text-[#ff573d] shrink-0" />
            <div className="flex-1 min-w-0">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
                Location
              </label>
              <input
                type="text"
                list="travlla-destinations"
                value={destinationInput}
                onChange={(e) => setDestinationInput(e.target.value)}
                placeholder="e.g. Delhi, Goa, Paris"
                className="w-full bg-transparent text-[14px] font-semibold text-[#111827] dark:text-white outline-none placeholder:text-[#94a3b8] placeholder:font-normal"
              />
              <datalist id="travlla-destinations">
                <option value="Paris" />
                <option value="Goa" />
                <option value="Delhi" />
                <option value="Jaipur" />
                <option value="Manali" />
                <option value="Kashmir" />
                <option value="Bali" />
                <option value="Tokyo" />
                <option value="Dubai" />
                <option value="Vietnam" />
              </datalist>
            </div>
          </div>

          {/* Activity Type */}
          <div className="lg:col-span-3 flex items-center gap-3 px-3 py-2 rounded-xl bg-[#faf7f2] dark:bg-[#1a1f28] border border-transparent focus-within:border-[#ff573d] transition">
            <Compass size={20} className="text-[#ff573d] shrink-0" />
            <div className="flex-1 min-w-0">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
                Activity Type
              </label>
              <select
                value={heroStyle}
                onChange={(e) => setHeroStyle(e.target.value)}
                className="w-full bg-transparent text-[14px] font-semibold text-[#111827] dark:text-white outline-none cursor-pointer"
              >
                <option value="Adventure" className="dark:bg-[#14171d]">Adventure</option>
                <option value="Balanced" className="dark:bg-[#14171d]">Balanced</option>
                <option value="Relaxed" className="dark:bg-[#14171d]">Relaxed</option>
                <option value="Packed" className="dark:bg-[#14171d]">Packed</option>
                <option value="Luxury" className="dark:bg-[#14171d]">Luxury</option>
                <option value="Budget" className="dark:bg-[#14171d]">Budget</option>
              </select>
            </div>
          </div>

          {/* Date */}
          <div className="lg:col-span-2 flex items-center gap-3 px-3 py-2 rounded-xl bg-[#faf7f2] dark:bg-[#1a1f28] border border-transparent focus-within:border-[#ff573d] transition">
            <Calendar size={20} className="text-[#ff573d] shrink-0" />
            <div className="flex-1 min-w-0">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
                Date
              </label>
              <input
                type="date"
                value={heroDate}
                onChange={(e) => setHeroDate(e.target.value)}
                className="w-full bg-transparent text-[13px] font-semibold text-[#111827] dark:text-white outline-none"
              />
            </div>
          </div>

          {/* Travelers */}
          <div className="lg:col-span-2 flex items-center gap-3 px-3 py-2 rounded-xl bg-[#faf7f2] dark:bg-[#1a1f28] border border-transparent focus-within:border-[#ff573d] transition">
            <Users size={20} className="text-[#ff573d] shrink-0" />
            <div className="flex-1 min-w-0">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
                Guests
              </label>
              <select
                value={heroTravelers}
                onChange={(e) => setHeroTravelers(Number(e.target.value))}
                className="w-full bg-transparent text-[14px] font-semibold text-[#111827] dark:text-white outline-none cursor-pointer"
              >
                {[1, 2, 3, 4, 5, 6, 8].map((n) => (
                  <option key={n} value={n} className="dark:bg-[#14171d]">
                    {n} {n === 1 ? "Guest" : "Guests"}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Submit */}
          <div className="lg:col-span-2 sm:col-span-2">
            <button
              type="submit"
              className="w-full h-[54px] rounded-xl bg-[#ff573d] hover:bg-[#f44d33] text-white text-[15px] font-semibold flex items-center justify-center gap-2 shadow-md hover:shadow-[0_8px_24px_rgba(255,87,61,0.35)] transition"
            >
              <Search size={17} />
              <span>Plan Trip</span>
            </button>
          </div>
        </form>
      </div>

      {/* ========================================================
          METRICS & TRUST TICKER
      ========================================================= */}
      <section className="py-8 bg-[#f6f2eb]/90 dark:bg-[#0c0c0d] backdrop-blur-md border-y border-[#dfd7ca] dark:border-white/10">
        <div className="max-w-[1320px] mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="space-y-1">
            <h3 className="text-[32px] md:text-[38px] font-black text-[#202020] dark:text-white">18,400+</h3>
            <p className="text-[13px] text-[#777] dark:text-[#9a9a9a] font-medium">Itineraries Generated</p>
          </div>
          <div className="space-y-1">
            <h3 className="text-[32px] md:text-[38px] font-black text-[#ff573d]">0.8s</h3>
            <p className="text-[13px] text-[#777] dark:text-[#9a9a9a] font-medium">Optimization Engine Speed</p>
          </div>
          <div className="space-y-1">
            <h3 className="text-[32px] md:text-[38px] font-black text-[#202020] dark:text-white">100%</h3>
            <p className="text-[13px] text-[#777] dark:text-[#9a9a9a] font-medium">Opening Hours Feasibility</p>
          </div>
          <div className="space-y-1">
            <h3 className="text-[32px] md:text-[38px] font-black text-emerald-600 dark:text-emerald-400">4.9 / 5</h3>
            <p className="text-[13px] text-[#777] dark:text-[#9a9a9a] font-medium">Traveler Satisfaction Score</p>
          </div>
        </div>
      </section>

      {/* ========================================================
          EDGE-MASKED INFINITE MARQUEE (SEAMLESS NEVER-ENDING LOOP)
      ========================================================= */}
      <div className="py-4 bg-[#e8e1d5] dark:bg-[#050506] border-b border-[#dfd7ca] dark:border-white/10 overflow-hidden tg-marquee-mask relative z-10">
        <div className="tg-marquee-track items-center text-[13px] font-semibold uppercase tracking-[2px] text-[#666] dark:text-[#9a9a9a]">
          {[0, 1].map((half) => (
            <div key={half} className="flex items-center gap-10 pr-10 shrink-0">
              {[
                "Paris", "Goa", "Tokyo", "Kashmir", "Bali", "Delhi", "Jaipur", "Manali", "Dubai", "Vietnam",
                "Paris", "Goa", "Tokyo", "Kashmir", "Bali", "Delhi", "Jaipur", "Manali", "Dubai", "Vietnam",
              ].map((city, i) => (
                <button
                  key={`${half}-${i}`}
                  type="button"
                  onClick={() => navigate(`/trips/new?destination=${encodeURIComponent(city)}`)}
                  className="flex items-center gap-3 hover:text-[#ff573d] dark:hover:text-white transition shrink-0 whitespace-nowrap"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#ff573d]" />
                  <span>{city}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ========================================================
          TRENDING DESTINATIONS GALLERY
      ========================================================= */}
      <section id="destinations" className="py-20 md:py-24 scroll-mt-28 relative z-10">
        <div className="max-w-[1320px] mx-auto px-6 space-y-10">
          {/* Centered Heading with Badge & Filter Controls */}
          <div className="text-center max-w-[780px] mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#ff573d]/10 dark:bg-[#ff573d]/20 border border-[#ff573d]/30 text-[#ff573d] text-[12px] font-bold uppercase tracking-wider shadow-xs">
              <Globe size={14} />
              <span>Curated Global Destinations</span>
            </div>

            <h2 className="text-[34px] sm:text-[42px] md:text-[48px] font-black text-[#1a1a1a] dark:text-white tracking-tight leading-[1.15]">
              Popular Destinations Planned with <span className="text-[#ff573d]">TravelGenie</span>
            </h2>

            <p className="text-[16px] md:text-[17px] text-[#555] dark:text-[#cbd5e1] leading-relaxed">
              Handpicked world destinations with pre-verified local attractions, verified opening hours, and optimized day-by-day routes.
            </p>
          </div>

          {/* Horizontal Auto-Scrolling & Manually Scrollable Cards (No Visible Scrollbar) */}
          <div
            ref={destScrollRef}
            onMouseEnter={() => setIsDestPaused(true)}
            onMouseLeave={() => setIsDestPaused(false)}
            onTouchStart={() => setIsDestPaused(true)}
            onTouchEnd={() => setIsDestPaused(false)}
            className="no-scrollbar flex gap-6 overflow-x-auto pb-4"
          >
            {[...filteredDestinations, ...filteredDestinations].map((dest, idx) => (
              <div
                key={`${dest.name}-${idx}`}
                onClick={() => navigate(`/trips/new?destination=${encodeURIComponent(dest.name)}`)}
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
                  e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
                }}
                className="
                  tg-spotlight-card cursor-pointer group rounded-[24px] shrink-0 w-[300px] sm:w-[340px] md:w-[370px] snap-start
                  bg-[#f6f2eb] dark:bg-[#0c0c0d]
                  border border-[#dcd3c5] dark:border-white/10
                  shadow-[0_8px_24px_rgba(0,0,0,0.06)] dark:shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]
                  hover:shadow-[0_20px_45px_rgba(255,87,61,0.18)] dark:hover:border-white/25
                  hover:-translate-y-2 transition-all duration-300
                  flex flex-col overflow-hidden
                "
              >
                {/* PHOTO HEADER */}
                <div className="relative h-[230px] overflow-hidden">
                  <img
                    src={dest.image}
                    alt={dest.name}
                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

                  {/* Badge pill */}
                  <span className="absolute top-4 left-4 text-[11px] font-bold uppercase tracking-wider bg-white/95 dark:bg-[#1a202c]/95 backdrop-blur-md text-[#1a1a1a] dark:text-white px-3.5 py-1 rounded-full shadow-md border border-white/20">
                    {dest.badge}
                  </span>

                  {/* Rating pill */}
                  <div className="absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/65 text-white backdrop-blur-md text-[12px] font-bold border border-white/20 shadow-md">
                    <Star size={13} className="text-amber-400 fill-amber-400" />
                    <span>{dest.rating}</span>
                  </div>

                  {/* Destination & Country Name */}
                  <div className="absolute bottom-4 left-5 right-5 text-white">
                    <span className="text-[11px] uppercase tracking-widest font-bold text-[#ff8c42] block mb-0.5">
                      {dest.country}
                    </span>
                    <h3 className="text-[26px] font-extrabold leading-tight drop-shadow-md">
                      {dest.name}
                    </h3>
                  </div>
                </div>

                {/* CARD BODY CONTENT */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4 bg-[#f6f2eb] dark:bg-[#0c0c0d]">
                  {/* Tagline */}
                  <p className="text-[14px] text-[#4a5568] dark:text-[#cbd5e1] font-medium leading-relaxed">
                    {dest.tagline}
                  </p>

                  {/* Highlight Feature Tags */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {dest.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-[#f4f1ea] dark:bg-[#222c3d] text-[#666] dark:text-[#94a3b8] border border-[#ebe6dc] dark:border-[#2f3b50]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Footer with Price & Plan Trip CTA */}
                  <div className="pt-4 border-t border-[#ede7dc] dark:border-[#283344] flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#718096] dark:text-[#94a3b8] block">
                        Starting from
                      </span>
                      <span className="text-[19px] font-black text-[#1a202c] dark:text-white">
                        ₹{dest.startingBudget.toLocaleString()}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/trips/new?destination=${encodeURIComponent(dest.name)}`);
                      }}
                      className="h-10 px-4 rounded-full bg-[#ff573d] hover:bg-[#f44d33] text-white text-[13px] font-bold flex items-center gap-1.5 shadow-[0_3px_12px_rgba(255,87,61,0.3)] hover:shadow-[0_6px_18px_rgba(255,87,61,0.4)] group-hover:scale-105 active:scale-95 transition-all duration-200"
                    >
                      <span>Plan Trip</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================
          1. WE RECOMMEND BEAUTIFUL DESTINATIONS EVERY MONTH (TRAVLLA)
      ========================================================= */}
      <section className="relative z-10 py-20 bg-[#f6f2eb] dark:bg-[#08080a] border-y border-[#dfd7ca] dark:border-white/10 overflow-hidden">
        <div className="max-w-[1320px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left copy + support + CTA */}
          <div className="lg:col-span-6 space-y-6">
            <h2 className="text-[34px] sm:text-[44px] font-black text-[#1a1a1a] dark:text-white leading-[1.15] tracking-tight">
              We <span className="text-[#ff573d]">Recommend</span> Beautiful Destinations Every Month
            </h2>
            <p className="text-[15.5px] text-[#555] dark:text-[#9a9a9a] leading-relaxed max-w-[540px]">
              TravelGenie curates unforgettable itineraries tailored to your pace, budget, and interests—bringing together hidden local gems, scenic routes, and authentic dining.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center pt-2">
              <div className="sm:col-span-4 rounded-2xl bg-[#1a1512] dark:bg-[#151517] text-white p-6 text-center shadow-lg border border-white/10">
                <p className="text-[30px] font-black text-[#ff8c42] leading-none">24/7</p>
                <p className="text-[13px] font-semibold mt-2 text-white/90">Smart Trip<br />Support</p>
              </div>
              <div className="sm:col-span-8 space-y-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-full bg-[#ff573d]/15 border border-[#ff573d]/30 text-[#ff573d] flex items-center justify-center shrink-0">
                    <Compass size={20} />
                  </div>
                  <div>
                    <h4 className="text-[15px] font-bold text-[#1a1a1a] dark:text-white">Trusted Travel Guide</h4>
                    <p className="text-[13px] text-[#555] dark:text-[#9a9a9a]">Verified local attractions, opening hours, and neighborhood food stalls.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-full bg-[#ff8c42]/15 border border-[#ff8c42]/30 text-[#ff8c42] flex items-center justify-center shrink-0">
                    <Globe size={20} />
                  </div>
                  <div>
                    <h4 className="text-[15px] font-bold text-[#1a1a1a] dark:text-white">Mission & Vision</h4>
                    <p className="text-[13px] text-[#555] dark:text-[#9a9a9a]">Helping travelers explore more with zero planning stress and smarter budgets.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-3 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => navigate("/trips/new")}
                className="h-[48px] px-7 rounded-full bg-[#ff573d] hover:bg-[#f44d33] text-white text-[14px] font-bold shadow-[0_8px_24px_rgba(255,87,61,0.35)] hover:-translate-y-0.5 transition flex items-center gap-2"
              >
                <span>Discover More</span>
                <ArrowRight size={16} />
              </button>
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2.5">
                  {testimonials.slice(0, 3).map((t) => (
                    <img
                      key={t.name}
                      src={t.avatar}
                      alt={t.name}
                      className="w-9 h-9 rounded-full object-cover border-2 border-[#f6f2eb] dark:border-[#08080a]"
                    />
                  ))}
                </div>
                <div>
                  <p className="text-[15px] font-black text-[#1a1a1a] dark:text-white leading-none">3.5k+</p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#666] dark:text-[#9a9a9a]">Happy Travelers</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right circular mountain frame + floating experience badge */}
          <div className="lg:col-span-6 relative flex items-center justify-center">
            <div className="relative w-[290px] h-[290px] sm:w-[370px] sm:h-[370px] rounded-full p-3 bg-white dark:bg-[#151517] shadow-2xl border border-[#e2dad0] dark:border-white/10">
              <img
                src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80"
                alt="Mountain Explorer"
                className="w-full h-full object-cover rounded-full"
              />
              {/* Floating 85+ Destinations badge */}
              <div className="absolute -top-4 -right-4 sm:-right-8 bg-white dark:bg-[#151517] border border-[#e5dfd4] dark:border-white/15 rounded-2xl px-4 py-3 shadow-xl flex items-center gap-3 animate-float-gentle">
                <span className="text-[32px] font-black text-[#ff573d] leading-none">85+</span>
                <span className="text-[12px] font-bold text-[#1a1a1a] dark:text-white leading-tight">
                  Curated<br />Destinations
                </span>
              </div>
              {/* Floating explorer inset */}
              <div className="hidden sm:flex items-center gap-2.5 absolute -bottom-4 -left-6 bg-[#1a1512] text-white px-4 py-2.5 rounded-2xl shadow-xl border border-white/15">
                <Sparkles size={16} className="text-[#ff8c42]" />
                <span className="text-[12px] font-bold">Instant Day-by-Day Plans</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          2. WE OFFER BEST SERVICES (TRAVLLA STEP-RIBBON CARDS)
      ========================================================= */}
      <section id="features" className="relative z-10 py-20 bg-[#e6dcd0] dark:bg-[#050506] text-[#1a1a1a] dark:text-white border-y border-[#d6c9b8] dark:border-white/10 scroll-mt-20 overflow-hidden tg-dotted-grid transition-colors">
        <WaveLinesCanvas className="absolute inset-0 w-full h-full opacity-90" lines={12} />
        <div className="relative z-10 max-w-[1320px] mx-auto px-6 space-y-12">
          <div className="text-center max-w-[680px] mx-auto space-y-3">
            <h2 className="text-[34px] sm:text-[44px] font-black leading-tight">
              We offer Best <span className="text-[#ff573d]">Services</span>
            </h2>
            <p className="text-[15px] text-[#4a443d] dark:text-white/75 leading-relaxed">
              Plan smarter from start to finish with curated stops, budget protection, and live adaptability wherever you travel.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {[
              {
                step: "01",
                title: "Exclusive Trip",
                desc: "Every itinerary is personalized around your travel style, food preferences, and daily rhythm.",
                icon: Compass,
                accent: "bg-[#ff573d]",
              },
              {
                step: "02",
                title: "Easy Planning",
                desc: "Go from destination idea to a complete multi-day schedule with map routes in seconds.",
                icon: Calendar,
                accent: "bg-[#ff8c42]",
              },
              {
                step: "03",
                title: "Smart Travel Guide",
                desc: "Built-in local dining recommendations, weather backups, and group expense tracking.",
                icon: Users,
                accent: "bg-amber-500",
              },
            ].map((srv) => {
              const Icon = srv.icon;
              return (
                <div
                  key={srv.step}
                  onMouseMove={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
                    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
                  }}
                  className="tg-spotlight-card relative bg-[#f8f4ed] dark:bg-[#0c0c0d] text-[#1a1a1a] dark:text-white rounded-tl-[36px] rounded-br-[36px] rounded-tr-2xl rounded-bl-2xl p-8 pb-12 border border-[#d6c9b8] dark:border-white/10 shadow-xl hover:-translate-y-1.5 transition-all duration-300 text-center space-y-4 overflow-hidden"
                >
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-[#ff573d]/12 text-[#ff573d] flex items-center justify-center">
                    <Icon size={26} />
                  </div>
                  <h3 className="text-[20px] font-extrabold">{srv.title}</h3>
                  <p className="text-[13.5px] text-[#555] dark:text-[#9a9a9a] leading-relaxed">{srv.desc}</p>
                  <div className={`absolute bottom-0 left-0 ${srv.accent} text-white px-4 py-2 rounded-tr-2xl text-left`}>
                    <span className="block text-[10px] uppercase tracking-wider opacity-90">Step</span>
                    <span className="text-[18px] font-black leading-none">{srv.step}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pill-shaped coastal highlight banner matching Screenshot 2 */}
          <div className="max-w-[760px] mx-auto h-[160px] sm:h-[200px] rounded-full overflow-hidden border-4 border-[#f8f4ed] dark:border-white/15 shadow-2xl relative group">
            <img
              src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80"
              alt="Coastal Horizon"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent flex items-end justify-center pb-5">
              <span className="text-[13px] font-bold uppercase tracking-[2px] text-white/95">
                Explore Beaches, Mountains & Heritage Cities
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          3. POPULAR! SEARCH CITY & COUNT STRIP (TRAVLLA)
      ========================================================= */}
      <section className="py-12 bg-[#f6f2eb] dark:bg-[#0a0a0b] border-b border-[#dfd7ca] dark:border-white/10 overflow-hidden relative z-10">
        <div className="max-w-[1320px] mx-auto px-6 space-y-6 text-center">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-6 items-center">
            {[
              { city: "Dubai", count: "130+ Spots" },
              { city: "France", count: "140+ Spots" },
              { city: "London", count: "350+ Spots" },
              { city: "Paris", count: "250+ Spots" },
              { city: "Thailand", count: "65+ Spots" },
              { city: "Goa", count: "175+ Spots" },
            ].map((item, i) => (
              <button
                key={item.city}
                type="button"
                onClick={() => navigate(`/trips/new?destination=${encodeURIComponent(item.city)}`)}
                className="group flex flex-col items-center gap-1.5 hover:-translate-y-1 transition"
              >
                <span className="text-[11px] font-bold px-3 py-0.5 rounded-full bg-white dark:bg-[#151517] border border-[#dcd3c5] dark:border-white/15 text-[#555] dark:text-[#9a9a9a] group-hover:border-[#ff573d] group-hover:text-[#ff573d] transition">
                  {item.count}
                </span>
                <span
                  className={`text-[30px] sm:text-[36px] font-bold leading-none transition ${
                    i % 2 === 0 ? "text-[#1a1a1a] dark:text-white" : "text-[#ff573d]"
                  }`}
                  style={{ fontFamily: "'Caveat', cursive" }}
                >
                  {item.city}
                </span>
              </button>
            ))}
          </div>

          <div className="pt-2 select-none pointer-events-none">
            <span className="text-[14px] font-bold text-[#ff573d] uppercase tracking-widest block">Popular!</span>
            <p className="text-[48px] sm:text-[72px] font-black tracking-[6px] text-[#e3dacb] dark:text-white/[0.06] leading-none">
              SEARCH
            </p>
          </div>
        </div>
      </section>

      {/* ========================================================
          4. 3 EASY STEPS TO PLAN YOUR NEXT TRIP (TRAVLLA)
      ========================================================= */}
      <section className="relative z-10 py-20 bg-[#efe9df] dark:bg-black overflow-hidden">
        <div className="max-w-[1320px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-8">
            <h2 className="text-[34px] sm:text-[42px] font-black text-[#1a1a1a] dark:text-white leading-tight">
              <span className="text-[#ff573d]">3 Easy Steps</span> to Plan <br />Your Next Trip
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
              {/* Left scenic photo + orange badge */}
              <div className="sm:col-span-5 space-y-3">
                <div className="rounded-3xl overflow-hidden shadow-lg h-[210px] border border-[#dcd3c5] dark:border-white/10">
                  <img
                    src="https://images.unsplash.com/photo-1501555088652-021faa106b9b?auto=format&fit=crop&w=700&q=80"
                    alt="Mountain travelers"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="rounded-2xl bg-gradient-to-r from-[#ff573d] to-[#ff8c42] text-white p-5 shadow-lg">
                  <p className="text-[12px] font-semibold uppercase tracking-wider opacity-90">Always Free</p>
                  <p className="text-[32px] font-black leading-none mt-1">100% <span className="text-[14px] font-bold">FREE</span></p>
                  <p className="text-[11px] opacity-90 mt-1">Smart Personalized Planning</p>
                </div>
              </div>

              {/* 3 Numbered Step Cards */}
              <div className="sm:col-span-7 space-y-4">
                {[
                  {
                    num: "01",
                    title: "Choose Destination",
                    desc: "Pick any city worldwide, set your dates, travelers, and on-trip budget.",
                    icon: MapPin,
                  },
                  {
                    num: "02",
                    title: "Customize Preferences",
                    desc: "Tell us your pace, food style, and interests in plain natural language.",
                    icon: Compass,
                  },
                  {
                    num: "03",
                    title: "Ready For Travelling",
                    desc: "Get your complete day-by-day map, schedule, and live weather backup.",
                    icon: Sparkles,
                  },
                ].map((step) => {
                  const Icon = step.icon;
                  return (
                    <div
                      key={step.num}
                      className="flex items-center gap-4 p-4 rounded-2xl bg-[#f6f2eb] dark:bg-[#0c0c0d] border border-[#dcd3c5] dark:border-white/10 shadow-xs hover:border-[#ff573d]/50 transition"
                    >
                      <span className="w-12 h-12 rounded-xl bg-[#1a1512] dark:bg-[#ff573d] text-white font-black text-[18px] flex items-center justify-center shrink-0">
                        {step.num}
                      </span>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-[15px] font-bold text-[#1a1a1a] dark:text-white">{step.title}</h4>
                        <p className="text-[12.5px] text-[#555] dark:text-[#9a9a9a]">{step.desc}</p>
                      </div>
                      <span className="w-10 h-10 rounded-full border border-[#ff8c42]/40 text-[#ff573d] flex items-center justify-center shrink-0">
                        <Icon size={18} />
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right traveler photo + vertical script */}
          <div className="lg:col-span-5 relative flex items-center justify-center">
            <div className="relative rounded-[32px] overflow-hidden shadow-2xl border border-[#dcd3c5] dark:border-white/10 max-w-[400px] w-full h-[430px]">
              <img
                src="https://images.unsplash.com/photo-1527631746610-bca00a040d60?auto=format&fit=crop&w=800&q=80"
                alt="Ready for adventure"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              <span
                className="absolute right-4 bottom-8 text-[38px] font-bold text-[#ff8c42] drop-shadow-lg select-none"
                style={{ fontFamily: "'Caveat', cursive", writingMode: "vertical-rl", transform: "rotate(180deg)" }}
              >
                For Summer!
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          5. WHY CHOOSE US! BANNER (TRAVLLA)
      ========================================================= */}
      <section className="relative z-10 py-10 px-6 bg-[#efe9df] dark:bg-black">
        <div className="max-w-[1320px] mx-auto rounded-[36px] bg-gradient-to-r from-[#1a1512] via-[#241c18] to-[#1a1512] dark:bg-[#0c0c0d] text-white p-8 sm:p-12 md:p-14 border border-white/10 shadow-2xl relative overflow-hidden">
          <div className="absolute -right-16 -top-16 w-72 h-72 rounded-full bg-[#ff573d]/20 blur-3xl pointer-events-none" />
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-8 space-y-6">
              <h2
                className="text-[36px] sm:text-[44px] font-bold text-white leading-none"
                style={{ fontFamily: "'Caveat', cursive" }}
              >
                Why Choose Us!
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  "Perfect Day-by-Day Detailing",
                  "Save Your Travel Budget",
                  "Free Smart Trip Planning",
                  "Verified Local Attractions",
                ].map((point) => (
                  <div key={point} className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full bg-[#ff8c42] text-white flex items-center justify-center shrink-0">
                      <Check size={15} strokeWidth={3} />
                    </span>
                    <span className="text-[15px] font-semibold text-white/95">{point}</span>
                  </div>
                ))}
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => navigate("/trips/new")}
                  className="h-[46px] px-7 rounded-full bg-[#ff573d] hover:bg-[#f44d33] text-white text-[14px] font-bold shadow-[0_8px_24px_rgba(255,87,61,0.35)] transition"
                >
                  Discover More
                </button>
              </div>
            </div>

            <div className="md:col-span-4 text-left md:text-right space-y-2 border-t md:border-t-0 md:border-l border-white/15 pt-6 md:pt-0 md:pl-8">
              <p className="text-[48px] font-black text-white leading-none tracking-tight">24</p>
              <p className="text-[12px] font-bold uppercase tracking-[3px] text-white/75">Hours Service</p>
              <p className="text-[18px] font-extrabold text-[#ff8c42] pt-1">PLAN ANYTIME</p>
              <p className="text-[14px] text-white/80 font-medium">Instant Itineraries in Seconds</p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          6. TESTIMONIAL REVIEW CAROUSEL (TRAVLLA)
      ========================================================= */}
      <section id="stories" className="py-20 bg-[#efe9df] dark:bg-black scroll-mt-20 relative z-10 overflow-hidden">
        <span id="testimonials" className="absolute -top-20" />
        <div className="max-w-[1320px] mx-auto px-6 space-y-10">
          {/* Giant faded TESTIMONIAL title */}
          <div className="text-center relative select-none">
            <h2 className="text-[48px] sm:text-[78px] md:text-[96px] font-black tracking-[8px] text-[#dcd3c5] dark:text-white/10 leading-none">
              TESTIMONIAL
            </h2>
          </div>

          <div
            onMouseEnter={() => setIsReviewPaused(true)}
            onMouseLeave={() => setIsReviewPaused(false)}
            onTouchStart={() => setIsReviewPaused(true)}
            onTouchEnd={() => setIsReviewPaused(false)}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          >
            {/* Large Traveler Portrait */}
            <div className="lg:col-span-5 flex justify-center">
              <div
                key={`portrait-${activeReview}`}
                className="relative w-full max-w-[360px] h-[380px] rounded-[28px] overflow-hidden shadow-2xl border-4 border-[#f6f2eb] dark:border-white/15 animate-fade-up"
              >
                <img
                  src={testimonials[activeReview].avatar}
                  alt={testimonials[activeReview].name}
                  className="w-full h-full object-cover transition-all duration-500"
                />
              </div>
            </div>

            {/* Vertical Clickable Avatar Thumbnails */}
            <div className="lg:col-span-2 flex lg:flex-col items-center justify-center gap-4">
              {testimonials.map((t, idx) => (
                <button
                  key={t.name}
                  type="button"
                  onClick={() => setActiveReview(idx)}
                  className={`w-14 h-14 rounded-2xl overflow-hidden border-2 transition-all ${
                    idx === activeReview
                      ? "border-[#ff573d] scale-110 shadow-lg"
                      : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                  aria-label={`View review by ${t.name}`}
                >
                  <img src={t.avatar} alt={t.name} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>

            {/* Active Review Content */}
            <div key={`review-${activeReview}`} className="lg:col-span-5 space-y-5 animate-fade-up">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3
                    className="text-[36px] font-bold text-[#1a1a1a] dark:text-white leading-none"
                    style={{ fontFamily: "'Caveat', cursive" }}
                  >
                    {testimonials[activeReview].name}
                  </h3>
                  <p className="text-[13px] font-semibold text-[#ff573d] mt-1">
                    {testimonials[activeReview].role}
                  </p>
                </div>
                <Quote size={42} className="text-[#ff573d]/30 shrink-0" />
              </div>

              <p className="text-[16px] text-[#444] dark:text-[#cbd5e1] leading-relaxed">
                "{testimonials[activeReview].quote}"
              </p>

              <div className="flex items-center gap-1 text-amber-400">
                {[...Array(testimonials[activeReview].rating)].map((_, i) => (
                  <Star key={i} size={17} fill="currentColor" />
                ))}
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveReview((prev) => (prev - 1 + testimonials.length) % testimonials.length)}
                  aria-label="Previous review"
                  className="w-11 h-11 rounded-full bg-[#ff8c42] hover:bg-[#ff573d] text-white flex items-center justify-center shadow-md transition"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveReview((prev) => (prev + 1) % testimonials.length)}
                  aria-label="Next review"
                  className="w-11 h-11 rounded-full bg-[#ff8c42] hover:bg-[#ff573d] text-white flex items-center justify-center shadow-md transition"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          7. SUBSCRIBE NOW! + SCROLL-ANIMATED MULTI-COLUMN FOOTER (TRAVLLA)
      ========================================================= */}
      <footer
        ref={footerRef}
        className={`relative mt-16 bg-[#1a1512] dark:bg-[#08080a] text-white pt-24 pb-10 px-6 transition-all duration-700 ease-out z-10 border-t border-white/10 ${
          footerVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        {/* Overlapping Orange Subscribe Banner */}
        <div className="max-w-[1320px] mx-auto -mt-36 mb-14 rounded-3xl bg-gradient-to-r from-[#ff573d] to-[#ff8c42] p-6 sm:p-8 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3
              className="text-[32px] sm:text-[38px] font-bold text-white leading-none"
              style={{ fontFamily: "'Caveat', cursive" }}
            >
              Subscribe Now!
            </h3>
            <p className="text-[13.5px] text-white/90 mt-1">
              Get curated travel ideas, budget guides, and seasonal destination picks.
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (newsletterEmail.trim()) {
                setSubscribed(true);
                setNewsletterEmail("");
              }
            }}
            className="w-full md:w-auto flex items-center bg-white rounded-full p-1.5 pl-5 shadow-md min-w-[280px] sm:min-w-[340px]"
          >
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder={subscribed ? "Thanks for subscribing!" : "Email address..."}
              className="flex-1 bg-transparent text-[14px] text-[#111827] outline-none placeholder:text-[#777]"
            />
            <button
              type="submit"
              aria-label="Subscribe"
              className="w-10 h-10 rounded-full bg-[#1a1512] hover:bg-[#ff573d] text-white flex items-center justify-center transition shrink-0"
            >
              <Search size={16} />
            </button>
          </form>
        </div>

        <div className="max-w-[1320px] mx-auto space-y-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8">
            {/* Brand + Created By */}
            <div className="lg:col-span-4 space-y-4">
              <div
                onClick={() => navigate("/")}
                className="cursor-pointer text-[26px] font-bold tracking-[-0.5px] text-white flex items-center gap-2"
              >
                <span className="w-9 h-9 rounded-full bg-[#ff573d] text-white flex items-center justify-center">
                  <Compass size={18} />
                </span>
                <span>Travel<span className="font-normal text-[#ff8c42]">Genie</span></span>
              </div>
              <p className="text-[13.5px] text-white/70 leading-relaxed max-w-[300px]">
                Your smart travel companion for personalized day-by-day itineraries, authentic local food, and budget-friendly adventures.
              </p>
              <div className="inline-flex flex-wrap items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-[12px]">
                <span className="text-[#ff8c42] font-bold uppercase tracking-wider">Created by</span>
                <a href="https://www.linkedin.com/in/ersumitsingh/" target="_blank" rel="noopener noreferrer" className="hover:text-[#ff8c42]">Sumit Singh</a>
                <span className="text-white/30">•</span>
                <a href="https://www.linkedin.com/in/supriyayadavdeveloper/" target="_blank" rel="noopener noreferrer" className="hover:text-[#ff8c42]">Supriya Yadav</a>
                <span className="text-white/30">•</span>
                <a href="https://www.linkedin.com/in/vishalbihani01/" target="_blank" rel="noopener noreferrer" className="hover:text-[#ff8c42]">Vishal Bihani</a>
              </div>
            </div>

            {/* Explore */}
            <div className="lg:col-span-2 space-y-3">
              <h4 className="text-[15px] font-bold text-white">Explore</h4>
              <ul className="space-y-2 text-[13.5px] text-white/70">
                <li><button type="button" onClick={() => scrollToSection("destinations")} className="hover:text-[#ff8c42]">Destinations</button></li>
                <li><button type="button" onClick={() => scrollToSection("features")} className="hover:text-[#ff8c42]">Services</button></li>
                <li><button type="button" onClick={() => scrollToSection("stories")} className="hover:text-[#ff8c42]">Testimonials</button></li>
                <li><button type="button" onClick={() => navigate("/dashboard")} className="hover:text-[#ff8c42]">Dashboard</button></li>
              </ul>
            </div>

            {/* Destinations */}
            <div className="lg:col-span-3 space-y-3">
              <h4 className="text-[15px] font-bold text-white">Destinations</h4>
              <ul className="space-y-2 text-[13.5px] text-white/70">
                {["Tokyo", "Paris", "Dubai", "Goa", "Kashmir"].map((d) => (
                  <li key={d}>
                    <button
                      type="button"
                      onClick={() => navigate(`/trips/new?destination=${encodeURIComponent(d)}`)}
                      className="hover:text-[#ff8c42]"
                    >
                      {d}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Quick Links & Contact */}
            <div className="lg:col-span-3 space-y-3">
              <h4 className="text-[15px] font-bold text-white">Get Started</h4>
              <div className="space-y-2.5 text-[13.5px] text-white/75">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center"><Phone size={14} className="text-[#ff8c42]" /></span>
                  <span>24/7 Smart Support</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center"><Mail size={14} className="text-[#ff8c42]" /></span>
                  <span>hello@travelgenie.app</span>
                </div>
                <div className="flex items-center gap-3 pt-2">
                  <button type="button" onClick={() => navigate("/login")} className="px-4 py-1.5 rounded-full border border-white/20 hover:border-[#ff8c42] text-[13px] font-semibold">Sign In</button>
                  <button type="button" onClick={() => navigate("/register")} className="px-4 py-1.5 rounded-full bg-[#ff573d] hover:bg-[#f44d33] text-[13px] font-semibold">Sign Up</button>
                </div>
              </div>
            </div>
          </div>

          {/* Mini Gallery Strip matching Screenshot 7 */}
          <div className="pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
            <span className="text-[14px] font-bold text-white/90">Follow Journeys</span>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {popularDestinations.map((d) => (
                <button
                  key={d.name}
                  type="button"
                  onClick={() => navigate(`/trips/new?destination=${encodeURIComponent(d.name)}`)}
                  className="w-12 h-12 rounded-xl overflow-hidden border border-white/15 hover:border-[#ff8c42] hover:scale-105 transition"
                  title={d.name}
                >
                  <img src={d.image} alt={d.name} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Bottom Copyright */}
          <div className="pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12.5px] text-white/60">
            <p>© {new Date().getFullYear()} <span className="text-[#ff8c42] font-semibold">TravelGenie</span> All Rights Reserved.</p>
            <p>Crafted for effortless journeys worldwide.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
