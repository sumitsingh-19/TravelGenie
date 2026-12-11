import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CloudSun,
  CloudRain,
  Sun,
  Wind,
  Droplets,
  AlertTriangle,
  Sparkles,
  CheckCircle,
  RefreshCw,
  ArrowRight,
} from "lucide-react";
import API from "../services/api";

function TripWeatherPage() {
  const { tripId } = useParams();
  const navigate = useNavigate();

  const [trip, setTrip] = useState(null);
  const [itinerary, setItinerary] = useState(null);
  const [weatherData, setWeatherData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [replanningDay, setReplanningDay] = useState(null);
  const [replanSuccess, setReplanSuccess] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      const [tripRes, itinRes] = await Promise.all([
        API.get(`/trips/${tripId}`),
        API.get(`/itinerary/${tripId}`),
      ]);
      setTrip(tripRes.data.trip);
      setItinerary(itinRes.data.itinerary);

      const weatherRes = await API.get(`/weather/${tripRes.data.trip.destination}?days=${tripRes.data.trip.durationDays || 4}`);
      setWeatherData(weatherRes.data.forecast || []);
    } catch (e) {
      console.error("Weather load error:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [tripId]);

  const handleReplanDay = async (dayNumber) => {
    try {
      setReplanningDay(dayNumber);
      const res = await API.post("/itinerary/replan", {
        tripId,
        dayNumber,
      });
      setItinerary(res.data.itinerary);
      setReplanSuccess(`Day ${dayNumber} successfully replanned with weather-proof indoor venues!`);
      setTimeout(() => setReplanSuccess(""), 4000);
    } catch (err) {
      console.error("Replan error:", err);
      alert("Failed to replan day.");
    } finally {
      setReplanningDay(null);
    }
  };

  if (loading) {
    return <div className="p-16 text-center text-[#777]">Loading weather forecasts...</div>;
  }

  return (
    <div className="max-w-[1000px] mx-auto space-y-8 pb-16">
      {/* HEADER */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => navigate(`/trips/${tripId}`)}
          className="w-10 h-10 rounded-full bg-white dark:bg-[#14171d] border border-[#eaeaea] dark:border-[#222731] flex items-center justify-center text-[#333] dark:text-white hover:bg-[#fafafa] dark:hover:bg-[#1e232c] transition shadow-xs"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-[28px] font-bold text-[#202020] dark:text-white tracking-[-0.5px]">
            Weather Forecast & Dynamic Replanning
          </h1>
          <p className="text-[14px] text-[#777] dark:text-[#94a3b8]">
            {trip?.destination} • Automated disruption monitoring and indoor substitutions
          </p>
        </div>
      </div>

      {replanSuccess && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 text-emerald-800 dark:text-emerald-300 text-[14px] font-medium rounded-2xl flex items-center gap-2">
          <CheckCircle size={18} />
          <span>{replanSuccess}</span>
        </div>
      )}

      {/* WEATHER CARDS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {weatherData.map((w, idx) => {
          const isRainy = w.rainProbability >= 50;
          return (
            <div
              key={idx}
              className={`p-6 rounded-[28px] border transition flex flex-col justify-between space-y-5 ${
                isRainy
                  ? "bg-[#fffaf7] dark:bg-[#1c1712] border-amber-300 dark:border-amber-600/50 ring-2 ring-amber-100 dark:ring-amber-950/40"
                  : "bg-white dark:bg-[#14171d] border-[#eaeaea] dark:border-[#222731]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[14px] font-bold text-[#202020] dark:text-white">
                  Day {w.day}
                </span>
                <div className={`p-2.5 rounded-2xl ${isRainy ? "bg-amber-100 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400" : "bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400"}`}>
                  {isRainy ? <CloudRain size={24} /> : <Sun size={24} />}
                </div>
              </div>

              <div>
                <h2 className="text-[36px] font-bold text-[#202020] dark:text-white leading-none">
                  {w.temp}°C
                </h2>
                <p className="text-[14px] font-semibold text-[#555] dark:text-[#cbd5e1] mt-1">
                  {w.condition}
                </p>
              </div>

              <div className="pt-4 border-t border-[#f0f0f0] dark:border-[#222731] grid grid-cols-3 gap-2 text-[12px] text-[#777] dark:text-[#94a3b8]">
                <div>
                  <p className="text-[#999] dark:text-[#64748b]">Rain</p>
                  <p className="font-semibold text-[#333] dark:text-white mt-0.5">{w.rainProbability}%</p>
                </div>
                <div>
                  <p className="text-[#999] dark:text-[#64748b]">Wind</p>
                  <p className="font-semibold text-[#333] dark:text-white mt-0.5">{w.windSpeed}</p>
                </div>
                <div>
                  <p className="text-[#999] dark:text-[#64748b]">Humidity</p>
                  <p className="font-semibold text-[#333] dark:text-white mt-0.5">{w.humidity}%</p>
                </div>
              </div>

              {/* REPLAN TRIGGER IF DISRUPTION */}
              {isRainy && (
                <div className="pt-2">
                  <button
                    type="button"
                    disabled={replanningDay === w.day}
                    onClick={() => handleReplanDay(w.day)}
                    className="w-full h-[44px] rounded-full bg-amber-500 text-white text-[13px] font-medium flex items-center justify-center gap-2 hover:bg-amber-600 transition shadow-xs"
                  >
                    <RefreshCw size={15} className={replanningDay === w.day ? "animate-spin" : ""} />
                    <span>{replanningDay === w.day ? "Re-optimizing..." : "Replan This Day"}</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* DISRUPTION NOTICE & REPLANNING EXPLANATION */}
      <div className="bg-white dark:bg-[#14171d] rounded-[28px] border border-[#eaeaea] dark:border-[#222731] p-8 shadow-xs space-y-6 transition-colors">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#ff573d]/10 text-[#ff573d] flex items-center justify-center shrink-0">
            <Sparkles size={24} />
          </div>
          <div className="space-y-1">
            <h3 className="text-[18px] font-bold text-[#202020] dark:text-white">
              How TravelGenie Dynamic Replanning Works
            </h3>
            <p className="text-[14px] text-[#666] dark:text-[#94a3b8] leading-relaxed">
              When weather sensors predict high rain probability or closures during scheduled outdoor visits, the replanning engine automatically finds top-rated indoor alternatives (such as museums, grand palaces, and artisanal tea rooms).
              It re-verifies opening hours, re-calculates transit duration, and maintains your overall budget constraint with zero disruption.
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-[#f0f0f0] dark:border-[#222731] flex justify-end">
          <button
            type="button"
            onClick={() => navigate(`/trips/${tripId}`)}
            className="h-[46px] px-6 rounded-full bg-[#ff573d] text-white text-[14px] font-medium flex items-center gap-2 hover:bg-[#f44d33] transition shadow-xs"
          >
            <span>Return to Itinerary</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default TripWeatherPage;
