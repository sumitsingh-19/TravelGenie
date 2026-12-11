import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Sparkles,
  Compass,
  MapPin,
  Calendar,
  CloudSun,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  DollarSign,
  Layers,
  Heart,
  Star,
  Search,
  Check,
  Zap,
  Clock,
  Footprints,
  Bus,
  RefreshCw,
  Users,
  Quote,
  Shield,
  Award,
  Cpu,
  GitBranch,
  Activity,
  Sliders,
  Terminal,
  Globe,
} from "lucide-react";
import indiaImage from "../assets/images/india.jpg";
import ThemeToggle from "../components/ThemeToggle";
import AmbientBackground from "../components/AmbientBackground";

function LandingPage() {
  const navigate = useNavigate();
  const [destinationInput, setDestinationInput] = useState("");
  const [activeFeatureTab, setActiveFeatureTab] = useState("ai"); // "ai", "routes", "weather", "budget"
  const [destinationCategory, setDestinationCategory] = useState("all"); // "all", "international", "india"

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

  const filteredDestinations =
    destinationCategory === "all"
      ? popularDestinations
      : popularDestinations.filter((d) => d.category === destinationCategory);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const dest = destinationInput.trim();
    if (!dest) {
      navigate("/trips/new");
      return;
    }
    navigate(`/trips/new?destination=${encodeURIComponent(dest)}`);
  };

  return (
    <div className="min-h-screen bg-[#fbf9f5] dark:bg-[#0d0f12] text-[#111827] dark:text-[#f8fafc] overflow-x-hidden selection:bg-[#ff573d]/20 selection:text-[#ff573d] transition-colors duration-300 relative">
      {/* AMBIENT WARM BEIGE & ABSTRACT ORANGE GLOW */}
      <AmbientBackground />

      {/* ========================================================
          NAVBAR
      ========================================================= */}
      <header className="sticky top-0 z-50 bg-white/85 dark:bg-[#14171d]/85 backdrop-blur-md border-b border-[#eaeaea]/80 dark:border-[#222731]/80 transition-colors">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-2">
          <div
            onClick={() => navigate("/")}
            className="cursor-pointer text-[20px] sm:text-[26px] font-semibold tracking-[-0.5px] text-[#202020] dark:text-white flex items-center gap-2 shrink-0"
          >
            <span>Travel<span className="font-normal text-[#ff573d]">Genie</span></span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-[15px] font-medium text-[#555] dark:text-[#94a3b8]">
            <a
              href="#destinations"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("destinations");
              }}
              className="hover:text-[#ff573d] dark:hover:text-[#ff573d] transition-colors"
            >
              Destinations
            </a>
            <a
              href="#features"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("features");
              }}
              className="hover:text-[#ff573d] dark:hover:text-[#ff573d] transition-colors"
            >
              How It Works
            </a>
            <a
              href="#architecture"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("architecture");
              }}
              className="hover:text-[#ff573d] dark:hover:text-[#ff573d] transition-colors"
            >
              Engine Architecture
            </a>
            <a
              href="#stories"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("stories");
              }}
              className="hover:text-[#ff573d] dark:hover:text-[#ff573d] transition-colors"
            >
              Stories
            </a>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-3 md:gap-4 shrink-0">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="whitespace-nowrap shrink-0 text-[13px] sm:text-[15px] font-medium text-[#333] dark:text-white hover:text-[#ff573d] transition px-2 sm:px-3 py-1.5 sm:py-2"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => navigate("/register")}
              className="whitespace-nowrap shrink-0 h-[36px] sm:h-[44px] md:h-[46px] px-3.5 sm:px-5 md:px-6 rounded-full bg-[#ff573d] text-white text-[13px] sm:text-[14px] md:text-[15px] font-medium hover:bg-[#f44d33] hover:shadow-[0_6px_20px_rgba(255,87,61,0.3)] active:scale-[0.98] transition shadow-xs flex items-center justify-center"
            >
              Get Started<span className="hidden sm:inline">&nbsp;Free</span>
            </button>
          </div>
        </div>
      </header>

      {/* ========================================================
          HERO SECTION WITH AMBIENT GRADIENT & FLOATING SHOWCASE
      ========================================================= */}
      <section className="relative pt-12 pb-20 md:pt-20 md:pb-28 overflow-hidden">
        {/* Ambient background glows */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1100px] h-[500px] bg-gradient-to-b from-[#ff8c42]/10 via-[#ff573d]/5 to-transparent blur-3xl pointer-events-none -z-10" />
        <div className="absolute top-1/4 right-0 w-[450px] h-[450px] bg-gradient-to-bl from-amber-200/20 to-transparent blur-3xl pointer-events-none -z-10" />

        <div className="max-w-[1350px] mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* LEFT HERO TEXT & SEARCH */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-[#eaeaea] shadow-xs text-[13px] font-semibold text-[#ff573d]">
                <Sparkles size={15} />
                <span>Next-Generation Personalized Travel Intelligence</span>
              </div>

              <h1 className="text-[46px] sm:text-[56px] md:text-[66px] font-extrabold tracking-[-2px] text-[#202020] dark:text-white leading-[1.05]">
                Plan less. <br />
                <span className="bg-gradient-to-r from-[#ff573d] via-[#ff743d] to-[#ff8c42] bg-clip-text text-transparent">
                  Travel better.
                </span>
              </h1>

              <p className="text-[17px] md:text-[19px] text-[#555] dark:text-[#94a3b8] max-w-[540px] font-normal leading-relaxed mx-auto lg:mx-0">
                The smart itinerary companion that understands your natural preferences, solves real opening hours, computes geographic routes, and optimizes your budget.
              </p>

              {/* SEARCH INPUT BAR */}
              <form
                onSubmit={handleSearchSubmit}
                className="pt-2 max-w-[520px] mx-auto lg:mx-0"
              >
                <div className="p-2 rounded-full bg-white dark:bg-[#181c24] border border-[#d8d8d8] dark:border-[#2b313d] shadow-[0_8px_30px_rgba(0,0,0,0.06)] focus-within:border-[#ff573d] focus-within:ring-2 focus-within:ring-[#ff573d]/15 flex items-center transition">
                  <div className="pl-4 pr-2 text-[#777]">
                    <MapPin size={20} className="text-[#ff573d]" />
                  </div>
                  <input
                    type="text"
                    value={destinationInput}
                    onChange={(e) => setDestinationInput(e.target.value)}
                    placeholder="Where do you want to go? (e.g. Paris, Bali, Goa)"
                    className="flex-1 bg-transparent text-[15px] text-[#202020] dark:text-white outline-none placeholder:text-[#999] dark:placeholder:text-[#64748b]"
                  />
                  <button
                    type="submit"
                    className="h-[46px] px-6 rounded-full bg-[#ff573d] text-white text-[14px] font-semibold flex items-center gap-1.5 hover:bg-[#f44d33] transition shrink-0"
                  >
                    <span>Plan Trip</span>
                    <ArrowRight size={16} />
                  </button>
                </div>

                {/* POPULAR CHIPS */}
                <div className="flex flex-wrap items-center gap-2 pt-3 justify-center lg:justify-start">
                  <span className="text-[12px] text-[#777] dark:text-[#94a3b8] font-medium">Popular:</span>
                  {["Paris", "Bali", "Tokyo", "Goa", "Kashmir"].map((dest) => (
                    <button
                      key={dest}
                      type="button"
                      onClick={() => navigate(`/trips/new?destination=${encodeURIComponent(dest)}`)}
                      className="text-[12px] px-3 py-0.5 rounded-full bg-white dark:bg-[#181c24] border border-[#e5e5e5] dark:border-[#2b313d] text-[#555] dark:text-[#cbd5e1] hover:border-[#ff573d] hover:text-[#ff573d] transition"
                    >
                      {dest}
                    </button>
                  ))}
                </div>
              </form>

              {/* TRUST BADGES */}
              <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-[13px] text-[#666] dark:text-[#94a3b8]">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                  <span>Deterministic Feasibility Engine</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                  <span>Real Opening Hours Verified</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                  <span>1-Click Weather Replanning</span>
                </div>
              </div>
            </div>

            {/* RIGHT HERO LAYERED SHOWCASE WITH FLOATING WIDGETS */}
            <div className="lg:col-span-6 relative">
              {/* Floating Badge Top Right */}
              <div className="absolute -top-4 -right-4 z-20 hidden sm:flex items-center gap-2.5 p-3 px-4 rounded-2xl bg-white/95 dark:bg-[#1f242d]/95 backdrop-blur-md border border-[#eaeaea] dark:border-[#2b313d] shadow-xl">
                <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <Check size={16} strokeWidth={2.5} />
                </div>
                <div>
                  <p className="text-[12px] font-bold text-[#202020] dark:text-white">99% Interest Match</p>
                  <p className="text-[10px] text-[#777] dark:text-[#94a3b8]">Sightseeing & Photography</p>
                </div>
              </div>

              {/* Floating Badge Bottom Left */}
              <div className="absolute -bottom-6 -left-6 z-20 hidden sm:flex items-center gap-3 p-3.5 px-5 rounded-2xl bg-[#202020] dark:bg-[#1a1e24] text-white border border-transparent dark:border-[#2b313d] shadow-2xl">
                <div className="w-9 h-9 rounded-xl bg-[#ff573d] text-white flex items-center justify-center shrink-0">
                  <Sparkles size={18} />
                </div>
                <div>
                  <p className="text-[13px] font-bold">Saved ₹2,400</p>
                  <p className="text-[11px] text-white/70">With Smart Transit Optimizer</p>
                </div>
              </div>

              {/* MAIN HERO CARD CONTAINER */}
              <div className="relative rounded-[36px] bg-white dark:bg-[#181c24] p-4 sm:p-5 shadow-[0_20px_60px_rgba(0,0,0,0.08)] border border-[#eaeaea] dark:border-[#2b313d]">
                {/* CARD HEADER IMAGE */}
                <div className="relative h-[240px] rounded-[26px] overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80"
                    alt="Paris, France"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

                  <div className="absolute top-4 left-4 flex items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider bg-[#ff573d] text-white px-3 py-1 rounded-full shadow-xs">
                      Live AI Itinerary
                    </span>
                    <span className="text-[11px] font-medium bg-black/40 text-white px-2.5 py-1 rounded-full backdrop-blur-md">
                      Day 1 of 4
                    </span>
                  </div>

                  <div className="absolute bottom-4 left-5 text-white">
                    <h3 className="text-[24px] font-bold">Paris Spring Discovery</h3>
                    <p className="text-[13px] text-white/80">
                      Relaxed Pace • Low Walking • French Gastronomy
                    </p>
                  </div>
                </div>

                {/* TIMELINE ACTIVITIES */}
                <div className="p-3 space-y-3 pt-4">
                  {/* STOP 1 */}
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-[#fafafa] dark:bg-[#1f242d] border border-[#eee] dark:border-[#2b313d]">
                    <div className="flex items-center gap-3.5">
                      <div className="w-12 h-12 rounded-xl bg-white dark:bg-[#14171d] border border-[#eee] dark:border-[#2b313d] flex flex-col items-center justify-center shrink-0">
                        <span className="text-[13px] font-bold text-[#ff573d]">09:00</span>
                        <span className="text-[10px] text-[#888] dark:text-[#777]">Start</span>
                      </div>
                      <div>
                        <h4 className="text-[14px] font-bold text-[#202020] dark:text-white">Eiffel Tower & Champ de Mars</h4>
                        <p className="text-[12px] text-[#777] dark:text-[#94a3b8]">Attraction • 120 min • 4.8★</p>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-100/70 dark:bg-emerald-950/40 px-2.5 py-1 rounded-full">
                      99% Match
                    </span>
                  </div>

                  {/* TRANSIT */}
                  <div className="flex items-center gap-2 pl-8 text-[12px] text-[#777] dark:text-[#94a3b8]">
                    <Footprints size={14} className="text-emerald-600" />
                    <span>15 min scenic walk • 0.9 km</span>
                  </div>

                  {/* STOP 2 */}
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-[#fafafa] dark:bg-[#1f242d] border border-[#eee] dark:border-[#2b313d]">
                    <div className="flex items-center gap-3.5">
                      <div className="w-12 h-12 rounded-xl bg-white dark:bg-[#14171d] border border-[#eee] dark:border-[#2b313d] flex flex-col items-center justify-center shrink-0">
                        <span className="text-[13px] font-bold text-[#ff573d]">12:15</span>
                        <span className="text-[10px] text-[#888] dark:text-[#777]">Lunch</span>
                      </div>
                      <div>
                        <h4 className="text-[14px] font-bold text-[#202020] dark:text-white">Le Marais Artisan Bistro</h4>
                        <p className="text-[12px] text-[#777] dark:text-[#94a3b8]">Dining • French Cuisine • Fits Daily Budget</p>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-blue-700 dark:text-blue-400 bg-blue-100/70 dark:bg-blue-950/40 px-2.5 py-1 rounded-full">
                      Curated
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          METRICS & TRUST TICKER
      ========================================================= */}
      <section className="py-8 bg-white/80 dark:bg-[#14171d]/80 backdrop-blur-md border-y border-[#eaeaea] dark:border-[#222731]">
        <div className="max-w-[1300px] mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="space-y-1">
            <h3 className="text-[32px] md:text-[38px] font-black text-[#202020] dark:text-white">18,400+</h3>
            <p className="text-[13px] text-[#777] dark:text-[#94a3b8] font-medium">Itineraries Generated</p>
          </div>
          <div className="space-y-1">
            <h3 className="text-[32px] md:text-[38px] font-black text-[#ff573d]">0.8s</h3>
            <p className="text-[13px] text-[#777] dark:text-[#94a3b8] font-medium">Optimization Engine Speed</p>
          </div>
          <div className="space-y-1">
            <h3 className="text-[32px] md:text-[38px] font-black text-[#202020] dark:text-white">100%</h3>
            <p className="text-[13px] text-[#777] dark:text-[#94a3b8] font-medium">Opening Hours Feasibility</p>
          </div>
          <div className="space-y-1">
            <h3 className="text-[32px] md:text-[38px] font-black text-emerald-600 dark:text-emerald-400">4.9 / 5</h3>
            <p className="text-[13px] text-[#777] dark:text-[#94a3b8] font-medium">Traveler Satisfaction Score</p>
          </div>
        </div>
      </section>

      {/* ========================================================
          TRENDING DESTINATIONS GALLERY
      ========================================================= */}
      <section id="destinations" className="py-20 md:py-28 scroll-mt-28 relative">
        <div className="max-w-[1350px] mx-auto px-6 space-y-12">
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

            {/* Category Filter Pills & Explore All */}
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-3">
              {[
                { id: "all", label: "All Places (6)" },
                { id: "international", label: "International (4)" },
                { id: "india", label: "Incredible India (2)" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDestinationCategory(tab.id)}
                  className={`
                    px-4 py-2 rounded-full text-[13px] font-semibold transition-all duration-200 border
                    ${
                      destinationCategory === tab.id
                        ? "bg-[#ff573d] border-[#ff573d] text-white shadow-[0_4px_15px_rgba(255,87,61,0.3)] scale-105"
                        : "bg-white dark:bg-[#1a202c] border-[#e2dcce] dark:border-[#2d3748] text-[#555] dark:text-[#cbd5e1] hover:border-[#ff573d]/50 hover:text-[#ff573d]"
                    }
                  `}
                >
                  {tab.label}
                </button>
              ))}

              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                className="px-4 py-2 rounded-full text-[13px] font-semibold bg-[#faf7f2] dark:bg-[#151a23] border border-[#e2dcce] dark:border-[#2d3748] text-[#ff573d] hover:border-[#ff573d] transition flex items-center gap-1.5"
              >
                <span>View All 85+ Places</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredDestinations.map((dest) => (
              <div
                key={dest.name}
                onClick={() => navigate(`/trips/new?destination=${encodeURIComponent(dest.name)}`)}
                className="
                  cursor-pointer group rounded-[28px]
                  bg-white dark:bg-[#18202c]
                  border-2 border-[#e6e1d6] dark:border-[#2d3748]
                  shadow-[0_8px_24px_rgba(0,0,0,0.06)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.45)]
                  hover:shadow-[0_20px_45px_rgba(255,87,61,0.18)] dark:hover:border-[#ff573d]/60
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
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4 bg-white dark:bg-[#18202c]">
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
          INTERACTIVE ENGINE SIMULATOR (FEATURE PLAYGROUND)
      ========================================================= */}
      <section id="features" className="py-24 bg-white/80 dark:bg-[#14171d]/80 backdrop-blur-md border-y border-[#eaeaea] dark:border-[#222731] scroll-mt-20">
        <div className="max-w-[1300px] mx-auto px-6 space-y-14">
          <div className="text-center max-w-[700px] mx-auto space-y-3">
            <span className="text-[13px] font-bold uppercase tracking-wider text-[#ff573d]">
              Interactive Architecture
            </span>
            <h2 className="text-[34px] md:text-[44px] font-bold text-[#202020] dark:text-white tracking-[-1px]">
              See the TravelGenie Engine in Action
            </h2>
            <p className="text-[#666] dark:text-[#94a3b8] text-[16px]">
              Explore how probabilistic AI understanding bridges with deterministic scheduling algorithms.
            </p>
          </div>

          {/* SIMULATOR TABS */}
          <div className="flex items-center justify-center gap-2 overflow-x-auto pb-2">
            {[
              { id: "ai", label: "1. Natural AI Understanding" },
              { id: "routes", label: "2. Route & Opening Hours" },
              { id: "weather", label: "3. Weather Replanning" },
              { id: "budget", label: "4. Budget Optimizer" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFeatureTab(tab.id)}
                className={`px-6 py-3 rounded-full text-[14px] font-bold transition whitespace-nowrap ${
                  activeFeatureTab === tab.id
                    ? "bg-[#202020] dark:bg-[#ff573d] text-white shadow-md"
                    : "bg-[#f5f5f5] dark:bg-[#1e232c] text-[#666] dark:text-[#94a3b8] hover:bg-[#eaeaea] dark:hover:bg-[#282f3a]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* SIMULATOR DISPLAY PANELS */}
          <div className="bg-[#faf9f6] dark:bg-[#181c24] rounded-[36px] border border-[#e8e8e8] dark:border-[#2b313d] p-8 md:p-12 shadow-sm">
            {activeFeatureTab === "ai" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center animate-in fade-in duration-300">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 text-[#ff573d] text-[13px] font-bold uppercase tracking-wider">
                    <Sparkles size={16} />
                    <span>Zero Prompts Hassle</span>
                  </div>
                  <h3 className="text-[28px] font-bold text-[#202020] dark:text-white">
                    Speak naturally. We extract the math.
                  </h3>
                  <p className="text-[#666] dark:text-[#94a3b8] text-[15px] leading-relaxed">
                    Instead of forcing you to fill out 20 form dropdowns, TravelGenie accepts free-form speech like:
                    <em> "I want a relaxing holiday with lots of coffee, modern art galleries, and photography. No crowded nightclubs."</em>
                  </p>
                  <p className="text-[#666] dark:text-[#94a3b8] text-[15px] leading-relaxed">
                    Our AI parser translates this directly into constraints: pace, walking limit, category exclusions, and preferred dining styles.
                  </p>
                </div>

                <div className="bg-white dark:bg-[#1f242d] rounded-[26px] p-6 border border-[#eaeaea] dark:border-[#2b313d] shadow-md space-y-4">
                  <div className="p-3.5 rounded-2xl bg-[#f7f7f7] dark:bg-[#14171d] border border-[#eee] dark:border-[#2b313d] text-[14px] text-[#444] dark:text-[#cbd5e1] italic">
                    "I want a relaxing trip with beaches, good food and photography. I don't want too much walking."
                  </div>
                  <div className="space-y-2">
                    <span className="text-[12px] font-bold text-[#888] dark:text-[#777] uppercase tracking-wider">
                      Extracted Constraints
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <span className="px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 text-[12px] font-bold">
                        ✓ Relaxed Pace
                      </span>
                      <span className="px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-950/50 text-blue-800 dark:text-blue-300 text-[12px] font-bold">
                        ✓ Low Walking Tolerance (&lt; 4 km/day)
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#ff573d]/10 text-[#ff573d] text-[12px] font-bold">
                        ✓ Photography Focus
                      </span>
                      <span className="px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 text-[12px] font-bold">
                        ✓ Culinary Venues
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeFeatureTab === "routes" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center animate-in fade-in duration-300">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 text-[#ff573d] text-[13px] font-bold uppercase tracking-wider">
                    <Compass size={16} />
                    <span>Feasibility Scheduling</span>
                  </div>
                  <h3 className="text-[28px] font-bold text-[#202020] dark:text-white">
                    Never arrive at a closed museum again.
                  </h3>
                  <p className="text-[#666] dark:text-[#94a3b8] text-[15px] leading-relaxed">
                    Most AI planners suggest impossible itineraries (e.g. visiting a museum on Tuesday when it's closed, or scheduling 3 venues across town with zero transit allowance).
                  </p>
                  <p className="text-[#666] dark:text-[#94a3b8] text-[15px] leading-relaxed">
                    TravelGenie runs a deterministic graph solver checking exact open/close hours, calculating haversine transit durations, and automatically scheduling meal pauses.
                  </p>
                </div>

                <div className="bg-white dark:bg-[#1f242d] rounded-[26px] p-6 border border-[#eaeaea] dark:border-[#2b313d] shadow-md space-y-3">
                  <div className="flex items-center justify-between text-[13px] font-bold pb-2 border-b border-[#eee] dark:border-[#2b313d] text-[#202020] dark:text-white">
                    <span>Sequenced Stop</span>
                    <span>Transit Calculation</span>
                  </div>
                  <div className="space-y-2 text-[13px]">
                    <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-300 flex justify-between items-center">
                      <span>10:00 - Louvre Museum (Open 09:00-18:00)</span>
                      <span className="font-bold">✓ Feasible</span>
                    </div>
                    <div className="pl-6 text-[12px] text-[#777] dark:text-[#94a3b8]">
                      🚶 15 min walk transit allowed before lunch
                    </div>
                    <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-300 flex justify-between items-center">
                      <span>12:15 - Le Marais Lunch Pause</span>
                      <span className="font-bold">✓ 75 min break</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeFeatureTab === "weather" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center animate-in fade-in duration-300">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 text-amber-600 dark:text-amber-400 text-[13px] font-bold uppercase tracking-wider">
                    <CloudSun size={16} />
                    <span>Dynamic Sensor Replanning</span>
                  </div>
                  <h3 className="text-[28px] font-bold text-[#202020] dark:text-white">
                    Rain on your beach day? Adapt in 1-click.
                  </h3>
                  <p className="text-[#666] dark:text-[#94a3b8] text-[15px] leading-relaxed">
                    Weather forecasts fluctuate. When rain or storms threaten an outdoor afternoon, TravelGenie alerts you and allows 1-click replanning.
                  </p>
                  <p className="text-[#666] dark:text-[#94a3b8] text-[15px] leading-relaxed">
                    The optimizer automatically swaps outdoor viewpoints for covered architectural gems and indoor cultural venues without breaking your schedule.
                  </p>
                </div>

                <div className="bg-white dark:bg-[#1f242d] rounded-[26px] p-6 border border-amber-200 dark:border-amber-900/50 shadow-md space-y-4">
                  <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 text-amber-900 dark:text-amber-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[14px]">⛈️ Weather Advisory Day 2</span>
                      <span className="text-[12px] font-semibold bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-200 px-2 py-0.5 rounded-full">Rain 78%</span>
                    </div>
                    <p className="text-[13px]">
                      Rain expected during your outdoor walk. Click below to substitute with top indoor cultural venues.
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate("/dashboard")}
                      className="h-[38px] px-5 rounded-full bg-amber-600 hover:bg-amber-700 text-white text-[12px] font-bold transition"
                    >
                      Replan Day with Indoor Sights
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeFeatureTab === "budget" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center animate-in fade-in duration-300">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-[13px] font-bold uppercase tracking-wider">
                    <DollarSign size={16} />
                    <span>Intelligent Spend Optimization</span>
                  </div>
                  <h3 className="text-[28px] font-bold text-[#202020] dark:text-white">
                    Stay under budget without compromising fun.
                  </h3>
                  <p className="text-[#666] dark:text-[#94a3b8] text-[15px] leading-relaxed">
                    TravelGenie allocates your total budget realistically across accommodation, dining, admissions, and transit.
                  </p>
                  <p className="text-[#666] dark:text-[#94a3b8] text-[15px] leading-relaxed">
                    Its cost optimizer identifies high-ROI swaps (e.g. city passes over individual tickets, or taking the express metro rather than peak-surge taxis).
                  </p>
                </div>

                <div className="bg-white dark:bg-[#1f242d] rounded-[26px] p-6 border border-[#eaeaea] dark:border-[#2b313d] shadow-md space-y-3">
                  <div className="p-3.5 rounded-2xl bg-[#fafafa] dark:bg-[#14171d] border border-[#eee] dark:border-[#2b313d] flex justify-between items-center text-[13px]">
                    <div>
                      <h5 className="font-bold text-[#202020] dark:text-white">Take Metro instead of Taxi on Day 2</h5>
                      <p className="text-[11px] text-[#777] dark:text-[#94a3b8]">Fast connection with zero road congestion</p>
                    </div>
                    <span className="font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/50 px-2.5 py-1 rounded-full">
                      Save ₹800
                    </span>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#fafafa] dark:bg-[#14171d] border border-[#eee] dark:border-[#2b313d] flex justify-between items-center text-[13px]">
                    <div>
                      <h5 className="font-bold text-[#202020] dark:text-white">Select Local Artisan Bistro</h5>
                      <p className="text-[11px] text-[#777] dark:text-[#94a3b8]">Authentic regional cuisine at local rates</p>
                    </div>
                    <span className="font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/50 px-2.5 py-1 rounded-full">
                      Save ₹1,400
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ========================================================
          ENGINE ARCHITECTURE & SYSTEM DESIGN SECTION
      ========================================================= */}
      <section id="architecture" className="py-24 bg-white/70 dark:bg-[#14171d]/70 backdrop-blur-md border-y border-[#eae5db] dark:border-[#222731] scroll-mt-20 transition-colors">
        <div className="max-w-[1350px] mx-auto px-6 space-y-16">
          <div className="text-center max-w-[820px] mx-auto space-y-3">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#ff573d]/10 text-[#ff573d] text-[12px] font-bold uppercase tracking-wider">
              <Cpu size={14} />
              <span>Algorithmic System Architecture</span>
            </span>
            <h2 className="text-[34px] md:text-[44px] font-bold text-[#202020] dark:text-white tracking-[-1px] leading-tight">
              Neural Natural Language Meets <br className="hidden sm:inline" />
              <span className="text-[#ff573d]">Deterministic Graph Optimization</span>
            </h2>
            <p className="text-[#555] dark:text-[#cbd5e1] text-[16px] leading-relaxed">
              Generic generative AI models routinely hallucinate closed museums, impossible cross-town commutes, and unrealistic budgets. TravelGenie solves this through a robust 4-stage pipeline combining probabilistic intent parsing with mathematical constraint verification.
            </p>
          </div>

          {/* 4-STAGE PIPELINE CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* STAGE 1 */}
            <div className="p-7 rounded-[28px] bg-white dark:bg-[#1c222c] border border-[#e5e1d8] dark:border-[#2b3342] shadow-xs hover:shadow-md transition space-y-4 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#ff573d] to-[#ff8c42] text-white flex items-center justify-center font-bold text-[16px] shadow-sm">
                  01
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#ff573d] block mb-1">
                    Stage 1 • Probabilistic
                  </span>
                  <h3 className="text-[18px] font-bold text-[#202020] dark:text-white">
                    Neural Intent Extraction
                  </h3>
                </div>
                <p className="text-[13px] text-[#555] dark:text-[#cbd5e1] leading-relaxed">
                  Processes free-form traveler descriptions into 12-dimensional structured constraints: pacing velocity, max daily walking tolerance (&lt;4 km), dietary flags, and interest vectors.
                </p>
              </div>
              <div className="pt-4 border-t border-[#f0f0f0] dark:border-[#2b3342] flex items-center justify-between text-[11px] text-[#777] dark:text-[#94a3b8]">
                <span>NLP Accuracy</span>
                <span className="font-bold text-[#202020] dark:text-white">99.2% Extracted</span>
              </div>
            </div>

            {/* STAGE 2 */}
            <div className="p-7 rounded-[28px] bg-white dark:bg-[#1c222c] border border-[#e5e1d8] dark:border-[#2b3342] shadow-xs hover:shadow-md transition space-y-4 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-500 text-white flex items-center justify-center font-bold text-[16px] shadow-sm">
                  02
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-blue-500 block mb-1">
                    Stage 2 • Spatial Graph
                  </span>
                  <h3 className="text-[18px] font-bold text-[#202020] dark:text-white">
                    Geographic Clustering
                  </h3>
                </div>
                <p className="text-[13px] text-[#555] dark:text-[#cbd5e1] leading-relaxed">
                  Calculates Haversine & OSRM pairwise distance matrices. Partitions candidate POIs into localized daily geographical clusters to eliminate wasteful cross-city transit backtrack.
                </p>
              </div>
              <div className="pt-4 border-t border-[#f0f0f0] dark:border-[#2b3342] flex items-center justify-between text-[11px] text-[#777] dark:text-[#94a3b8]">
                <span>Transit Reduction</span>
                <span className="font-bold text-blue-500">42% Less Travel Time</span>
              </div>
            </div>

            {/* STAGE 3 */}
            <div className="p-7 rounded-[28px] bg-white dark:bg-[#1c222c] border border-[#e5e1d8] dark:border-[#2b3342] shadow-xs hover:shadow-md transition space-y-4 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center font-bold text-[16px] shadow-sm">
                  03
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-500 block mb-1">
                    Stage 3 • Deterministic
                  </span>
                  <h3 className="text-[18px] font-bold text-[#202020] dark:text-white">
                    Opening Hours Feasibility
                  </h3>
                </div>
                <p className="text-[13px] text-[#555] dark:text-[#cbd5e1] leading-relaxed">
                  Validates chronological arrival and dwell times against real operating windows. Automatically injects mandatory lunch & dinner intervals and verifies buffer limits.
                </p>
              </div>
              <div className="pt-4 border-t border-[#f0f0f0] dark:border-[#2b3342] flex items-center justify-between text-[11px] text-[#777] dark:text-[#94a3b8]">
                <span>Feasibility Check</span>
                <span className="font-bold text-emerald-500">100% Zero Conflict</span>
              </div>
            </div>

            {/* STAGE 4 */}
            <div className="p-7 rounded-[28px] bg-white dark:bg-[#1c222c] border border-[#e5e1d8] dark:border-[#2b3342] shadow-xs hover:shadow-md transition space-y-4 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center font-bold text-[16px] shadow-sm">
                  04
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-500 block mb-1">
                    Stage 4 • Dynamic Sensors
                  </span>
                  <h3 className="text-[18px] font-bold text-[#202020] dark:text-white">
                    Weather & Budget Rebalancer
                  </h3>
                </div>
                <p className="text-[13px] text-[#555] dark:text-[#cbd5e1] leading-relaxed">
                  Real-time Open-Meteo rain precipitation triggers 1-click indoor venue substitutions. The Pareto budget optimizer identifies high-value city passes and culinary swaps.
                </p>
              </div>
              <div className="pt-4 border-t border-[#f0f0f0] dark:border-[#2b3342] flex items-center justify-between text-[11px] text-[#777] dark:text-[#94a3b8]">
                <span>Latency</span>
                <span className="font-bold text-amber-500">&lt; 0.8s Total Cycle</span>
              </div>
            </div>
          </div>

          {/* DEEP-DIVE ARCHITECTURE CARD WITH INTERACTIVE DATAFLOW */}
          <div className="rounded-[32px] bg-white dark:bg-[#1c222c] border border-[#e5e1d8] dark:border-[#2b3342] p-8 md:p-12 shadow-sm space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-[#eee] dark:border-[#2b3342]">
              <div>
                <span className="text-[12px] font-bold uppercase tracking-wider text-[#ff573d]">
                  Technical Specifications
                </span>
                <h3 className="text-[24px] font-bold text-[#202020] dark:text-white mt-1">
                  Full-Stack Architecture & Algorithmic Guarantees
                </h3>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-full bg-[#f4f4f4] dark:bg-[#28303d] text-[12px] font-semibold text-[#555] dark:text-[#e2e8f0]">
                  React 19 + Tailwind
                </span>
                <span className="px-3 py-1 rounded-full bg-[#f4f4f4] dark:bg-[#28303d] text-[12px] font-semibold text-[#555] dark:text-[#e2e8f0]">
                  Node.js + Express
                </span>
                <span className="px-3 py-1 rounded-full bg-[#f4f4f4] dark:bg-[#28303d] text-[12px] font-semibold text-[#555] dark:text-[#e2e8f0]">
                  MongoDB Persistence
                </span>
                <span className="px-3 py-1 rounded-full bg-[#ff573d]/15 text-[#ff573d] text-[12px] font-bold">
                  Leaflet + Open-Meteo
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-[#202020] dark:text-white font-bold text-[15px]">
                  <GitBranch size={17} className="text-[#ff573d]" />
                  <h4>Mathematical Rigor</h4>
                </div>
                <p className="text-[13px] text-[#555] dark:text-[#cbd5e1] leading-relaxed">
                  POIs are scored using a normalized utility function: <code className="text-[11px] font-mono bg-[#f5f5f5] dark:bg-[#28303d] text-[#202020] dark:text-[#f8fafc] px-1.5 py-0.5 rounded">Score = α·Interest + β·Rating - γ·Distance</code> with dynamic weighting tailored to user budget and travel style.
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-[#202020] dark:text-white font-bold text-[15px]">
                  <Activity size={17} className="text-emerald-500" />
                  <h4>Real-Time Replanning Loop</h4>
                </div>
                <p className="text-[13px] text-[#555] dark:text-[#cbd5e1] leading-relaxed">
                  Users can drag, reorder, or swap activities anytime. The backend immediately recalculates transit durations and highlights opening hours conflicts in red with 1-click auto-repair.
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-[#202020] dark:text-white font-bold text-[15px]">
                  <ShieldCheck size={17} className="text-blue-500" />
                  <h4>Explainable Recommendations</h4>
                </div>
                <p className="text-[13px] text-[#555] dark:text-[#cbd5e1] leading-relaxed">
                  Every scheduled destination item surfaces an explainable percentage match and transparent rationale (e.g. <em>"98% match for your interest in French history and architectural sightseeing"</em>).
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          TRAVELER STORIES & REAL-WORLD JOURNEYS SECTION
      ========================================================= */}
      <section id="stories" className="py-20 scroll-mt-20 relative">
        <span id="testimonials" className="absolute -top-20" />
        <div className="max-w-[1350px] mx-auto px-6 space-y-10">
          <div className="text-center max-w-[700px] mx-auto space-y-2.5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#ff573d]/10 text-[#ff573d] text-[12px] font-bold uppercase tracking-wider">
              <Quote size={14} />
              <span>Real Traveler Stories</span>
            </span>
            <h2 className="text-[34px] md:text-[44px] font-bold text-[#202020] dark:text-white tracking-[-1px] leading-tight">
              Stories from the Road
            </h2>
            <p className="text-[#555] dark:text-[#cbd5e1] text-[16px] leading-relaxed">
              From solo backpackers adapting to rain in Paris to college friends coordinating in Goa—see how travelers explore with TravelGenie.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* STORY 1: PARIS */}
            <div className="group rounded-[30px] bg-white dark:bg-[#1c222c] border border-[#e5e1d8] dark:border-[#2b3342] overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between">
              <div>
                <div className="relative h-[200px] overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=700&q=80"
                    alt="Paris Traveler Story"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <span className="absolute top-3.5 left-3.5 text-[10px] font-bold uppercase tracking-wider bg-amber-500 text-white px-2.5 py-1 rounded-full shadow-xs">
                    ⚡ Weather Replanned
                  </span>
                  <div className="absolute bottom-3 left-4 text-white">
                    <p className="text-[11px] text-white/80 uppercase font-semibold">Paris, France</p>
                    <h4 className="text-[17px] font-bold">5-Day Spring Trail</h4>
                  </div>
                </div>

                <div className="p-5 space-y-3.5">
                  <div className="flex items-center gap-1 text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={14} fill="currentColor" />
                    ))}
                    <span className="text-[12px] font-bold text-[#202020] dark:text-white ml-1">5.0</span>
                  </div>

                  <p className="text-[13px] text-[#555] dark:text-[#cbd5e1] leading-relaxed italic">
                    "When a sudden downpour hit Day 3 near the Eiffel Tower, TravelGenie pushed a live advisory, relocated my afternoon to the Musée d'Orsay, and updated transit without missing a beat."
                  </p>
                </div>
              </div>

              <div className="p-5 pt-0">
                <div className="pt-3.5 border-t border-[#f0f0f0] dark:border-[#2b3342] flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#ff573d] to-[#ff8c42] text-white flex items-center justify-center font-bold text-[12px]">
                      R
                    </div>
                    <div>
                      <p className="text-[13px] font-bold text-[#202020] dark:text-white">Rohan Verma</p>
                      <p className="text-[11px] text-[#777] dark:text-[#94a3b8]">Solo Explorer</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full">
                    Saved 2.5 hrs
                  </span>
                </div>
              </div>
            </div>

            {/* STORY 2: GOA */}
            <div className="group rounded-[30px] bg-white dark:bg-[#1c222c] border border-[#e5e1d8] dark:border-[#2b3342] overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between">
              <div>
                <div className="relative h-[200px] overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=700&q=80"
                    alt="Goa Group Trip Story"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <span className="absolute top-3.5 left-3.5 text-[10px] font-bold uppercase tracking-wider bg-blue-500 text-white px-2.5 py-1 rounded-full shadow-xs">
                    🤝 Group Consensus
                  </span>
                  <div className="absolute bottom-3 left-4 text-white">
                    <p className="text-[11px] text-white/80 uppercase font-semibold">Goa, India</p>
                    <h4 className="text-[17px] font-bold">4-Day Reunion</h4>
                  </div>
                </div>

                <div className="p-5 space-y-3.5">
                  <div className="flex items-center gap-1 text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={14} fill="currentColor" />
                    ))}
                    <span className="text-[12px] font-bold text-[#202020] dark:text-white ml-1">4.9</span>
                  </div>

                  <p className="text-[13px] text-[#555] dark:text-[#cbd5e1] leading-relaxed italic">
                    "Coordinating 6 friends with different budgets used to take 50 WhatsApp fights. With the group vote link, everyone upvoted beach clubs and seafood shacks, generating a 100% agreed itinerary."
                  </p>
                </div>
              </div>

              <div className="p-5 pt-0">
                <div className="pt-3.5 border-t border-[#f0f0f0] dark:border-[#2b3342] flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#202020] dark:bg-[#28303d] text-white flex items-center justify-center font-bold text-[12px]">
                      A
                    </div>
                    <div>
                      <p className="text-[13px] font-bold text-[#202020] dark:text-white">Ananya Deshmukh</p>
                      <p className="text-[11px] text-[#777] dark:text-[#94a3b8]">6 Travelers</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded-full">
                    0 Conflicts
                  </span>
                </div>
              </div>
            </div>

            {/* STORY 3: TOKYO */}
            <div className="group rounded-[30px] bg-white dark:bg-[#1c222c] border border-[#e5e1d8] dark:border-[#2b3342] overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between">
              <div>
                <div className="relative h-[200px] overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=700&q=80"
                    alt="Tokyo Traveler Story"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <span className="absolute top-3.5 left-3.5 text-[10px] font-bold uppercase tracking-wider bg-emerald-600 text-white px-2.5 py-1 rounded-full shadow-xs">
                    💰 Saved ₹5,200
                  </span>
                  <div className="absolute bottom-3 left-4 text-white">
                    <p className="text-[11px] text-white/80 uppercase font-semibold">Tokyo, Japan</p>
                    <h4 className="text-[17px] font-bold">7-Day Quest</h4>
                  </div>
                </div>

                <div className="p-5 space-y-3.5">
                  <div className="flex items-center gap-1 text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={14} fill="currentColor" />
                    ))}
                    <span className="text-[12px] font-bold text-[#202020] dark:text-white ml-1">5.0</span>
                  </div>

                  <p className="text-[13px] text-[#555] dark:text-[#cbd5e1] leading-relaxed italic">
                    "The budget optimizer suggested a 72-hour Subway ticket, saving us over ₹5,200. Plus, the opening hours validator stopped us from arriving at Tsukiji on a closed public holiday."
                  </p>
                </div>
              </div>

              <div className="p-5 pt-0">
                <div className="pt-3.5 border-t border-[#f0f0f0] dark:border-[#2b3342] flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-[12px]">
                      S
                    </div>
                    <div>
                      <p className="text-[13px] font-bold text-[#202020] dark:text-white">Siddharth Joshi</p>
                      <p className="text-[11px] text-[#777] dark:text-[#94a3b8]">Food & Culture</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full">
                    100% Feasible
                  </span>
                </div>
              </div>
            </div>

            {/* STORY 4: KASHMIR */}
            <div className="group rounded-[30px] bg-white dark:bg-[#1c222c] border border-[#e5e1d8] dark:border-[#2b3342] overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between">
              <div>
                <div className="relative h-[200px] overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=700&q=80"
                    alt="Kashmir Traveler Story"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <span className="absolute top-3.5 left-3.5 text-[10px] font-bold uppercase tracking-wider bg-purple-600 text-white px-2.5 py-1 rounded-full shadow-xs">
                    🏔️ Relaxed Pacing
                  </span>
                  <div className="absolute bottom-3 left-4 text-white">
                    <p className="text-[11px] text-white/80 uppercase font-semibold">Kashmir, India</p>
                    <h4 className="text-[17px] font-bold">6-Day Scenic Trip</h4>
                  </div>
                </div>

                <div className="p-5 space-y-3.5">
                  <div className="flex items-center gap-1 text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={14} fill="currentColor" />
                    ))}
                    <span className="text-[12px] font-bold text-[#202020] dark:text-white ml-1">4.9</span>
                  </div>

                  <p className="text-[13px] text-[#555] dark:text-[#cbd5e1] leading-relaxed italic">
                    "We chose 'Relaxed' pace with low walking tolerance. The itinerary balanced morning Dal Lake shikaras with Gulmarg gondolas without ever making us feel rushed or exhausted."
                  </p>
                </div>
              </div>

              <div className="p-5 pt-0">
                <div className="pt-3.5 border-t border-[#f0f0f0] dark:border-[#2b3342] flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold text-[12px]">
                      M
                    </div>
                    <div>
                      <p className="text-[13px] font-bold text-[#202020] dark:text-white">Meera Nair</p>
                      <p className="text-[11px] text-[#777] dark:text-[#94a3b8]">Nature & Scenic</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/40 px-2 py-0.5 rounded-full">
                    &lt;3 km/day
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          CALL TO ACTION BANNER
      ========================================================= */}
      <section className="py-16 px-6">
        <div className="max-w-[1300px] mx-auto rounded-[36px] bg-gradient-to-r from-[#1c1c1c] via-[#242424] to-[#1a1a1a] text-white p-10 md:p-16 text-center relative overflow-hidden shadow-2xl border border-white/10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-[#ff573d]/20 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 max-w-[680px] mx-auto space-y-6">
            <h2 className="text-[36px] md:text-[48px] font-extrabold tracking-[-1.5px] leading-tight">
              Ready to create your dream itinerary in seconds?
            </h2>
            <p className="text-white/80 text-[16px]">
              No credit card required. Free personalized planning with verified operating hours and budget optimization.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => navigate("/trips/new")}
                className="w-full sm:w-auto h-[56px] px-9 rounded-full bg-[#ff573d] text-white text-[16px] font-semibold hover:bg-[#f44d33] hover:shadow-[0_8px_25px_rgba(255,87,61,0.35)] transition shadow-lg"
              >
                Start Planning Now
              </button>
              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                className="w-full sm:w-auto h-[56px] px-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-[16px] font-semibold backdrop-blur-md transition"
              >
                Explore Destinations
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          FOOTER
      ========================================================= */}
      <footer className="bg-white/85 dark:bg-[#14171d]/85 backdrop-blur-md border-t border-[#eaeaea] dark:border-[#222731] py-14 px-6 transition-colors relative z-10">
        <div className="max-w-[1300px] mx-auto space-y-8">
          {/* Main Footer Row */}
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <span
                onClick={() => navigate("/")}
                className="cursor-pointer text-[24px] font-semibold tracking-[-0.5px] text-[#202020] dark:text-white flex items-center gap-1"
              >
                Travel<span className="font-normal text-[#ff573d]">Genie</span>
              </span>
              <span className="hidden sm:inline-block text-[12px] px-2.5 py-0.5 rounded-full bg-[#f0ede6] dark:bg-[#1e2532] text-[#666] dark:text-[#94a3b8] font-medium border border-[#e2dcd0] dark:border-[#2c3749]">
                B.Tech Capstone Project
              </span>
            </div>

            {/* CREATED BY HIGHLIGHT BADGE */}
            <div className="inline-flex flex-col sm:flex-row items-center gap-2 sm:gap-3 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#ff573d]/10 via-amber-500/10 to-[#ff573d]/10 border border-[#ff573d]/30 dark:border-[#ff573d]/35 backdrop-blur-md shadow-xs hover:border-[#ff573d]/60 hover:shadow-[0_4px_20px_rgba(255,87,61,0.15)] transition-all duration-300">
              <div className="flex items-center gap-2">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#ff573d] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#ff573d]"></span>
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#ff573d]">
                  Created by
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 text-[13.5px] font-semibold text-[#1a1a1a] dark:text-white">
                <a
                  href="https://www.linkedin.com/in/ersumitsingh/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#ff573d] transition-colors underline-offset-2 hover:underline"
                >
                  Sumit Singh
                </a>
                <span className="text-[#ccc] dark:text-[#555] text-[12px]">•</span>
                <a
                  href="https://www.linkedin.com/in/supriyayadavdeveloper/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#ff573d] transition-colors underline-offset-2 hover:underline"
                >
                  Supriya Yadav
                </a>
                <span className="text-[#ccc] dark:text-[#555] text-[12px]">•</span>
                <a
                  href="https://www.linkedin.com/in/vishalbihani01/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#ff573d] transition-colors underline-offset-2 hover:underline"
                >
                  Vishal Bihani
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div className="flex items-center gap-6 text-[14px] font-medium text-[#555] dark:text-[#94a3b8]">
              <button type="button" onClick={() => navigate("/login")} className="hover:text-[#ff573d] transition-colors">Sign In</button>
              <button type="button" onClick={() => navigate("/register")} className="hover:text-[#ff573d] transition-colors">Sign Up</button>
              <button type="button" onClick={() => navigate("/dashboard")} className="hover:text-[#ff573d] transition-colors">Dashboard</button>
            </div>
          </div>

          {/* Sub-Footer Row */}
          <div className="pt-6 border-t border-[#ede8de] dark:border-[#222936] flex flex-col sm:flex-row items-center justify-between gap-3 text-[12.5px] text-[#777] dark:text-[#94a3b8]">
            <p>
              © {new Date().getFullYear()} TravelGenie. AI Travel Intelligence & Deterministic Optimization.
            </p>
            <p className="text-[12px] text-[#888] dark:text-[#777]">
              Engineered with React 19, Node.js, Express, MongoDB & Open-Meteo
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
