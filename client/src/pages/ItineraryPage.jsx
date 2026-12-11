import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import {
  Calendar,
  Clock,
  MapPin,
  Map,
  DollarSign,
  CloudSun,
  Users,
  Share2,
  Printer,
  ThumbsUp,
  ThumbsDown,
  ChevronUp,
  ChevronDown,
  Trash2,
  Plus,
  AlertTriangle,
  CheckCircle,
  Footprints,
  Bus,
  Car,
  X,
  ExternalLink,
  Navigation,
  Split,
  LayoutGrid,
  List,
  Sparkles,
  Wallet,
  ShieldAlert,
  Luggage,
  Building2,
} from "lucide-react";
import API from "../services/api";
import EmergencyModal from "../components/EmergencyModal";
import PackingListModal from "../components/PackingListModal";
import RunningLateModal from "../components/RunningLateModal";

// Fix standard leaflet marker icon in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

// Custom numbered circular marker for the map
const createNumberedIcon = (number, color = "#ff573d") => {
  return L.divIcon({
    className: "custom-map-pin",
    html: `<div style="background-color: ${color}; width: 30px; height: 30px; border-radius: 50%; color: white; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 13px; border: 2.5px solid white; box-shadow: 0 3px 10px rgba(0,0,0,0.35);">${number}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -15],
  });
};

// Map Recenter Helper Component
function RecenterAutomatically({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.setView(center, 13, { animate: true });
    }
  }, [center, map]);
  return null;
}

function ItineraryPage() {
  const { tripId } = useParams();
  const navigate = useNavigate();

  const [trip, setTrip] = useState(null);
  const [itinerary, setItinerary] = useState(null);
  const [selectedDayNum, setSelectedDayNum] = useState(1);
  const [loading, setLoading] = useState(true);
  const [feedbackToast, setFeedbackToast] = useState("");
  const [conflictModal, setConflictModal] = useState(null);
  const [addItemModalOpen, setAddItemModalOpen] = useState(false);
  const [newItemData, setNewItemData] = useState({
    name: "",
    category: "Attraction",
    startTime: "15:00",
    endTime: "16:30",
    cost: 500,
    duration: 90,
  });

  const [viewMode, setViewMode] = useState("timeline"); // "timeline" | "split"
  const [cardDisplayMode, setCardDisplayMode] = useState("detailed"); // "detailed" | "compact"
  const [activeCategoryFilter, setActiveCategoryFilter] = useState("all");
  const [selectedPoiCoords, setSelectedPoiCoords] = useState(null);
  const [regenerating, setRegenerating] = useState(false);

  // Modals for Emergency SOS, Packing Checklist, and Running Late Rebalance
  const [emergencyModalOpen, setEmergencyModalOpen] = useState(false);
  const [packingListModalOpen, setPackingListModalOpen] = useState(false);
  const [runningLateModalOpen, setRunningLateModalOpen] = useState(false);

  const fetchTripData = async () => {
    try {
      setLoading(true);
      const [tripRes, itinRes] = await Promise.all([
        API.get(`/trips/${tripId}`),
        API.get(`/itinerary/${tripId}`),
      ]);
      setTrip(tripRes.data.trip);
      setItinerary(itinRes.data.itinerary);
    } catch (err) {
      console.error("Fetch itinerary error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTripData();
  }, [tripId]);

  const activeDay =
    itinerary?.days?.find((d) => d.dayNumber === selectedDayNum) || itinerary?.days?.[0];

  // Calculate actual calendar date for a day tab
  const getDayDate = (dayNumber) => {
    if (!trip?.startDate) return "";
    const d = new Date(trip.startDate);
    d.setDate(d.getDate() + (dayNumber - 1));
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", weekday: "short" });
  };

  // Trip Countdown & Status badge
  const getTripCountdown = () => {
    if (!trip?.startDate || !trip?.endDate) return null;
    const now = new Date();
    const start = new Date(trip.startDate);
    const end = new Date(trip.endDate);
    now.setHours(0, 0, 0, 0);
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);

    const diffMs = start.getTime() - now.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays > 0) {
      return {
        label: `⏰ ${diffDays} day${diffDays === 1 ? "" : "s"} until departure`,
        color: "bg-blue-500/90 text-white",
      };
    } else if (now >= start && now <= end) {
      const dayIndex = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      return {
        label: `🟢 Trip in Progress • Day ${dayIndex} of ${trip.durationDays}`,
        color: "bg-emerald-500/90 text-white",
      };
    } else {
      return {
        label: "✨ Completed Adventure",
        color: "bg-white/20 text-white backdrop-blur-md",
      };
    }
  };

  const tripCountdown = getTripCountdown();

  // Day Schedule Metrics Calculations
  const dayItems = activeDay?.items || [];
  const dayTotalCost = dayItems.reduce((sum, it) => sum + (it.cost || 0), 0);
  const dayTotalDurationMins = dayItems.reduce((sum, it) => sum + (it.duration || 60), 0);
  const dayTotalTransitMins = dayItems.reduce(
    (sum, it) => sum + (it.travelTimeFromPrevious || 0),
    0
  );
  const dayTotalHours = ((dayTotalDurationMins + dayTotalTransitMins) / 60).toFixed(1);

  // Category counts and filtered list
  const categoryCounts = {
    all: dayItems.length,
    attractions: dayItems.filter((it) => {
      const c = (it.category || "").toLowerCase();
      return (
        c.includes("attraction") ||
        c.includes("historical") ||
        c.includes("view") ||
        c.includes("sight")
      );
    }).length,
    dining: dayItems.filter((it) => {
      const c = (it.category || "").toLowerCase();
      return c.includes("restaurant") || c.includes("cafe") || c.includes("food");
    }).length,
    museums: dayItems.filter((it) => {
      const c = (it.category || "").toLowerCase();
      return c.includes("museum") || c.includes("art") || c.includes("culture");
    }).length,
    outdoor: dayItems.filter((it) => {
      const c = (it.category || "").toLowerCase();
      return c.includes("park") || c.includes("beach") || c.includes("nature");
    }).length,
  };

  const filteredItems = dayItems.filter((item) => {
    if (activeCategoryFilter === "all") return true;
    const c = (item.category || "").toLowerCase();
    if (activeCategoryFilter === "attractions") {
      return (
        c.includes("attraction") ||
        c.includes("historical") ||
        c.includes("view") ||
        c.includes("sight")
      );
    }
    if (activeCategoryFilter === "dining") {
      return c.includes("restaurant") || c.includes("cafe") || c.includes("food");
    }
    if (activeCategoryFilter === "museums") {
      return c.includes("museum") || c.includes("art") || c.includes("culture");
    }
    if (activeCategoryFilter === "outdoor") {
      return c.includes("park") || c.includes("beach") || c.includes("nature");
    }
    return true;
  });

  // Feedback action (Thumbs Up / Down)
  const handleFeedback = async (item, vote) => {
    try {
      await API.post("/itinerary/feedback", {
        tripId,
        itemId: item._id,
        poiName: item.name,
        category: item.category,
        vote,
      });

      const updatedDays = itinerary.days.map((day) => {
        if (day.dayNumber === selectedDayNum) {
          return {
            ...day,
            items: day.items.map((it) =>
              it._id === item._id ? { ...it, userFeedback: vote } : it
            ),
          };
        }
        return day;
      });

      setItinerary({ ...itinerary, days: updatedDays });
      setFeedbackToast(
        vote === "like"
          ? `Saved! We'll recommend more places like "${item.name}".`
          : `Recorded dislike for "${item.name}". We'll show fewer ${item.category} recommendations.`
      );
      setTimeout(() => setFeedbackToast(""), 3500);
    } catch (err) {
      console.error("Feedback error:", err);
    }
  };

  // Reorder Item (Move up or Move down)
  const handleMoveItem = async (index, direction) => {
    if (!activeDay || !activeDay.items) return;
    const items = [...activeDay.items];
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= items.length) return;

    // Swap
    const temp = items[index];
    items[index] = items[targetIndex];
    items[targetIndex] = temp;

    for (let i = 0; i < items.length; i++) {
      if (i > 0) {
        items[i].travelTimeFromPrevious = items[i].travelTimeFromPrevious || 15;
      }
    }

    try {
      const res = await API.post("/itinerary/reorder", {
        tripId,
        dayNumber: selectedDayNum,
        items,
        force: false,
      });

      if (res.data.success) {
        setItinerary(res.data.itinerary);
        setFeedbackToast("Itinerary reordered and validated successfully!");
        setTimeout(() => setFeedbackToast(""), 3000);
      }
    } catch (err) {
      if (err.response?.data?.conflicts) {
        setConflictModal({
          conflicts: err.response.data.conflicts,
          pendingItems: items,
        });
      } else {
        alert("Failed to reorder item.");
      }
    }
  };

  const handleConfirmConflictOverride = async () => {
    if (!conflictModal) return;
    try {
      const res = await API.post("/itinerary/reorder", {
        tripId,
        dayNumber: selectedDayNum,
        items: conflictModal.pendingItems,
        force: true,
      });
      setItinerary(res.data.itinerary);
      setConflictModal(null);
      setFeedbackToast("Schedule updated with override.");
      setTimeout(() => setFeedbackToast(""), 3000);
    } catch (err) {
      console.error(err);
      alert("Override failed.");
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (!window.confirm("Remove this activity from your itinerary?")) return;
    try {
      const res = await API.delete(`/itinerary/${tripId}/items/${itemId}`);
      setItinerary(res.data.itinerary);
      setFeedbackToast("Item removed from schedule.");
      setTimeout(() => setFeedbackToast(""), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post("/itinerary/add", {
        tripId,
        dayNumber: selectedDayNum,
        item: {
          ...newItemData,
          isIndoor: false,
          interestScore: 85,
          whyRecommended: "Custom stop added to your itinerary.",
          travelTimeFromPrevious: 15,
          travelMode: "walking",
        },
      });
      setItinerary(res.data.itinerary);
      setAddItemModalOpen(false);
      setFeedbackToast("Custom item added!");
      setTimeout(() => setFeedbackToast(""), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  // Export to Google Calendar / Apple Calendar (.ics RFC-5545)
  const handleExportICS = () => {
    if (!trip || !itinerary || !itinerary.days) return;

    const pad = (n) => String(n).padStart(2, "0");
    const formatICSDate = (dateObj, timeStr = "10:00") => {
      const [hours, minutes] = timeStr.split(":").map(Number);
      const d = new Date(dateObj);
      d.setHours(hours || 10, minutes || 0, 0, 0);
      return (
        d.getUTCFullYear() +
        pad(d.getUTCMonth() + 1) +
        pad(d.getUTCDate()) +
        "T" +
        pad(d.getUTCHours()) +
        pad(d.getUTCMinutes()) +
        "00Z"
      );
    };

    let icsLines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//TravelGenie AI Itinerary//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      `X-WR-CALNAME:${trip.destination} TravelGenie Itinerary`,
    ];

    const baseStart = new Date(trip.startDate);

    itinerary.days.forEach((day) => {
      const eventDate = new Date(baseStart);
      eventDate.setDate(baseStart.getDate() + (day.dayNumber - 1));

      (day.items || []).forEach((item, itemIdx) => {
        const startStr = formatICSDate(eventDate, item.startTime || "09:00");
        const endStr = formatICSDate(eventDate, item.endTime || "10:30");
        const uid = `travelgenie-${trip._id}-d${day.dayNumber}-i${itemIdx}-${Date.now()}@travelgenie.ai`;

        icsLines.push(
          "BEGIN:VEVENT",
          `UID:${uid}`,
          `DTSTAMP:${formatICSDate(new Date())}`,
          `DTSTART:${startStr}`,
          `DTEND:${endStr}`,
          `SUMMARY:${item.name} (${trip.destination})`,
          `DESCRIPTION:${(item.description || item.whyRecommended || "Activity").replace(/\n/g, " ")} \\n Estimated Cost: ₹${item.cost || 0}`,
          `LOCATION:${item.name}, ${trip.destination}`,
          "STATUS:CONFIRMED",
          "END:VEVENT"
        );
      });
    });

    icsLines.push("END:VCALENDAR");

    const blob = new Blob([icsLines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
    const link = document.createElement("a");
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute(
      "download",
      `${trip.destination.toLowerCase().replace(/\s+/g, "_")}_itinerary.ics`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setFeedbackToast("📅 Calendar (.ics) downloaded! Ready to import into Google or Apple Calendar.");
    setTimeout(() => setFeedbackToast(""), 3500);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShare = () => {
    const url = `${window.location.origin}/share/${trip?.shareId}`;
    navigator.clipboard.writeText(url);
    setFeedbackToast("Public share link copied to clipboard!");
    setTimeout(() => setFeedbackToast(""), 3000);
  };

  const handleRegenerateItinerary = async () => {
    try {
      setRegenerating(true);
      setFeedbackToast("Re-optimizing itinerary with authentic AI-verified places...");
      const res = await API.post("/itinerary/generate", { tripId, force: true });
      if (res.data.itinerary) {
        setItinerary(res.data.itinerary);
        setFeedbackToast("Itinerary updated with real, authentic landmarks and dining!");
      }
    } catch (err) {
      console.error("Regenerate error:", err);
      setFeedbackToast("Failed to regenerate itinerary. Please try again.");
    } finally {
      setRegenerating(false);
      setTimeout(() => setFeedbackToast(""), 4000);
    }
  };

  if (loading) {
    return <div className="p-16 text-center text-[#777]">Loading itinerary...</div>;
  }

  if (!trip) {
    return <div className="p-16 text-center text-[#777]">Trip not found.</div>;
  }

  // Map coordinates & center calculation
  const validCoordinates = (activeDay?.items || [])
    .filter((it) => it.coordinates && it.coordinates.lat && it.coordinates.lng)
    .map((it) => [it.coordinates.lat, it.coordinates.lng]);

  const mapCenter =
    selectedPoiCoords ||
    (validCoordinates.length > 0 ? validCoordinates[0] : [26.8467, 80.9462]);

  return (
    <div className="space-y-8 pb-16 print-container">
      {/* ========================================================
          TRIP MASTER HEADER WITH COUNTDOWN BADGE
      ========================================================= */}
      <div className="relative rounded-[32px] overflow-hidden bg-white dark:bg-[#14171f] border border-[#eaeaea] dark:border-[#222731] shadow-sm">
        <div className="relative h-[230px] md:h-[270px] overflow-hidden">
          <img
            src={trip.destinationImage}
            alt={trip.destination}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

          <div className="absolute bottom-6 left-6 md:left-8 text-white z-10 space-y-1.5">
            {/* BADGES ROW */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[12px] font-bold uppercase tracking-wider bg-[#ff573d] px-3 py-1 rounded-full shadow-sm">
                {trip.travelStyle} Pace
              </span>
              {tripCountdown && (
                <span
                  className={`text-[12px] font-semibold px-3 py-1 rounded-full backdrop-blur-sm shadow-sm ${tripCountdown.color}`}
                >
                  {tripCountdown.label}
                </span>
              )}
            </div>

            <h1 className="text-[32px] md:text-[44px] font-bold tracking-[-1px]">
              {trip.destination} Itinerary
            </h1>
            <p className="text-white/90 text-[14px] flex flex-wrap items-center gap-4">
              <span className="flex items-center gap-1.5">
                <Calendar size={15} />
                {new Date(trip.startDate).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}{" "}
                -{" "}
                {new Date(trip.endDate).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Clock size={15} />
                {trip.durationDays} Days
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Users size={15} />
                {trip.travelers} Travelers
              </span>
            </p>
          </div>
        </div>

        {/* QUICK NAVIGATION TOOLBAR */}
        <div className="p-4 md:p-6 bg-white dark:bg-[#14171f] flex flex-wrap items-center justify-between gap-3 no-print border-t border-[#f0f0f0] dark:border-[#222731]">
          {/* Left Feature Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode(viewMode === "split" ? "timeline" : "split")}
              className={`h-[42px] px-4 rounded-full border text-[13px] font-medium flex items-center gap-2 transition ${
                viewMode === "split"
                  ? "bg-[#ff573d] text-white border-[#ff573d] shadow-[0_4px_14px_rgba(255,87,61,0.28)]"
                  : "border-[#eaeaea] dark:border-[#2d3748] text-[#202020] dark:text-[#cbd5e1] hover:bg-[#fafafa] dark:hover:bg-[#1a1f2c]"
              }`}
            >
              <Split size={16} />
              <span>{viewMode === "split" ? "Timeline Only" : "Split Map View"}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate(`/trips/${tripId}/hotels`)}
              className="h-[42px] px-4 rounded-full border border-[#eaeaea] dark:border-[#2d3748] text-[#202020] dark:text-[#cbd5e1] text-[13px] font-medium flex items-center gap-2 hover:bg-[#fafafa] dark:hover:bg-[#1a1f2c] transition"
            >
              <Building2 size={16} className="text-[#ff573d]" />
              <span>Hotels & Stays</span>
            </button>

            <button
              type="button"
              onClick={() => navigate(`/trips/${tripId}/budget`)}
              className="h-[42px] px-4 rounded-full border border-[#eaeaea] dark:border-[#2d3748] text-[#202020] dark:text-[#cbd5e1] text-[13px] font-medium flex items-center gap-2 hover:bg-[#fafafa] dark:hover:bg-[#1a1f2c] transition"
            >
              <DollarSign size={16} className="text-[#ff573d]" />
              <span>On-Trip Budget</span>
            </button>

            <button
              type="button"
              onClick={() => navigate(`/trips/${tripId}/weather`)}
              className="h-[42px] px-4 rounded-full border border-[#eaeaea] dark:border-[#2d3748] text-[#202020] dark:text-[#cbd5e1] text-[13px] font-medium flex items-center gap-2 hover:bg-[#fafafa] dark:hover:bg-[#1a1f2c] transition"
            >
              <CloudSun size={16} className="text-[#ff573d]" />
              <span>Weather</span>
            </button>

            <button
              type="button"
              onClick={() => setPackingListModalOpen(true)}
              className="h-[42px] px-4 rounded-full border border-[#eaeaea] dark:border-[#2d3748] text-[#202020] dark:text-[#cbd5e1] text-[13px] font-medium flex items-center gap-2 hover:bg-[#fafafa] dark:hover:bg-[#1a1f2c] transition"
            >
              <Luggage size={16} className="text-amber-500" />
              <span>Packing List</span>
            </button>

            <button
              type="button"
              onClick={() => setEmergencyModalOpen(true)}
              className="h-[42px] px-4 rounded-full border border-red-200 dark:border-red-900/60 bg-red-50/60 dark:bg-red-950/30 text-red-600 dark:text-red-400 text-[13px] font-bold flex items-center gap-2 hover:bg-red-100 dark:hover:bg-red-900/50 transition shadow-2xs"
            >
              <ShieldAlert size={16} className="text-red-600 animate-pulse" />
              <span>Emergency SOS</span>
            </button>
          </div>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={regenerating}
              onClick={handleRegenerateItinerary}
              title="Regenerate all days with authentic AI-verified landmarks and dining"
              className="h-[42px] px-4 rounded-full bg-[#ff573d] hover:bg-[#ff4526] text-white text-[13px] font-semibold flex items-center gap-1.5 shadow-sm hover:shadow-md transition disabled:opacity-60"
            >
              <Sparkles size={15} className={regenerating ? "animate-spin" : ""} />
              <span>{regenerating ? "Optimizing..." : "Regenerate with AI"}</span>
            </button>

            <button
              type="button"
              onClick={handleExportICS}
              title="Add all trip events to Google Calendar or Apple Calendar"
              className="h-[42px] px-4 rounded-full border border-[#eaeaea] dark:border-[#2d3748] text-[#444] dark:text-[#cbd5e1] text-[13px] font-medium flex items-center gap-1.5 hover:text-[#ff573d] hover:border-[#ff573d] transition"
            >
              <Calendar size={16} />
              <span className="hidden sm:inline">Add to Calendar</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="h-[42px] px-4 rounded-full border border-[#eaeaea] dark:border-[#2d3748] text-[#555] dark:text-[#cbd5e1] text-[13px] font-medium flex items-center gap-1.5 hover:text-[#202020] dark:hover:text-white transition"
            >
              <Share2 size={16} />
              <span>Share</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="h-[42px] px-4 rounded-full bg-[#202020] dark:bg-[#2e3748] text-white text-[13px] font-medium flex items-center gap-1.5 hover:bg-[#333] transition"
            >
              <Printer size={16} />
              <span>Print Guide</span>
            </button>
          </div>
        </div>
      </div>

      {/* NOTIFICATION TOAST */}
      {feedbackToast && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-[14px] font-medium rounded-2xl flex items-center gap-2 shadow-xs animate-in fade-in duration-200">
          <CheckCircle size={18} className="shrink-0" />
          <span>{feedbackToast}</span>
        </div>
      )}

      {/* ========================================================
          DAY TABS SELECTOR WITH CALENDAR DATES
      ========================================================= */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 no-print">
        {(itinerary?.days || []).map((day) => {
          const dayDate = getDayDate(day.dayNumber);
          const isSelected = selectedDayNum === day.dayNumber;
          return (
            <button
              key={day.dayNumber}
              type="button"
              onClick={() => {
                setSelectedDayNum(day.dayNumber);
                setSelectedPoiCoords(null);
                setActiveCategoryFilter("all");
              }}
              className={`px-5 py-2.5 rounded-2xl text-[14px] font-bold transition shrink-0 flex flex-col items-start gap-0.5 cursor-pointer ${
                isSelected
                  ? "bg-[#ff573d] text-white shadow-[0_4px_14px_rgba(255,87,61,0.28)]"
                  : "bg-white dark:bg-[#14171f] text-[#666] dark:text-[#cbd5e1] border border-[#eaeaea] dark:border-[#262c38] hover:bg-[#fafafa] dark:hover:bg-[#1a1f29]"
              }`}
            >
              <div className="flex items-center gap-2">
                <span>Day {day.dayNumber}</span>
                {day.weatherForecast?.alert && (
                  <span
                    className="w-2 h-2 rounded-full bg-amber-400"
                    title="Weather advisory on this day"
                  />
                )}
              </div>
              {dayDate && (
                <span
                  className={`text-[11px] font-normal ${
                    isSelected ? "text-white/85" : "text-[#888] dark:text-[#94a3b8]"
                  }`}
                >
                  {dayDate}
                </span>
              )}
            </button>
          );
        })}

        <div className="ml-auto flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setRunningLateModalOpen(true)}
            className="h-[48px] px-4 rounded-2xl border border-orange-200 dark:border-orange-900/60 bg-orange-50/70 dark:bg-orange-950/30 text-orange-700 dark:text-orange-400 text-[13px] font-bold flex items-center gap-2 hover:bg-orange-100 dark:hover:bg-orange-900/50 transition shrink-0 shadow-2xs cursor-pointer"
          >
            <Clock size={16} className="text-[#ff573d]" />
            <span>Running Late?</span>
          </button>

          <button
            type="button"
            onClick={() => setAddItemModalOpen(true)}
            className="h-[48px] px-5 rounded-2xl border border-[#d5d5d5] dark:border-[#2d3748] text-[#333] dark:text-[#cbd5e1] text-[13px] font-medium flex items-center gap-1.5 hover:border-[#ff573d] hover:text-[#ff573d] transition shrink-0 bg-white dark:bg-[#14171f]"
          >
            <Plus size={16} />
            <span>Add Custom Stop</span>
          </button>
        </div>
      </div>

      {/* ========================================================
          ACTIVE DAY TIMELINE & OPTIONAL SPLIT MAP VIEW
      ========================================================= */}
      {activeDay && (
        <div
          className={
            viewMode === "split"
              ? "grid grid-cols-1 lg:grid-cols-12 gap-6 items-start w-full"
              : "space-y-6 w-full"
          }
        >
          {/* TIMELINE COLUMN */}
          <div
            className={
              viewMode === "split" ? "lg:col-span-7 space-y-6" : "space-y-6 w-full"
            }
          >
            {/* DAY OVERVIEW SUMMARY DASHBOARD */}
            <div className="bg-white dark:bg-[#131722] rounded-[24px] border border-[#e5e7eb] dark:border-[#222938] p-6 sm:p-7 shadow-xs space-y-5 transition-colors">
              {/* TOP ROW: DAY TITLE & WEATHER */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-[11px] font-bold text-[#ff573d] uppercase tracking-wider bg-[#ff573d]/10 dark:bg-[#ff573d]/15 px-2.5 py-0.5 rounded-full border border-[#ff573d]/20">
                      Day {activeDay.dayNumber} of {trip.durationDays}
                    </span>
                    {getDayDate(activeDay.dayNumber) && (
                      <span className="text-[12px] font-semibold text-[#666] dark:text-[#94a3b8]">
                        • {getDayDate(activeDay.dayNumber)}
                      </span>
                    )}
                  </div>
                  <h2 className="text-[22px] sm:text-[26px] font-extrabold text-[#1a1a1a] dark:text-white tracking-tight">
                    {activeDay.title}
                  </h2>
                </div>

                {/* WEATHER CHIP */}
                {activeDay.weatherForecast && (
                  <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#fafafa] dark:bg-[#1a1f2c] border border-[#eaeaea] dark:border-[#283144] shrink-0">
                    <CloudSun size={22} className="text-amber-500" />
                    <div className="text-[13px]">
                      <p className="font-bold text-[#202020] dark:text-white">
                        {activeDay.weatherForecast.temp}°C • {activeDay.weatherForecast.condition}
                      </p>
                      <p className="text-[11px] text-[#777] dark:text-[#94a3b8]">
                        Rain chance: {activeDay.weatherForecast.rainProbability}%
                      </p>
                    </div>
                    {activeDay.weatherForecast.alert && (
                      <button
                        type="button"
                        onClick={() => navigate(`/trips/${tripId}/weather`)}
                        className="ml-2 text-[11px] font-bold text-[#ff573d] bg-[#ff573d]/10 px-2.5 py-1 rounded-full hover:bg-[#ff573d]/20 transition"
                      >
                        Replan Day
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* 4-COLUMN EXECUTIVE KPI METRIC STRIP */}
              <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#eee] dark:divide-[#222938] pt-4 border-t border-[#eee] dark:border-[#222938]">
                <div className="py-2 sm:py-0 sm:pr-4">
                  <span className="text-[11px] font-bold text-[#888] dark:text-[#8a99ad] uppercase tracking-wider flex items-center gap-1.5">
                    <MapPin size={13} className="text-[#ff573d]" />
                    <span>Planned Stops</span>
                  </span>
                  <p className="text-[22px] font-extrabold text-[#202020] dark:text-white mt-1">
                    {dayItems.length}
                    <span className="text-[12px] font-normal text-[#777] dark:text-[#8a99ad] ml-1.5">places</span>
                  </p>
                </div>

                <div className="py-2 sm:py-0 sm:px-4">
                  <span className="text-[11px] font-bold text-[#888] dark:text-[#8a99ad] uppercase tracking-wider flex items-center gap-1.5">
                    <Clock size={13} className="text-blue-500" />
                    <span>Duration</span>
                  </span>
                  <p className="text-[22px] font-extrabold text-[#202020] dark:text-white mt-1">
                    {dayTotalHours}
                    <span className="text-[12px] font-normal text-[#777] dark:text-[#8a99ad] ml-1.5">hours</span>
                  </p>
                </div>

                <div className="py-2 sm:py-0 sm:px-4">
                  <span className="text-[11px] font-bold text-[#888] dark:text-[#8a99ad] uppercase tracking-wider flex items-center gap-1.5">
                    <Wallet size={13} className="text-emerald-500" />
                    <span>Est. Budget</span>
                  </span>
                  <p className="text-[22px] font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                    ₹{dayTotalCost.toLocaleString()}
                  </p>
                </div>

                <div className="py-2 sm:py-0 sm:pl-4">
                  <span className="text-[11px] font-bold text-[#888] dark:text-[#8a99ad] uppercase tracking-wider flex items-center gap-1.5">
                    <Footprints size={13} className="text-purple-500" />
                    <span>Transit Time</span>
                  </span>
                  <p className="text-[22px] font-extrabold text-[#202020] dark:text-white mt-1">
                    {dayTotalTransitMins}
                    <span className="text-[12px] font-normal text-[#777] dark:text-[#8a99ad] ml-1.5">mins</span>
                  </p>
                </div>
              </div>
            </div>

            {/* FILTER CHIPS & VIEW MODE TOGGLE */}
            <div className="flex flex-wrap items-center justify-between gap-3 no-print">
              {/* Category Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setActiveCategoryFilter("all")}
                  className={`px-3 py-1.5 rounded-full text-[12px] font-semibold transition shrink-0 ${
                    activeCategoryFilter === "all"
                      ? "bg-[#202020] dark:bg-white text-white dark:text-[#111] shadow-xs"
                      : "bg-white dark:bg-[#181c24] text-[#666] dark:text-[#94a3b8] border border-[#eaeaea] dark:border-[#282f3d] hover:bg-[#fafafa]"
                  }`}
                >
                  All Stops ({categoryCounts.all})
                </button>

                {categoryCounts.attractions > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveCategoryFilter("attractions")}
                    className={`px-3 py-1.5 rounded-full text-[12px] font-semibold transition shrink-0 ${
                      activeCategoryFilter === "attractions"
                        ? "bg-[#202020] dark:bg-white text-white dark:text-[#111] shadow-xs"
                        : "bg-white dark:bg-[#181c24] text-[#666] dark:text-[#94a3b8] border border-[#eaeaea] dark:border-[#282f3d] hover:bg-[#fafafa]"
                    }`}
                  >
                    🏛️ Sightseeing ({categoryCounts.attractions})
                  </button>
                )}

                {categoryCounts.dining > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveCategoryFilter("dining")}
                    className={`px-3 py-1.5 rounded-full text-[12px] font-semibold transition shrink-0 ${
                      activeCategoryFilter === "dining"
                        ? "bg-[#202020] dark:bg-white text-white dark:text-[#111] shadow-xs"
                        : "bg-white dark:bg-[#181c24] text-[#666] dark:text-[#94a3b8] border border-[#eaeaea] dark:border-[#282f3d] hover:bg-[#fafafa]"
                    }`}
                  >
                    🍽️ Dining & Cafes ({categoryCounts.dining})
                  </button>
                )}

                {categoryCounts.museums > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveCategoryFilter("museums")}
                    className={`px-3 py-1.5 rounded-full text-[12px] font-semibold transition shrink-0 ${
                      activeCategoryFilter === "museums"
                        ? "bg-[#202020] dark:bg-white text-white dark:text-[#111] shadow-xs"
                        : "bg-white dark:bg-[#181c24] text-[#666] dark:text-[#94a3b8] border border-[#eaeaea] dark:border-[#282f3d] hover:bg-[#fafafa]"
                    }`}
                  >
                    🎨 Museums ({categoryCounts.museums})
                  </button>
                )}

                {categoryCounts.outdoor > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveCategoryFilter("outdoor")}
                    className={`px-3 py-1.5 rounded-full text-[12px] font-semibold transition shrink-0 ${
                      activeCategoryFilter === "outdoor"
                        ? "bg-[#202020] dark:bg-white text-white dark:text-[#111] shadow-xs"
                        : "bg-white dark:bg-[#181c24] text-[#666] dark:text-[#94a3b8] border border-[#eaeaea] dark:border-[#282f3d] hover:bg-[#fafafa]"
                    }`}
                  >
                    🌳 Parks & Nature ({categoryCounts.outdoor})
                  </button>
                )}
              </div>

              {/* Compact / Detailed View Toggle */}
              <div className="flex items-center p-1 rounded-full bg-white dark:bg-[#14171f] border border-[#eaeaea] dark:border-[#262c38] shadow-2xs shrink-0">
                <button
                  type="button"
                  onClick={() => setCardDisplayMode("detailed")}
                  title="Detailed Card View"
                  className={`px-3 py-1 rounded-full text-[12px] font-semibold flex items-center gap-1.5 transition ${
                    cardDisplayMode === "detailed"
                      ? "bg-[#ff573d] text-white shadow-xs"
                      : "text-[#777] dark:text-[#94a3b8] hover:text-[#202020] dark:hover:text-white"
                  }`}
                >
                  <LayoutGrid size={14} />
                  <span className="hidden sm:inline">Detailed</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCardDisplayMode("compact")}
                  title="Compact Timetable View"
                  className={`px-3 py-1 rounded-full text-[12px] font-semibold flex items-center gap-1.5 transition ${
                    cardDisplayMode === "compact"
                      ? "bg-[#ff573d] text-white shadow-xs"
                      : "text-[#777] dark:text-[#94a3b8] hover:text-[#202020] dark:hover:text-white"
                  }`}
                >
                  <List size={14} />
                  <span className="hidden sm:inline">Compact</span>
                </button>
              </div>
            </div>

            {/* CONTINUOUS CONNECTED TIMELINE CONTAINER */}
            <div className="space-y-4 w-full">
              {filteredItems.map((item, idx) => {
                const isFirst = idx === 0;
                const isLast = idx === filteredItems.length - 1;

                return (
                  <div key={item._id || idx} className="space-y-4 print-avoid-break w-full">
                    {/* TRANSIT CONNECTOR (if not first item) */}
                    {!isFirst && item.travelTimeFromPrevious > 0 && (
                      <div className="flex items-center justify-center gap-3 py-1 text-[12px]">
                        <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#eaeaea] dark:via-[#262c38] to-[#eaeaea] dark:to-[#262c38]" />
                        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-[#161a23] border border-[#eaeaea] dark:border-[#262c38] text-[12px] font-semibold text-[#555] dark:text-[#cbd5e1] shadow-2xs shrink-0">
                          {item.travelMode === "walking" ? (
                            <Footprints size={14} className="text-emerald-600" />
                          ) : item.travelMode === "transit" ? (
                            <Bus size={14} className="text-blue-600" />
                          ) : (
                            <Car size={14} className="text-amber-600" />
                          )}
                          <span>
                            {item.travelTimeFromPrevious} mins {item.travelMode || "transit"} to next stop
                          </span>
                        </div>
                        <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#eaeaea] dark:via-[#262c38] to-[#eaeaea] dark:to-[#262c38]" />
                      </div>
                    )}

                    {/* ITEM CARD: DETAILED OR COMPACT */}
                    {cardDisplayMode === "compact" ? (
                      /* COMPACT TIMETABLE ROW */
                      <div
                        onClick={() => {
                          if (item.coordinates?.lat && item.coordinates?.lng) {
                            setSelectedPoiCoords([item.coordinates.lat, item.coordinates.lng]);
                          }
                        }}
                        className="bg-white dark:bg-[#161a23] rounded-2xl border border-[#eaeaea] dark:border-[#262c38] px-4 py-3 shadow-2xs hover:shadow-md hover:border-[#ff573d]/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group cursor-pointer w-full"
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <span className="px-2.5 py-1 rounded-lg bg-[#ff573d]/10 text-[#ff573d] text-[11px] font-bold uppercase tracking-wider shrink-0">
                            Stop {idx + 1}
                          </span>
                          <span className="px-2.5 py-1 rounded-lg bg-[#fafafa] dark:bg-[#1f2430] border border-[#eee] dark:border-[#2d3748] text-[12px] font-bold text-[#202020] dark:text-white shrink-0">
                            {item.startTime} - {item.endTime}
                          </span>
                          <span className="font-bold text-[14px] text-[#1a1a1a] dark:text-white truncate group-hover:text-[#ff573d] transition-colors">
                            {item.name}
                          </span>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#f4f4f6] dark:bg-[#202736] text-[#666] dark:text-[#94a3b8] shrink-0">
                            {item.category}
                          </span>
                        </div>

                        <div
                          className="flex items-center gap-2.5 shrink-0 self-end sm:self-center"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {item.cost > 0 ? (
                            <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full">
                              ₹{item.cost.toLocaleString()}
                            </span>
                          ) : (
                            <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                              Free
                            </span>
                          )}

                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                              item.name + " " + (item.destination || trip.destination)
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Directions"
                            className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition"
                          >
                            <Navigation size={14} className="rotate-45" />
                          </a>

                          <button
                            type="button"
                            onClick={() => handleDeleteItem(item._id || item.name)}
                            title="Delete"
                            className="p-1.5 rounded-lg text-[#999] hover:text-red-500 transition"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ) : (
                      /* FULL DETAILED CARD */
                      <div
                        onClick={() => {
                          if (item.coordinates?.lat && item.coordinates?.lng) {
                            setSelectedPoiCoords([item.coordinates.lat, item.coordinates.lng]);
                          }
                        }}
                        className="bg-white dark:bg-[#161a23] rounded-[24px] border border-[#eaeaea] dark:border-[#262c38] p-4 sm:p-5 md:p-6 shadow-xs hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] hover:border-[#ff573d]/40 transition-all flex flex-col md:flex-row items-start justify-between gap-5 group cursor-pointer w-full"
                      >
                        {/* LEFT & CENTER: TIME, COMPACT PHOTO & DETAILED LOCATION CONTENT */}
                        <div className="flex flex-col sm:flex-row items-start gap-4 flex-1 min-w-0 w-full">
                          {/* TIME BADGE */}
                          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#fafafa] dark:bg-[#1f2430] border border-[#eee] dark:border-[#2d3748] flex flex-col items-center justify-center shrink-0 shadow-2xs">
                            <span className="text-[11px] font-bold text-[#ff573d] uppercase tracking-wider">
                              Stop {idx + 1}
                            </span>
                            <span className="text-[15px] sm:text-[16px] font-bold text-[#ff573d]">
                              {item.startTime}
                            </span>
                            <span className="text-[11px] font-medium text-[#888] dark:text-[#94a3b8]">
                              to {item.endTime}
                            </span>
                          </div>

                          {/* COMPACT THUMBNAIL PHOTO */}
                          {item.image && (
                            <div className="relative w-28 h-28 sm:w-32 sm:h-32 md:w-36 md:h-32 shrink-0 rounded-2xl overflow-hidden border border-[#eee] dark:border-[#2d3748] shadow-2xs">
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                onError={(e) => {
                                  e.target.src =
                                    "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=600&q=80";
                                }}
                              />
                              <div className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-black/65 text-white backdrop-blur-xs">
                                {item.isIndoor ? "🏛️ Indoor" : "🌿 Outdoor"}
                              </div>
                            </div>
                          )}

                          {/* DETAILED LOCATION INFORMATION */}
                          <div className="flex-1 min-w-0 space-y-2">
                            {/* Title & Category & Cost Row */}
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-[18px] md:text-[20px] font-bold text-[#1a1a1a] dark:text-white group-hover:text-[#ff573d] transition-colors leading-snug">
                                {item.name}
                              </h3>
                              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#f4f4f6] dark:bg-[#202736] text-[#555] dark:text-[#94a3b8] border border-[#e5e7eb] dark:border-[#2e384d]">
                                {item.category}
                              </span>
                                {item.cost > 0 ? (
                                <span className="text-[12px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                                  ₹{item.cost.toLocaleString()}{item.category === "Restaurant" ? " / meal" : ""}
                                </span>
                              ) : (
                                <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full">
                                  Free Entry
                                </span>
                              )}
                              {(item.category === "Restaurant" || item.searchedMeal) && (
                                <span
                                  className="text-[10px] font-semibold text-orange-700 dark:text-orange-300 bg-orange-50 dark:bg-orange-950/40 px-2 py-0.5 rounded-full border border-orange-200 dark:border-orange-800"
                                  title="Searched on Google / Web: Real on-the-ground meal price for this area"
                                >
                                  🔍 Searched Price
                                </span>
                              )}
                              {item.rating && (
                                <span className="text-[12px] font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                                  ★ {Number(item.rating || 4.5).toFixed(1)}
                                </span>
                              )}
                            </div>

                            {/* Location Details & Timing & Directions Row */}
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[#666] dark:text-[#94a3b8]">
                              <div className="flex items-center gap-1">
                                <MapPin size={13} className="text-[#ff573d] shrink-0" />
                                <span className="font-medium text-[#444] dark:text-[#cbd5e1]">
                                  {item.destination || trip.destination}
                                  {item.coordinates?.lat && item.coordinates?.lng
                                    ? ` (${item.coordinates.lat.toFixed(2)}°N, ${item.coordinates.lng.toFixed(2)}°E)`
                                    : ""}
                                </span>
                              </div>

                              {item.duration && (
                                <div className="flex items-center gap-1">
                                  <Clock size={13} className="text-blue-500 shrink-0" />
                                  <span>Visit: {item.duration} mins</span>
                                </div>
                              )}

                              {item.openingHours && (
                                <div className="flex items-center gap-1 text-[#777] dark:text-[#8899a6]">
                                  <span>🕒 {item.openingHours}</span>
                                </div>
                              )}

                              {/* GOOGLE MAPS GET DIRECTIONS BUTTON */}
                              <a
                                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                                  item.name + " " + (item.destination || trip.destination)
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                title="Open live navigation in Google Maps"
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-[#eef4ff] dark:bg-[#1a233a] text-[#2563eb] dark:text-[#60a5fa] border border-[#dbeafe] dark:border-[#1e3a8a] hover:bg-[#dbeafe] transition"
                              >
                                <Navigation size={12} className="rotate-45 text-[#2563eb]" />
                                <span>Get Directions</span>
                                <ExternalLink size={11} className="opacity-70" />
                              </a>
                            </div>

                            {/* Detailed Description */}
                            {item.description && (
                              <p className="text-[13px] text-[#4b5563] dark:text-[#cbd5e1] leading-relaxed line-clamp-2">
                                {item.description}
                              </p>
                            )}

                            {/* Recommendation match score */}
                            {item.interestScore && (
                              <div className="flex items-center gap-2 text-[12px] pt-0.5">
                                <span className="font-bold text-[#ff573d] bg-[#ff573d]/10 dark:bg-[#ff573d]/20 px-2 py-0.5 rounded-md shrink-0">
                                  {item.interestScore}% Match
                                </span>
                                <span className="text-[#6b7280] dark:text-[#9ca3af] text-[12px] line-clamp-1">
                                  {item.whyRecommended}
                                </span>
                              </div>
                            )}

                            {/* Tags */}
                            {Array.isArray(item.tags) && item.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 pt-0.5">
                                {item.tags.slice(0, 4).map((tag, tIdx) => (
                                  <span
                                    key={tIdx}
                                    className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-[#f3f4f6] dark:bg-[#1f2633] text-[#6b7280] dark:text-[#94a3b8]"
                                  >
                                    #{tag}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* RIGHT: ACTIONS & FEEDBACK */}
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center gap-2.5 self-end md:self-start shrink-0 no-print pt-1"
                        >
                          {/* THUMBS UP / DOWN */}
                          <div className="flex items-center border border-[#eaeaea] dark:border-[#2d3748] rounded-full p-1 bg-[#fafafa] dark:bg-[#1a1f29]">
                            <button
                              type="button"
                              onClick={() => handleFeedback(item, "like")}
                              title="I like this recommendation"
                              className={`p-1.5 rounded-full transition ${
                                item.userFeedback === "like"
                                  ? "bg-emerald-500 text-white"
                                  : "text-[#777] dark:text-[#94a3b8] hover:text-emerald-600 dark:hover:text-emerald-400"
                              }`}
                            >
                              <ThumbsUp size={15} />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleFeedback(item, "dislike")}
                              title="I don't like this"
                              className={`p-1.5 rounded-full transition ${
                                item.userFeedback === "dislike"
                                  ? "bg-red-500 text-white"
                                  : "text-[#777] dark:text-[#94a3b8] hover:text-red-500"
                              }`}
                            >
                              <ThumbsDown size={15} />
                            </button>
                          </div>

                          {/* MOVE UP / DOWN */}
                          <div className="flex items-center border border-[#eaeaea] dark:border-[#2d3748] rounded-full p-1 bg-[#fafafa] dark:bg-[#1a1f29]">
                            <button
                              type="button"
                              disabled={isFirst}
                              onClick={() => handleMoveItem(idx, -1)}
                              title="Move earlier"
                              className="p-1.5 rounded-full text-[#777] dark:text-[#94a3b8] hover:text-[#202020] dark:hover:text-white disabled:opacity-30"
                            >
                              <ChevronUp size={16} />
                            </button>

                            <button
                              type="button"
                              disabled={isLast}
                              onClick={() => handleMoveItem(idx, 1)}
                              title="Move later"
                              className="p-1.5 rounded-full text-[#777] dark:text-[#94a3b8] hover:text-[#202020] dark:hover:text-white disabled:opacity-30"
                            >
                              <ChevronDown size={16} />
                            </button>
                          </div>

                          {/* DELETE */}
                          <button
                            type="button"
                            onClick={() => handleDeleteItem(item._id || item.name)}
                            title="Remove from itinerary"
                            className="p-2 rounded-full text-[#999] hover:text-red-500 dark:hover:text-red-400 transition"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* SPLIT SCREEN MAP COLUMN (Visible when viewMode === 'split') */}
          {viewMode === "split" && (
            <div className="lg:col-span-5 lg:sticky lg:top-6 lg:self-start space-y-3 no-print z-20">
              <div className="bg-white dark:bg-[#14171d] p-4 rounded-[28px] border border-[#eaeaea] dark:border-[#222731] shadow-sm">
                <div className="flex items-center justify-between mb-3 px-1">
                  <span className="text-[13px] font-bold text-[#202020] dark:text-white flex items-center gap-1.5">
                    <Map size={16} className="text-[#ff573d]" />
                    <span>Day {selectedDayNum} Live Route</span>
                  </span>
                  <span className="text-[12px] text-[#777] dark:text-[#94a3b8]">
                    {validCoordinates.length} stops mapped
                  </span>
                </div>

                <div className="h-[calc(100vh-170px)] min-h-[500px] max-h-[780px] w-full rounded-[22px] overflow-hidden border border-[#eee] dark:border-[#262c38]">
                  <MapContainer
                    center={mapCenter}
                    zoom={13}
                    scrollWheelZoom={false}
                    className="w-full h-full"
                  >
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    <RecenterAutomatically center={mapCenter} />

                    {validCoordinates.length > 1 && (
                      <Polyline
                        positions={validCoordinates}
                        color="#ff573d"
                        weight={4}
                        opacity={0.8}
                        dashArray="6, 8"
                      />
                    )}

                    {(activeDay?.items || []).map((item, idx) => {
                      if (!item.coordinates?.lat || !item.coordinates?.lng) return null;
                      return (
                        <Marker
                          key={item._id || idx}
                          position={[item.coordinates.lat, item.coordinates.lng]}
                          icon={createNumberedIcon(idx + 1)}
                        >
                          <Popup>
                            <div className="p-1 space-y-1 max-w-[200px]">
                              <p className="font-bold text-[13px] text-[#111]">{item.name}</p>
                              <p className="text-[11px] text-[#ff573d] font-semibold">
                                {item.startTime} - {item.endTime}
                              </p>
                              {item.cost > 0 && (
                                <p className="text-[11px] text-emerald-600 font-bold">
                                  ₹{item.cost}
                                </p>
                              )}
                              <a
                                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                                  item.name + " " + (item.destination || trip.destination)
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-block mt-1 text-[11px] font-bold text-blue-600 underline"
                              >
                                Navigate on Maps →
                              </a>
                            </div>
                          </Popup>
                        </Marker>
                      );
                    })}
                  </MapContainer>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================
          FEASIBILITY CONFLICT MODAL
      ========================================================= */}
      {conflictModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#14171f] rounded-[28px] max-w-[520px] w-full p-6 md:p-8 space-y-6 shadow-2xl border border-[#eaeaea] dark:border-[#222731]">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <AlertTriangle size={24} />
            </div>

            <div>
              <h3 className="text-[20px] font-bold text-[#202020] dark:text-white">
                Scheduling Feasibility Alert
              </h3>
              <p className="text-[14px] text-[#666] dark:text-[#94a3b8] mt-1">
                Moving this activity conflicts with operating hours or calculated transit limits:
              </p>
            </div>

            <div className="space-y-2 max-h-[200px] overflow-y-auto">
              {conflictModal.conflicts.map((c, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-[13px] text-amber-800 dark:text-amber-200"
                >
                  <strong>{c.item}:</strong> {c.reason}
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConflictModal(null)}
                className="h-[46px] px-5 rounded-full border border-[#ddd] dark:border-[#2d3748] text-[#333] dark:text-[#cbd5e1] text-[14px] font-medium hover:bg-[#fafafa] dark:hover:bg-[#1a1f2c]"
              >
                Cancel Change
              </button>

              <button
                type="button"
                onClick={handleConfirmConflictOverride}
                className="h-[46px] px-6 rounded-full bg-amber-600 text-white text-[14px] font-medium hover:bg-amber-700"
              >
                Keep Change Anyway
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          ADD CUSTOM ITEM MODAL
      ========================================================= */}
      {addItemModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#14171f] rounded-[28px] max-w-[500px] w-full p-6 md:p-8 space-y-6 shadow-2xl border border-[#eaeaea] dark:border-[#222731]">
            <div className="flex items-center justify-between">
              <h3 className="text-[20px] font-bold text-[#202020] dark:text-white">
                Add Custom Activity (Day {selectedDayNum})
              </h3>
              <button
                type="button"
                onClick={() => setAddItemModalOpen(false)}
                className="text-[#999] hover:text-[#333] dark:hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddItem} className="space-y-4">
              <div>
                <label className="text-[13px] font-semibold text-[#333] dark:text-[#cbd5e1]">
                  Place Name
                </label>
                <input
                  type="text"
                  required
                  value={newItemData.name}
                  onChange={(e) => setNewItemData({ ...newItemData, name: e.target.value })}
                  placeholder="e.g. Royal Heritage Chai Stall"
                  className="w-full h-[46px] px-4 rounded-xl border border-[#d5d5d5] dark:border-[#2d3748] text-[14px] bg-white dark:bg-[#1a1f2c] text-[#202020] dark:text-white outline-none focus:border-[#ff573d] mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[13px] font-semibold text-[#333] dark:text-[#cbd5e1]">
                    Start Time
                  </label>
                  <input
                    type="time"
                    required
                    value={newItemData.startTime}
                    onChange={(e) => setNewItemData({ ...newItemData, startTime: e.target.value })}
                    className="w-full h-[46px] px-4 rounded-xl border border-[#d5d5d5] dark:border-[#2d3748] text-[14px] bg-white dark:bg-[#1a1f2c] text-[#202020] dark:text-white outline-none focus:border-[#ff573d] mt-1"
                  />
                </div>
                <div>
                  <label className="text-[13px] font-semibold text-[#333] dark:text-[#cbd5e1]">
                    End Time
                  </label>
                  <input
                    type="time"
                    required
                    value={newItemData.endTime}
                    onChange={(e) => setNewItemData({ ...newItemData, endTime: e.target.value })}
                    className="w-full h-[46px] px-4 rounded-xl border border-[#d5d5d5] dark:border-[#2d3748] text-[14px] bg-white dark:bg-[#1a1f2c] text-[#202020] dark:text-white outline-none focus:border-[#ff573d] mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[13px] font-semibold text-[#333] dark:text-[#cbd5e1]">
                    Category
                  </label>
                  <select
                    value={newItemData.category}
                    onChange={(e) => setNewItemData({ ...newItemData, category: e.target.value })}
                    className="w-full h-[46px] px-3 rounded-xl border border-[#d5d5d5] dark:border-[#2d3748] text-[14px] bg-white dark:bg-[#1a1f2c] text-[#202020] dark:text-white outline-none focus:border-[#ff573d] mt-1"
                  >
                    <option value="Attraction">Attraction</option>
                    <option value="Museum">Museum</option>
                    <option value="Restaurant">Restaurant</option>
                    <option value="Cafe">Cafe</option>
                    <option value="Shopping">Shopping</option>
                    <option value="Activity">Activity</option>
                  </select>
                </div>
                <div>
                  <label className="text-[13px] font-semibold text-[#333] dark:text-[#cbd5e1]">
                    Estimated Cost (INR)
                  </label>
                  <input
                    type="number"
                    value={newItemData.cost}
                    onChange={(e) =>
                      setNewItemData({ ...newItemData, cost: Number(e.target.value) })
                    }
                    className="w-full h-[46px] px-4 rounded-xl border border-[#d5d5d5] dark:border-[#2d3748] text-[14px] bg-white dark:bg-[#1a1f2c] text-[#202020] dark:text-white outline-none focus:border-[#ff573d] mt-1"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setAddItemModalOpen(false)}
                  className="h-[44px] px-5 rounded-full border border-[#ddd] dark:border-[#2d3748] text-[#333] dark:text-[#cbd5e1] text-[14px] font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-[44px] px-6 rounded-full bg-[#ff573d] text-white text-[14px] font-medium hover:bg-[#f44d33]"
                >
                  Add Activity
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EMERGENCY & SOS MODAL */}
      <EmergencyModal
        isOpen={emergencyModalOpen}
        onClose={() => setEmergencyModalOpen(false)}
        destination={trip?.destination || "Your Destination"}
      />

      {/* DYNAMIC WEATHER-AWARE PACKING LIST MODAL */}
      <PackingListModal
        isOpen={packingListModalOpen}
        onClose={() => setPackingListModalOpen(false)}
        tripId={tripId}
        destination={trip?.destination || "Your Destination"}
        weatherForecast={activeDay?.weatherForecast}
      />

      {/* "I'M RUNNING LATE" AUTO-REBALANCE MODAL */}
      <RunningLateModal
        isOpen={runningLateModalOpen}
        onClose={() => setRunningLateModalOpen(false)}
        tripId={tripId}
        selectedDayNum={selectedDayNum}
        dayItems={activeDay?.items || []}
        onRebalanceSuccess={(updatedItin, msg) => {
          setItinerary(updatedItin);
          setFeedbackToast(msg);
          setTimeout(() => setFeedbackToast(""), 4500);
        }}
      />
    </div>
  );
}

export default ItineraryPage;
