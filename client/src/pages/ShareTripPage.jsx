import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Calendar,
  Clock,
  Users,
  Compass,
  MapPin,
  Sparkles,
  Share2,
  CheckCircle2,
} from "lucide-react";
import API from "../services/api";

function ShareTripPage() {
  const { shareId } = useParams();
  const navigate = useNavigate();

  const [trip, setTrip] = useState(null);
  const [itinerary, setItinerary] = useState(null);
  const [selectedDayNum, setSelectedDayNum] = useState(1);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchShared = async () => {
      try {
        setLoading(true);
        const res = await API.get(`/trips/share/${shareId}`);
        setTrip(res.data.trip);
        setItinerary(res.data.itinerary);
      } catch (err) {
        console.error("Shared trip load error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchShared();
  }, [shareId]);

  const handleCopy = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f4f4f4] flex items-center justify-center p-6 text-[#777]">
        Loading shared itinerary...
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="min-h-screen bg-[#f4f4f4] dark:bg-[#0d0f12] flex flex-col items-center justify-center p-6 space-y-4 text-center">
        <h2 className="text-[24px] font-bold text-[#202020] dark:text-white">Shared Trip Not Found</h2>
        <p className="text-[14px] text-[#777] dark:text-[#94a3b8]">This link may be invalid or has expired.</p>
        <Link
          to="/"
          className="h-[44px] px-6 rounded-full bg-[#ff573d] text-white text-[14px] font-medium flex items-center justify-center"
        >
          Return to TravelGenie
        </Link>
      </div>
    );
  }

  const activeDay = itinerary?.days?.find((d) => d.dayNumber === selectedDayNum) || itinerary?.days?.[0];

  return (
    <div className="min-h-screen bg-[#f4f4f4] pb-20">
      {/* PUBLIC NAVBAR */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-[#eaeaea]">
        <div className="max-w-[1200px] mx-auto px-6 h-18 flex items-center justify-between">
          <Link
            to="/"
            className="text-[24px] font-semibold tracking-[-0.5px] text-[#202020]"
          >
            Travel<span className="font-normal text-[#ff573d]">Genie</span>
          </Link>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleCopy}
              className="h-[40px] px-4 rounded-full border border-[#eaeaea] text-[13px] font-medium flex items-center gap-1.5 hover:bg-[#fafafa]"
            >
              <Share2 size={15} />
              <span>{copied ? "Copied Link!" : "Share"}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate("/trips/new")}
              className="h-[40px] px-5 rounded-full bg-[#ff573d] text-white text-[13px] font-medium hover:bg-[#f44d33] transition"
            >
              Plan a Trip Like This
            </button>
          </div>
        </div>
      </header>

      {/* TRIP CONTENT */}
      <div className="max-w-[1100px] mx-auto px-6 pt-8 space-y-8">
        {/* BANNER */}
        <div className="relative rounded-[32px] overflow-hidden bg-white border border-[#eaeaea] shadow-sm">
          <div className="relative h-[220px] md:h-[280px]">
            <img
              src={trip.destinationImage}
              alt={trip.destination}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

            <div className="absolute bottom-6 left-6 md:left-8 text-white z-10 space-y-1">
              <span className="text-[12px] font-bold uppercase tracking-wider bg-[#ff573d] px-3 py-1 rounded-full">
                Public Itinerary
              </span>
              <h1 className="text-[32px] md:text-[44px] font-bold tracking-[-1px]">
                {trip.destination} Journey
              </h1>
              <p className="text-white/90 text-[14px] flex items-center gap-3">
                <span>{trip.durationDays} Days</span>
                <span>•</span>
                <span>{trip.travelers} Travelers</span>
                <span>•</span>
                <span>{trip.travelStyle} Style</span>
              </p>
            </div>
          </div>
        </div>

        {/* DAY TABS */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {(itinerary?.days || []).map((day) => (
            <button
              key={day.dayNumber}
              type="button"
              onClick={() => setSelectedDayNum(day.dayNumber)}
              className={`px-5 py-2.5 rounded-full text-[14px] font-bold transition shrink-0 ${
                selectedDayNum === day.dayNumber
                  ? "bg-[#ff573d] text-white shadow-xs"
                  : "bg-white text-[#666] border border-[#eaeaea]"
              }`}
            >
              Day {day.dayNumber}
            </button>
          ))}
        </div>

        {/* DAY TIMELINE */}
        {activeDay && (
          <div className="space-y-4">
            <div className="bg-white dark:bg-[#14171d] p-6 rounded-[26px] border border-[#eaeaea] dark:border-[#222731]">
              <span className="text-[12px] font-bold text-[#ff573d] uppercase tracking-wider">
                Day {activeDay.dayNumber}
              </span>
              <h2 className="text-[22px] font-bold text-[#202020] dark:text-white mt-0.5">
                {activeDay.title}
              </h2>
            </div>

            <div className="space-y-3">
              {(activeDay.items || []).map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-[24px] border border-[#eaeaea] p-5 flex items-center gap-4 shadow-2xs"
                >
                  <div className="w-16 h-16 rounded-2xl bg-[#fafafa] border border-[#eee] flex flex-col items-center justify-center shrink-0">
                    <span className="text-[14px] font-bold text-[#ff573d]">{item.startTime}</span>
                    <span className="text-[11px] text-[#888]">to {item.endTime}</span>
                  </div>

                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-16 h-16 rounded-2xl object-cover shrink-0 hidden sm:block"
                    />
                  )}

                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-[16px] font-bold text-[#202020] truncate">{item.name}</h3>
                      <span className="text-[11px] px-2 py-0.5 rounded-md bg-[#f4f4f4] text-[#666]">
                        {item.category}
                      </span>
                    </div>
                    {item.whyRecommended && (
                      <p className="text-[12px] text-[#777] line-clamp-1">{item.whyRecommended}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ShareTripPage;
