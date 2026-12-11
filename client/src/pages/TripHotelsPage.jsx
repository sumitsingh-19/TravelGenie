import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  Star,
  MapPin,
  ExternalLink,
  Wifi,
  Coffee,
  Check,
  Calendar,
  Sparkles,
  DollarSign,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import API from "../services/api";

function TripHotelsPage() {
  const { tripId } = useParams();
  const navigate = useNavigate();

  const [trip, setTrip] = useState(null);
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTier, setSelectedTier] = useState("all");

  useEffect(() => {
    const fetchHotels = async () => {
      try {
        setLoading(true);
        const [tripRes, hotelsRes] = await Promise.all([
          API.get(`/trips/${tripId}`),
          API.get(`/itinerary/${tripId}/hotels`),
        ]);
        setTrip(tripRes.data.trip);
        setHotels(hotelsRes.data.hotels || []);
      } catch (err) {
        console.error("Fetch hotels error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchHotels();
  }, [tripId]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-8 space-y-3">
        <div className="w-12 h-12 rounded-full border-3 border-[#ff573d] border-t-transparent animate-spin" />
        <p className="text-[15px] font-medium text-[#666] dark:text-[#94a3b8]">
          Curating handpicked hotels & stays for your trip...
        </p>
      </div>
    );
  }

  const destination = trip?.destination || "Destination";
  const durationDays = trip?.durationDays || 3;
  const nights = Math.max(1, durationDays - 1);

  const filteredHotels = hotels.filter((h) => {
    if (selectedTier === "all") return true;
    return h.tier?.toLowerCase() === selectedTier.toLowerCase();
  });

  return (
    <div className="max-w-[1140px] mx-auto space-y-8 pb-20 px-4 sm:px-6">
      {/* TOP BREADCRUMBS & NAVIGATION */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(`/trips/${tripId}`)}
            className="w-10 h-10 rounded-full bg-white dark:bg-[#14171f] border border-[#eaeaea] dark:border-[#222731] flex items-center justify-center text-[#333] dark:text-white hover:bg-[#fafafa] dark:hover:bg-[#1e232c] transition shadow-xs cursor-pointer"
            title="Back to Itinerary"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-bold text-[#ff573d] uppercase tracking-wider bg-[#ff573d]/10 px-2.5 py-0.5 rounded-full">
                Accommodations
              </span>
              <span className="text-[12px] text-[#777] dark:text-[#94a3b8]">
                {nights} Night{nights === 1 ? "" : "s"} Stay
              </span>
            </div>
            <h1 className="text-[26px] sm:text-[32px] font-extrabold text-[#1a1a1a] dark:text-white tracking-tight">
              Best Hotels & Stays in {destination}
            </h1>
          </div>
        </div>

        {/* TOOLBAR SHORTCUTS */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate(`/trips/${tripId}`)}
            className="h-[40px] px-4 rounded-full border border-[#eaeaea] dark:border-[#2d3748] text-[#333] dark:text-[#cbd5e1] text-[13px] font-medium hover:bg-[#fafafa] dark:hover:bg-[#1a1f2c] transition"
          >
            View Itinerary
          </button>
          <button
            type="button"
            onClick={() => navigate(`/trips/${tripId}/budget`)}
            className="h-[40px] px-4 rounded-full border border-[#eaeaea] dark:border-[#2d3748] text-[#333] dark:text-[#cbd5e1] text-[13px] font-medium flex items-center gap-1.5 hover:bg-[#fafafa] dark:hover:bg-[#1a1f2c] transition"
          >
            <DollarSign size={15} className="text-[#ff573d]" />
            <span>On-Trip Budget</span>
          </button>
        </div>
      </div>

      {/* EXPLANATORY CALLOUT */}
      <div className="p-5 rounded-[22px] bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/20 border border-blue-200/80 dark:border-blue-900/40 flex items-start gap-3.5">
        <Building2 size={22} className="text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
        <div className="text-[13px] leading-relaxed text-blue-950 dark:text-blue-200">
          <span className="font-bold">Independent Stay Booking:</span> Hotel and accommodation expenses are kept separate from your daily on-trip travelling & dining budget. Browse handpicked stays below and click <span className="font-semibold">"Book on Website"</span> to reserve directly with the property or official booking portal.
        </div>
      </div>

      {/* TIER FILTER PILLS */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { id: "all", label: "All Accommodations" },
          { id: "budget", label: "Budget & Hostels (Under ₹1,500)" },
          { id: "comfort", label: "Comfort & Boutique (₹1,500 – ₹5,000)" },
          { id: "luxury", label: "Luxury & Resorts (₹5,000+)" },
        ].map((pill) => (
          <button
            key={pill.id}
            type="button"
            onClick={() => setSelectedTier(pill.id)}
            className={`px-4 py-2.5 rounded-full text-[13px] font-semibold transition shrink-0 cursor-pointer ${
              selectedTier === pill.id
                ? "bg-[#ff573d] text-white shadow-[0_4px_14px_rgba(255,87,61,0.28)]"
                : "bg-white dark:bg-[#14171f] text-[#666] dark:text-[#cbd5e1] border border-[#eaeaea] dark:border-[#262c38] hover:bg-[#fafafa] dark:hover:bg-[#1a1f29]"
            }`}
          >
            {pill.label}
          </button>
        ))}
      </div>

      {/* HOTELS GRID */}
      {filteredHotels.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-[#14171f] rounded-[24px] border border-[#eaeaea] dark:border-[#222731]">
          <Building2 size={36} className="mx-auto text-[#999] mb-2" />
          <h3 className="text-[16px] font-bold text-[#202020] dark:text-white">No properties found</h3>
          <p className="text-[13px] text-[#666] dark:text-[#94a3b8] mt-1">
            Try switching to another tier filter above.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredHotels.map((hotel) => {
            const totalPrice = hotel.approxPricePerNight * nights;
            return (
              <div
                key={hotel.id}
                className="bg-white dark:bg-[#131722] rounded-[26px] border border-[#e5e7eb] dark:border-[#222938] overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between group"
              >
                {/* HOTEL IMAGE & BADGES */}
                <div>
                  <div className="relative h-[220px] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                    <img
                      src={hotel.image}
                      alt={hotel.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

                    {/* TIER BADGE */}
                    <span className="absolute top-4 left-4 px-3 py-1 rounded-full text-[11px] font-bold text-white bg-black/60 backdrop-blur-md border border-white/20">
                      {hotel.tierBadge || hotel.tier}
                    </span>

                    {/* RATING BADGE */}
                    <div className="absolute top-4 right-4 px-2.5 py-1 rounded-full bg-white/95 dark:bg-[#14171f]/95 backdrop-blur-md flex items-center gap-1 text-[12px] font-bold text-[#202020] dark:text-white shadow-xs">
                      <Star size={13} className="text-amber-500 fill-amber-500" />
                      <span>{hotel.rating}</span>
                      <span className="text-[11px] font-normal text-[#777] dark:text-[#94a3b8]">
                        ({hotel.reviewsCount})
                      </span>
                    </div>

                    {/* LOCATION CHIP */}
                    <div className="absolute bottom-3 left-4 right-4 flex items-center gap-1.5 text-white text-[12px] font-medium drop-shadow-sm truncate">
                      <MapPin size={14} className="shrink-0 text-[#ff573d]" />
                      <span className="truncate">{hotel.location}</span>
                    </div>
                  </div>

                  {/* HOTEL DETAILS BODY */}
                  <div className="p-6 space-y-4">
                    <div>
                      <h3 className="text-[19px] font-bold text-[#1a1a1a] dark:text-white tracking-tight leading-snug">
                        {hotel.name}
                      </h3>
                      <p className="text-[13px] text-[#666] dark:text-[#94a3b8] mt-1.5 line-clamp-2 leading-relaxed">
                        {hotel.description}
                      </p>
                    </div>

                    {/* AMENITIES */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {(hotel.amenities || []).slice(0, 4).map((amenity) => (
                        <span
                          key={amenity}
                          className="px-2.5 py-1 rounded-lg bg-[#f4f5f7] dark:bg-[#1c2230] text-[11px] font-medium text-[#555] dark:text-[#cbd5e1]"
                        >
                          ✓ {amenity}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* FOOTER: PRICE & DIRECT BOOKING ACTION */}
                <div className="p-6 pt-4 border-t border-[#f0f2f5] dark:border-[#202736] flex items-center justify-between gap-4 bg-[#fafbfc] dark:bg-[#151926]/50">
                  <div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-[20px] sm:text-[22px] font-extrabold text-[#202020] dark:text-white tracking-tight">
                        ₹{hotel.approxPricePerNight.toLocaleString("en-IN")}
                      </span>
                      <span className="text-[12px] font-normal text-[#777] dark:text-[#94a3b8]">
                        / night
                      </span>
                    </div>
                    <span className="text-[11px] text-[#888] dark:text-[#64748b]">
                      approx ₹{totalPrice.toLocaleString("en-IN")} for {nights} night{nights === 1 ? "" : "s"}
                    </span>
                  </div>

                  <a
                    href={hotel.bookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-[44px] px-5 rounded-full bg-[#ff573d] hover:bg-[#f44d33] text-white text-[13px] font-semibold flex items-center gap-1.5 shadow-[0_4px_14px_rgba(255,87,61,0.25)] hover:shadow-[0_6px_18px_rgba(255,87,61,0.35)] transition cursor-pointer shrink-0"
                  >
                    <span>Book on Website</span>
                    <ExternalLink size={14} />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* FOOTER ADVISORY */}
      <div className="text-center pt-4 text-[12px] text-[#888] dark:text-[#64748b] leading-relaxed max-w-[700px] mx-auto">
        Rates are estimated approximate averages based on seasonal double-occupancy. Clicking "Book on Website" redirects directly to the hotel or verified booking provider.
      </div>
    </div>
  );
}

export default TripHotelsPage;
