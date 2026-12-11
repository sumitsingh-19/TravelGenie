import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Compass,
  Calendar,
  Clock,
  Users,
  Plus,
  Copy,
  Trash2,
  Share2,
  Search,
  CheckCircle,
} from "lucide-react";
import API from "../services/api";

function TripsPage() {
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);
  const [activeTab, setActiveTab] = useState("Upcoming"); // "Upcoming", "Completed", "Draft"
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionSuccess, setActionSuccess] = useState("");

  const fetchTrips = async () => {
    try {
      setLoading(true);
      const res = await API.get("/trips");
      setTrips(res.data.trips || []);
    } catch (err) {
      console.error("Fetch trips error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrips();
  }, []);

  const handleDelete = async (e, tripId) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this trip itinerary?")) return;

    try {
      await API.delete(`/trips/${tripId}`);
      setTrips(trips.filter((t) => t._id !== tripId));
      setActionSuccess("Trip deleted successfully.");
      setTimeout(() => setActionSuccess(""), 3000);
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const handleDuplicate = async (e, tripId) => {
    e.stopPropagation();
    try {
      const res = await API.post(`/trips/${tripId}/duplicate`);
      setTrips([res.data.trip, ...trips]);
      setActionSuccess("Trip duplicated successfully!");
      setTimeout(() => setActionSuccess(""), 3000);
    } catch (err) {
      console.error("Duplicate error:", err);
    }
  };

  const handleShare = (e, shareId) => {
    e.stopPropagation();
    const url = `${window.location.origin}/share/${shareId}`;
    navigator.clipboard.writeText(url);
    setActionSuccess("Share link copied to clipboard!");
    setTimeout(() => setActionSuccess(""), 3000);
  };

  const filteredTrips = trips.filter((t) => {
    const matchesTab = activeTab === "Upcoming" ? t.status !== "Completed" : t.status === activeTab;
    const matchesSearch = t.destination?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          t.title?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <div className="space-y-8 pb-12">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[30px] font-bold text-[#202020] dark:text-white tracking-[-0.5px]">
            My Trips
          </h1>
          <p className="text-[14px] text-[#777] dark:text-[#94a3b8]">
            Manage, duplicate, and share all your personalized travel plans
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/trips/new")}
          className="h-[48px] px-6 rounded-full bg-[#ff573d] text-white text-[14px] font-medium flex items-center justify-center gap-2 hover:bg-[#f44d33] transition self-start sm:self-auto shadow-xs"
        >
          <Plus size={18} />
          <span>Plan a New Trip</span>
        </button>
      </div>

      {actionSuccess && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 text-emerald-700 dark:text-emerald-300 text-[14px] font-medium rounded-2xl flex items-center gap-2">
          <CheckCircle size={17} />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* TABS & SEARCH */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#eaeaea] dark:border-[#222731] pb-4">
        <div className="flex items-center gap-2">
          {["Upcoming", "Completed", "Draft"].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2.5 rounded-full text-[14px] font-medium transition ${
                activeTab === tab
                  ? "bg-[#202020] dark:bg-white text-white dark:text-[#121212] shadow-xs"
                  : "bg-white dark:bg-[#14171d] text-[#666] dark:text-[#94a3b8] hover:bg-[#eaeaea] dark:hover:bg-[#1e232c] border border-transparent dark:border-[#222731]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-[320px]">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#888] dark:text-[#64748b]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search trips by destination..."
            className="w-full h-[44px] pl-10 pr-4 rounded-full bg-white dark:bg-[#14171d] border border-[#d5d5d5] dark:border-[#222731] text-[14px] text-[#333] dark:text-white placeholder-[#888] dark:placeholder-[#64748b] outline-none focus:border-[#ff573d]"
          />
        </div>
      </div>

      {/* TRIPS GRID */}
      {loading ? (
        <div className="p-12 text-center text-[#777] dark:text-[#94a3b8]">Loading your trips...</div>
      ) : filteredTrips.length === 0 ? (
        <div className="bg-white dark:bg-[#14171d] rounded-[28px] border border-[#eaeaea] dark:border-[#222731] p-12 text-center space-y-4 transition-colors">
          <div className="w-16 h-16 rounded-full bg-[#f4f4f4] dark:bg-[#1e232c] text-[#777] dark:text-[#94a3b8] mx-auto flex items-center justify-center">
            <Compass size={28} />
          </div>
          <h3 className="text-[18px] font-bold text-[#202020] dark:text-white">No trips found</h3>
          <p className="text-[14px] text-[#777] dark:text-[#94a3b8] max-w-[400px] mx-auto">
            {searchQuery
              ? `No itineraries match "${searchQuery}".`
              : `You have no ${activeTab.toLowerCase()} trips right now.`}
          </p>
          <button
            type="button"
            onClick={() => navigate("/trips/new")}
            className="h-[46px] px-6 rounded-full bg-[#ff573d] text-white text-[14px] font-medium hover:bg-[#f44d33] transition shadow-xs"
          >
            Create Itinerary
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTrips.map((trip) => (
            <div
              key={trip._id}
              onClick={() => navigate(`/trips/${trip._id}`)}
              className="cursor-pointer bg-white dark:bg-[#14171d] rounded-[28px] border border-[#eaeaea] dark:border-[#222731] overflow-hidden hover:shadow-[0_8px_30px_rgba(0,0,0,0.15)] transition group flex flex-col"
            >
              <div className="relative h-[190px] overflow-hidden">
                <img
                  src={trip.destinationImage || "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80"}
                  alt={trip.destination}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <span className="absolute top-3 right-3 text-[12px] font-medium px-3 py-1 rounded-full bg-white/90 dark:bg-black/80 backdrop-blur-md text-[#202020] dark:text-white shadow-xs">
                  {trip.travelStyle}
                </span>
                <div className="absolute bottom-3 left-4 text-white">
                  <h3 className="text-[22px] font-bold drop-shadow-md">
                    {trip.destination}
                  </h3>
                  <p className="text-[13px] text-white/90 drop-shadow-sm">
                    {trip.title}
                  </p>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2 text-[13px] text-[#666] dark:text-[#94a3b8]">
                  <div className="flex items-center gap-2">
                    <Calendar size={15} className="text-[#ff573d]" />
                    <span>
                      {new Date(trip.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })} -{" "}
                      {new Date(trip.endDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[#777] dark:text-[#94a3b8]">
                    <span className="flex items-center gap-1.5">
                      <Clock size={15} />
                      {trip.durationDays} Days
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Users size={15} />
                      {trip.travelers} {trip.travelers === 1 ? "Traveler" : "Travelers"}
                    </span>
                    <span className="font-semibold text-[#202020] dark:text-white">
                      ₹{trip.budget?.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#eaeaea] dark:border-[#222731] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={(e) => handleShare(e, trip.shareId)}
                    title="Copy Share Link"
                    className="p-2 rounded-full border border-[#eaeaea] dark:border-[#222731] text-[#555] dark:text-[#cbd5e1] hover:text-[#ff573d] dark:hover:text-[#ff573d] hover:border-[#ff573d] dark:hover:border-[#ff573d] transition"
                  >
                    <Share2 size={16} />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => handleDuplicate(e, trip._id)}
                    title="Duplicate Trip"
                    className="p-2 rounded-full border border-[#eaeaea] dark:border-[#222731] text-[#555] dark:text-[#cbd5e1] hover:text-[#202020] dark:hover:text-white transition"
                  >
                    <Copy size={16} />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => handleDelete(e, trip._id)}
                    title="Delete Trip"
                    className="p-2 rounded-full border border-[#eaeaea] dark:border-[#222731] text-[#555] dark:text-[#cbd5e1] hover:text-red-500 hover:border-red-200 dark:hover:border-red-800 transition"
                  >
                    <Trash2 size={16} />
                  </button>

                  <button
                    type="button"
                    className="flex-1 h-[38px] rounded-full bg-[#ff573d] text-white text-[13px] font-medium hover:bg-[#f44d33] transition"
                  >
                    Open Trip
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default TripsPage;
