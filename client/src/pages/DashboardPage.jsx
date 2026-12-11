import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Compass,
  Calendar,
  CreditCard,
  Bookmark,
  Plus,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Star,
  Users,
  Clock,
  Sparkles,
  MapPin,
  CheckCircle2,
  Map,
  CloudSun,
  DollarSign,
  Plane,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";

function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [trips, setTrips] = useState([]);
  const [featuredDestinations, setFeaturedDestinations] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [savedPlaces, setSavedPlaces] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [tripsRes, destRes, expRes, savedRes] = await Promise.allSettled([
          API.get("/trips"),
          API.get("/pois/featured"),
          API.get("/expenses"),
          API.get("/saved"),
        ]);

        if (tripsRes.status === "fulfilled") {
          setTrips(tripsRes.value.data.trips || []);
        }
        if (destRes.status === "fulfilled") {
          setFeaturedDestinations(destRes.value.data.destinations || []);
        }
        if (expRes.status === "fulfilled") {
          setExpenses(expRes.value.data.expenses || []);
        }
        if (savedRes.status === "fulfilled") {
          setSavedPlaces(savedRes.value.data.savedPlaces || []);
        }
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const totalSpent = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
  const upcomingTrips = trips.filter((t) => t.status !== "Completed");
  const nextTrip = upcomingTrips.length > 0 ? upcomingTrips[0] : null;
  const otherTrips = upcomingTrips.length > 1 ? upcomingTrips.slice(1) : [];
  const visibleTrips = otherTrips.slice(0, 6);
  const scrollContainerRef = useRef(null);

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: -340, behavior: "smooth" });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: 340, behavior: "smooth" });
    }
  };

  const destScrollRef = useRef(null);
  const visibleDestinations = featuredDestinations.slice(0, 6);

  const scrollDestLeft = () => {
    if (destScrollRef.current) {
      destScrollRef.current.scrollBy({ left: -310, behavior: "smooth" });
    }
  };

  const scrollDestRight = () => {
    if (destScrollRef.current) {
      destScrollRef.current.scrollBy({ left: 310, behavior: "smooth" });
    }
  };

  const getDaysUntil = (startDate) => {
    if (!startDate) return null;
    const diffDays = Math.ceil((new Date(startDate) - new Date()) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return { label: "In Progress", color: "bg-emerald-500 text-white" };
    if (diffDays === 0) return { label: "Starts Today!", color: "bg-[#ff573d] text-white" };
    if (diffDays === 1) return { label: "Starts Tomorrow!", color: "bg-[#ff573d] text-white" };
    return { label: `Starts in ${diffDays} days`, color: "bg-black/65 text-white backdrop-blur-md" };
  };

  const handleToggleSave = async (dest) => {
    try {
      await API.post("/saved", {
        name: dest.name,
        destination: dest.name,
        category: "Destination",
        rating: dest.rating,
        image: dest.image,
      });
      // Refresh saved list
      const res = await API.get("/saved");
      setSavedPlaces(res.data.savedPlaces || []);
    } catch (e) {
      console.error("Save error:", e);
    }
  };

  const isSaved = (destName) => {
    return savedPlaces.some((s) => s.destination?.toLowerCase() === destName?.toLowerCase() || s.name?.toLowerCase() === destName?.toLowerCase());
  };

  return (
    <div className="space-y-10 pb-12">
      {/* ========================================================
          WELCOME HERO BANNER
      ========================================================= */}
      <div className="relative rounded-[32px] bg-gradient-to-r from-[#202020] via-[#2a2a2a] to-[#1f1f1f] text-white p-8 md:p-10 shadow-lg overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 z-10 max-w-[620px]">
          <span className="inline-flex items-center gap-2 text-[13px] font-medium text-[#ff8c42] bg-white/10 px-3 py-1 rounded-full backdrop-blur-sm">
            <Sparkles size={15} />
            <span>AI Itinerary Intelligence Ready</span>
          </span>
          <h1 className="text-[32px] md:text-[42px] font-bold tracking-[-1px] leading-tight">
            Good morning, {user?.name ? user.name.split(" ")[0] : "Traveler"} 👋
          </h1>
          <p className="text-white/70 text-[16px]">
            Ready for your next adventure? Customize a trip with AI, optimize daily routes, and keep budgets strictly on track.
          </p>
        </div>

        <div className="z-10 shrink-0">
          <button
            type="button"
            onClick={() => navigate("/trips/new")}
            className="h-[54px] px-8 rounded-full bg-[#ff573d] text-white font-medium text-[15px] flex items-center gap-2.5 hover:bg-[#f44d33] hover:shadow-[0_6px_20px_rgba(255,87,61,0.35)] transition"
          >
            <Plus size={20} />
            <span>Plan a New Trip</span>
          </button>
        </div>

        {/* Decorative circle glow */}
        <div className="absolute -right-16 -bottom-16 w-80 h-80 rounded-full bg-[#ff573d]/15 blur-3xl pointer-events-none" />
      </div>

      {/* ========================================================
          UNIFIED KPI METRICS BAR
      ========================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* KPI 1: TOTAL TRIPS */}
        <div className="bg-white dark:bg-[#14171f] p-5 md:p-6 rounded-[24px] border border-[#eae5db] dark:border-[#222731] shadow-xs hover:border-[#ff573d]/40 transition-all flex items-center gap-4 group">
          <div className="w-13 h-13 rounded-2xl bg-[#ff573d]/10 text-[#ff573d] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <Compass size={24} />
          </div>
          <div className="min-w-0">
            <p className="text-[12px] font-bold text-[#888] dark:text-[#94a3b8] uppercase tracking-wider">Total Itineraries</p>
            <h3 className="text-[26px] font-extrabold text-[#202020] dark:text-white leading-tight mt-0.5">
              {trips.length}
            </h3>
            <p className="text-[11px] text-[#999] dark:text-[#718096] truncate mt-0.5">
              {trips.length === 1 ? "1 journey created" : `${trips.length} journeys created`}
            </p>
          </div>
        </div>

        {/* KPI 2: UPCOMING JOURNEYS */}
        <div className="bg-white dark:bg-[#14171f] p-5 md:p-6 rounded-[24px] border border-[#eae5db] dark:border-[#222731] shadow-xs hover:border-blue-500/40 transition-all flex items-center gap-4 group">
          <div className="w-13 h-13 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <Calendar size={24} />
          </div>
          <div className="min-w-0">
            <p className="text-[12px] font-bold text-[#888] dark:text-[#94a3b8] uppercase tracking-wider">Upcoming Trips</p>
            <h3 className="text-[26px] font-extrabold text-[#202020] dark:text-white leading-tight mt-0.5">
              {upcomingTrips.length}
            </h3>
            <p className="text-[11px] text-[#999] dark:text-[#718096] truncate mt-0.5">
              {upcomingTrips.length === 1 ? "1 active departure" : `${upcomingTrips.length} active departures`}
            </p>
          </div>
        </div>

        {/* KPI 3: TOTAL EXPENSES */}
        <div className="bg-white dark:bg-[#14171f] p-5 md:p-6 rounded-[24px] border border-[#eae5db] dark:border-[#222731] shadow-xs hover:border-emerald-500/40 transition-all flex items-center gap-4 group">
          <div className="w-13 h-13 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <CreditCard size={24} />
          </div>
          <div className="min-w-0">
            <p className="text-[12px] font-bold text-[#888] dark:text-[#94a3b8] uppercase tracking-wider">Logged Spend</p>
            <h3 className="text-[26px] font-extrabold text-emerald-600 dark:text-emerald-400 leading-tight mt-0.5">
              ₹{totalSpent.toLocaleString()}
            </h3>
            <p className="text-[11px] text-[#999] dark:text-[#718096] truncate mt-0.5">
              Across {expenses.length} tracked items
            </p>
          </div>
        </div>

        {/* KPI 4: SAVED PLACES */}
        <div className="bg-white dark:bg-[#14171f] p-5 md:p-6 rounded-[24px] border border-[#eae5db] dark:border-[#222731] shadow-xs hover:border-purple-500/40 transition-all flex items-center gap-4 group">
          <div className="w-13 h-13 rounded-2xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <Bookmark size={24} />
          </div>
          <div className="min-w-0">
            <p className="text-[12px] font-bold text-[#888] dark:text-[#94a3b8] uppercase tracking-wider">Bucket List</p>
            <h3 className="text-[26px] font-extrabold text-[#202020] dark:text-white leading-tight mt-0.5">
              {savedPlaces.length}
            </h3>
            <p className="text-[11px] text-[#999] dark:text-[#718096] truncate mt-0.5">
              Saved attractions & spots
            </p>
          </div>
        </div>
      </div>

      {/* ========================================================
          NEXT ADVENTURE SPOTLIGHT SECTION
      ========================================================= */}
      {nextTrip ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-[#ff573d] uppercase tracking-wider bg-[#ff573d]/10 dark:bg-[#ff573d]/15 px-2.5 py-0.5 rounded-full border border-[#ff573d]/20">
                  Spotlight
                </span>
                <h2 className="text-[22px] font-extrabold text-[#202020] dark:text-white tracking-tight">
                  Your Next Adventure
                </h2>
              </div>
              <p className="text-[13px] text-[#777] dark:text-[#94a3b8] mt-0.5">
                Next upcoming departure on your travel schedule
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/trips")}
              className="text-[13px] font-semibold text-[#ff573d] hover:underline flex items-center gap-1.5 shrink-0"
            >
              <span>All Trips ({trips.length})</span>
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="relative rounded-[28px] overflow-hidden bg-white dark:bg-[#14171f] border border-[#eae5db] dark:border-[#222731] shadow-md hover:shadow-xl transition-all">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* LEFT: PHOTO HERO BANNER */}
              <div className="relative lg:col-span-7 min-h-[280px] lg:min-h-full h-full overflow-hidden">
                <img
                  src={nextTrip.destinationImage || "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80"}
                  alt={nextTrip.destination}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent pointer-events-none" />

                {/* COUNTDOWN & PACING BADGES */}
                <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2 z-10">
                  <span className="px-3 py-1 rounded-full bg-[#ff573d] text-white text-[11px] font-bold uppercase tracking-wider shadow-sm flex items-center gap-1.5">
                    <Plane size={12} />
                    <span>Next Departure</span>
                  </span>
                  {getDaysUntil(nextTrip.startDate) && (
                    <span className={`px-3 py-1 rounded-full text-[11px] font-bold ${getDaysUntil(nextTrip.startDate).color}`}>
                      {getDaysUntil(nextTrip.startDate).label}
                    </span>
                  )}
                  <span className="px-3 py-1 rounded-full bg-white/90 dark:bg-black/80 backdrop-blur-md text-[#202020] dark:text-white text-[11px] font-bold">
                    {nextTrip.travelStyle} Pace
                  </span>
                </div>

                {/* DESTINATION TITLE OVER PHOTO */}
                <div className="absolute bottom-5 left-5 right-5 text-white z-10 space-y-1">
                  <h3 className="text-[28px] md:text-[36px] font-black tracking-tight leading-tight drop-shadow-md">
                    {nextTrip.destination}
                  </h3>
                  <p className="text-[13px] text-white/90 font-medium flex items-center gap-2">
                    <Calendar size={14} className="text-[#ff573d]" />
                    <span>
                      {new Date(nextTrip.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })} -{" "}
                      {new Date(nextTrip.endDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </span>
                  </p>
                </div>
              </div>

              {/* RIGHT: TRIP METRICS & QUICK ACTIONS */}
              <div className="lg:col-span-5 p-6 md:p-8 flex flex-col justify-between space-y-6 bg-white dark:bg-[#14171f] border-t lg:border-t-0 lg:border-l border-[#eae5db] dark:border-[#222731]">
                {/* 4 QUICK STATS */}
                <div className="grid grid-cols-2 gap-3.5">
                  <div className="p-3.5 rounded-2xl bg-[#fafafa] dark:bg-[#181d26] border border-[#eee] dark:border-[#252e3d]">
                    <span className="text-[11px] font-bold text-[#888] dark:text-[#94a3b8] uppercase tracking-wider flex items-center gap-1.5">
                      <Clock size={13} className="text-blue-500" />
                      <span>Duration</span>
                    </span>
                    <p className="text-[18px] font-extrabold text-[#202020] dark:text-white mt-0.5">
                      {nextTrip.durationDays} Days
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#fafafa] dark:bg-[#181d26] border border-[#eee] dark:border-[#252e3d]">
                    <span className="text-[11px] font-bold text-[#888] dark:text-[#94a3b8] uppercase tracking-wider flex items-center gap-1.5">
                      <Users size={13} className="text-purple-500" />
                      <span>Travelers</span>
                    </span>
                    <p className="text-[18px] font-extrabold text-[#202020] dark:text-white mt-0.5">
                      {nextTrip.travelers} {nextTrip.travelers === 1 ? "Person" : "People"}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#fafafa] dark:bg-[#181d26] border border-[#eee] dark:border-[#252e3d]">
                    <span className="text-[11px] font-bold text-[#888] dark:text-[#94a3b8] uppercase tracking-wider flex items-center gap-1.5">
                      <DollarSign size={13} className="text-emerald-500" />
                      <span>Trip Budget</span>
                    </span>
                    <p className="text-[18px] font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
                      ₹{nextTrip.budget?.toLocaleString() || "Flexible"}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#fafafa] dark:bg-[#181d26] border border-[#eee] dark:border-[#252e3d]">
                    <span className="text-[11px] font-bold text-[#888] dark:text-[#94a3b8] uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles size={13} className="text-amber-500" />
                      <span>Routing</span>
                    </span>
                    <p className="text-[18px] font-extrabold text-[#202020] dark:text-white mt-0.5">
                      AI Optimized
                    </p>
                  </div>
                </div>

                {/* 1-CLICK ACTION SHORTCUTS */}
                <div className="space-y-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => navigate(`/trips/${nextTrip._id}`)}
                    className="w-full h-[48px] rounded-2xl bg-[#ff573d] text-white font-bold text-[14px] flex items-center justify-center gap-2 hover:bg-[#f44d33] shadow-[0_4px_14px_rgba(255,87,61,0.28)] transition"
                  >
                    <span>Explore Full Itinerary</span>
                    <ArrowRight size={16} />
                  </button>

                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(`/trips/${nextTrip._id}/map`)}
                      className="h-[40px] rounded-xl bg-[#fafafa] dark:bg-[#181d26] border border-[#eaeaea] dark:border-[#252e3d] text-[#333] dark:text-[#cbd5e1] text-[12px] font-semibold flex items-center justify-center gap-1.5 hover:border-[#ff573d] hover:text-[#ff573d] transition"
                    >
                      <Map size={13} />
                      <span>Live Map</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate(`/trips/${nextTrip._id}/weather`)}
                      className="h-[40px] rounded-xl bg-[#fafafa] dark:bg-[#181d26] border border-[#eaeaea] dark:border-[#252e3d] text-[#333] dark:text-[#cbd5e1] text-[12px] font-semibold flex items-center justify-center gap-1.5 hover:border-[#ff573d] hover:text-[#ff573d] transition"
                    >
                      <CloudSun size={13} />
                      <span>Weather</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate(`/trips/${nextTrip._id}/budget`)}
                      className="h-[40px] rounded-xl bg-[#fafafa] dark:bg-[#181d26] border border-[#eaeaea] dark:border-[#252e3d] text-[#333] dark:text-[#cbd5e1] text-[12px] font-semibold flex items-center justify-center gap-1.5 hover:border-[#ff573d] hover:text-[#ff573d] transition"
                    >
                      <DollarSign size={13} />
                      <span>Budget</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* EMPTY STATE WHEN NO UPCOMING TRIPS */
        <div className="bg-white dark:bg-[#14171f] rounded-[28px] border border-[#eae5db] dark:border-[#222731] p-10 text-center space-y-4 transition-colors">
          <div className="w-16 h-16 rounded-full bg-[#f4f4f4] dark:bg-[#1e232c] text-[#777] dark:text-[#94a3b8] mx-auto flex items-center justify-center">
            <Compass size={28} />
          </div>
          <div>
            <h3 className="text-[20px] font-bold text-[#202020] dark:text-white">No upcoming trips planned yet</h3>
            <p className="text-[14px] text-[#777] dark:text-[#94a3b8] max-w-[420px] mx-auto mt-1">
              Ready for a new adventure? Let our AI generate a personalized multi-day itinerary in 60 seconds!
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate("/trips/new")}
            className="h-[48px] px-8 rounded-full bg-[#ff573d] text-white text-[14px] font-bold hover:bg-[#f44d33] shadow-[0_4px_14px_rgba(255,87,61,0.28)] transition"
          >
            Plan Your First Journey
          </button>
        </div>
      )}

      {/* ========================================================
          MORE UPCOMING TRIPS (SCROLLABLE ROW, MAX 6 + VIEW ALL)
      ========================================================= */}
      {otherTrips.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-[20px] font-bold text-[#202020] dark:text-white tracking-tight">
                  More Planned Trips
                </h2>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#f4f4f4] dark:bg-[#1e232c] text-[#666] dark:text-[#94a3b8] border border-[#e5e5db] dark:border-[#282f3a]">
                  {otherTrips.length} upcoming
                </span>
              </div>
              <p className="text-[13px] text-[#777] dark:text-[#94a3b8] mt-0.5">
                Scroll through your upcoming journeys or explore your full calendar
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* CAROUSEL CONTROLS */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={scrollLeft}
                  title="Scroll left"
                  className="w-8 h-8 rounded-full border border-[#eae5db] dark:border-[#262c38] bg-white dark:bg-[#14171f] text-[#666] dark:text-[#cbd5e1] hover:text-[#ff573d] hover:border-[#ff573d] flex items-center justify-center transition cursor-pointer shadow-2xs"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  onClick={scrollRight}
                  title="Scroll right"
                  className="w-8 h-8 rounded-full border border-[#eae5db] dark:border-[#262c38] bg-white dark:bg-[#14171f] text-[#666] dark:text-[#cbd5e1] hover:text-[#ff573d] hover:border-[#ff573d] flex items-center justify-center transition cursor-pointer shadow-2xs"
                >
                  <ChevronRight size={16} />
                </button>
              </div>

              <button
                type="button"
                onClick={() => navigate("/trips")}
                className="text-[13px] font-semibold text-[#ff573d] hover:underline flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <span>View All ({trips.length})</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>

          {/* HORIZONTALLY SCROLLABLE TRACK */}
          <div
            ref={scrollContainerRef}
            className="flex items-stretch gap-5 overflow-x-auto pb-4 pt-1 px-1 scroll-smooth snap-x snap-mandatory [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {visibleTrips.map((trip) => (
              <div
                key={trip._id}
                onClick={() => navigate(`/trips/${trip._id}`)}
                className="w-[280px] sm:w-[320px] shrink-0 snap-start cursor-pointer bg-white dark:bg-[#14171f] rounded-[24px] border border-[#eae5db] dark:border-[#222731] overflow-hidden hover:shadow-lg transition group flex flex-col"
              >
                <div className="relative h-[160px] overflow-hidden">
                  <img
                    src={trip.destinationImage || "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80"}
                    alt={trip.destination}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <span className="absolute top-3 right-3 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/90 dark:bg-black/80 backdrop-blur-md text-[#202020] dark:text-white shadow-xs">
                    {trip.travelStyle}
                  </span>
                  <div className="absolute bottom-3 left-3 text-white">
                    <h3 className="text-[18px] font-bold drop-shadow-md">
                      {trip.destination}
                    </h3>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-1.5 text-[12px] text-[#666] dark:text-[#94a3b8]">
                    <div className="flex items-center gap-2">
                      <Calendar size={14} className="text-[#ff573d]" />
                      <span>
                        {new Date(trip.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })} -{" "}
                        {new Date(trip.endDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[#777] dark:text-[#94a3b8] pt-1">
                      <span className="flex items-center gap-1">
                        <Clock size={13} />
                        {trip.durationDays} Days
                      </span>
                      <span className="flex items-center gap-1">
                        <Users size={13} />
                        {trip.travelers} {trip.travelers === 1 ? "Traveler" : "Travelers"}
                      </span>
                      <span className="font-bold text-[#202020] dark:text-white">
                        ₹{trip.budget?.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="w-full h-[38px] rounded-xl bg-[#fafafa] dark:bg-[#1e232c] border border-[#e5e5e5] dark:border-[#282f3a] text-[#333] dark:text-white text-[13px] font-semibold group-hover:bg-[#ff573d] group-hover:border-[#ff573d] group-hover:text-white transition cursor-pointer"
                  >
                    View Itinerary
                  </button>
                </div>
              </div>
            ))}

            {/* END "VIEW ALL" CARD */}
            <div
              onClick={() => navigate("/trips")}
              className="w-[240px] shrink-0 snap-start cursor-pointer rounded-[24px] border-2 border-dashed border-[#e2ddd3] dark:border-[#262c39] bg-[#faf8f5]/60 dark:bg-[#13161f]/60 hover:bg-[#ff573d]/5 hover:border-[#ff573d] transition p-6 flex flex-col items-center justify-center text-center space-y-3 group"
            >
              <div className="w-13 h-13 rounded-2xl bg-[#ff573d]/10 text-[#ff573d] flex items-center justify-center group-hover:scale-110 group-hover:bg-[#ff573d] group-hover:text-white transition-all shadow-2xs">
                <ArrowRight size={22} />
              </div>
              <div>
                <h4 className="text-[16px] font-bold text-[#202020] dark:text-white group-hover:text-[#ff573d] transition-colors">
                  View All Trips
                </h4>
                <p className="text-[12px] text-[#777] dark:text-[#94a3b8] mt-1 leading-relaxed">
                  Explore all {trips.length} itineraries in your journey library
                </p>
              </div>
              <span className="text-[12px] font-bold text-[#ff573d] flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                <span>Browse All</span>
                <ArrowRight size={13} />
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          EXPLORE POPULAR DESTINATIONS (SCROLLABLE ROW, MAX 6 + VIEW ALL)
      ========================================================= */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[20px] font-bold text-[#202020] dark:text-white tracking-tight">
                Explore Popular Destinations
              </h2>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#f4f4f4] dark:bg-[#1e232c] text-[#666] dark:text-[#94a3b8] border border-[#e5e5db] dark:border-[#282f3a]">
                Top Picks
              </span>
            </div>
            <p className="text-[13px] text-[#777] dark:text-[#94a3b8] mt-0.5">
              Scroll through curated worldwide hotspots or launch a custom itinerary
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* CAROUSEL CONTROLS */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={scrollDestLeft}
                title="Scroll left"
                className="w-8 h-8 rounded-full border border-[#eae5db] dark:border-[#262c38] bg-white dark:bg-[#14171f] text-[#666] dark:text-[#cbd5e1] hover:text-[#ff573d] hover:border-[#ff573d] flex items-center justify-center transition cursor-pointer shadow-2xs"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={scrollDestRight}
                title="Scroll right"
                className="w-8 h-8 rounded-full border border-[#eae5db] dark:border-[#262c38] bg-white dark:bg-[#14171f] text-[#666] dark:text-[#cbd5e1] hover:text-[#ff573d] hover:border-[#ff573d] flex items-center justify-center transition cursor-pointer shadow-2xs"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => navigate("/trips/new")}
              className="text-[13px] font-semibold text-[#ff573d] hover:underline flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <span>Custom Trip</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>

        {/* HORIZONTALLY SCROLLABLE TRACK */}
        <div
          ref={destScrollRef}
          className="flex items-stretch gap-5 overflow-x-auto pb-4 pt-1 px-1 scroll-smooth snap-x snap-mandatory [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {visibleDestinations.map((dest, i) => {
            const saved = isSaved(dest.name);
            return (
              <div
                key={i}
                className="w-[270px] sm:w-[290px] shrink-0 snap-start bg-white dark:bg-[#14171d] rounded-[26px] border border-[#eae5db] dark:border-[#222731] overflow-hidden hover:shadow-[0_8px_25px_rgba(0,0,0,0.1)] transition flex flex-col group"
              >
                <div className="relative h-[170px] overflow-hidden">
                  <img
                    src={dest.image}
                    alt={dest.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                  {/* SAVE BUTTON */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleSave(dest);
                    }}
                    className={`absolute top-3 right-3 w-9 h-9 rounded-full backdrop-blur-md flex items-center justify-center transition cursor-pointer ${
                      saved ? "bg-[#ff573d] text-white" : "bg-white/80 dark:bg-black/60 text-[#333] dark:text-white hover:bg-white"
                    }`}
                  >
                    <Bookmark size={17} fill={saved ? "currentColor" : "none"} />
                  </button>

                  <div className="absolute bottom-3 left-3 text-white">
                    <span className="text-[11px] font-semibold uppercase tracking-wider bg-black/40 px-2 py-0.5 rounded-md">
                      {dest.country}
                    </span>
                    <h3 className="text-[19px] font-bold mt-0.5">{dest.name}</h3>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="flex items-center gap-1 font-semibold text-[#202020] dark:text-white">
                      <Star size={15} className="text-amber-400 fill-amber-400" />
                      {dest.rating}
                    </span>
                    <span className="text-[#666] dark:text-[#94a3b8]">
                      From <strong className="text-[#202020] dark:text-white">₹{dest.startingBudget?.toLocaleString()}</strong>
                    </span>
                  </div>

                  <p className="text-[12px] text-[#777] dark:text-[#94a3b8] line-clamp-2 leading-relaxed">
                    {dest.tagline}
                  </p>

                  <button
                    type="button"
                    onClick={() => navigate(`/trips/new?destination=${encodeURIComponent(dest.name)}`)}
                    className="w-full h-[40px] rounded-full bg-[#ff573d]/10 text-[#ff573d] text-[13px] font-medium hover:bg-[#ff573d] hover:text-white transition cursor-pointer"
                  >
                    Plan Trip Here
                  </button>
                </div>
              </div>
            );
          })}

          {/* END "CUSTOM DESTINATION" CARD */}
          <div
            onClick={() => navigate("/trips/new")}
            className="w-[240px] shrink-0 snap-start cursor-pointer rounded-[26px] border-2 border-dashed border-[#e2ddd3] dark:border-[#262c39] bg-[#faf8f5]/60 dark:bg-[#13161f]/60 hover:bg-[#ff573d]/5 hover:border-[#ff573d] transition p-6 flex flex-col items-center justify-center text-center space-y-3 group"
          >
            <div className="w-13 h-13 rounded-2xl bg-[#ff573d]/10 text-[#ff573d] flex items-center justify-center group-hover:scale-110 group-hover:bg-[#ff573d] group-hover:text-white transition-all shadow-2xs">
              <Compass size={24} />
            </div>
            <div>
              <h4 className="text-[16px] font-bold text-[#202020] dark:text-white group-hover:text-[#ff573d] transition-colors">
                Any Destination
              </h4>
              <p className="text-[12px] text-[#777] dark:text-[#94a3b8] mt-1 leading-relaxed">
                Choose any city worldwide and let AI craft an itinerary
              </p>
            </div>
            <span className="text-[12px] font-bold text-[#ff573d] flex items-center gap-1 group-hover:translate-x-1 transition-transform">
              <span>Plan Anywhere</span>
              <ArrowRight size={13} />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
