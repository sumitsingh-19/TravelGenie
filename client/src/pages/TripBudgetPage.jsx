import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  DollarSign,
  TrendingDown,
  Sparkles,
  CheckCircle,
  PieChart,
  Lightbulb,
  Building2,
  ArrowRight,
} from "lucide-react";
import API from "../services/api";

function TripBudgetPage() {
  const { tripId } = useParams();
  const navigate = useNavigate();

  const [trip, setTrip] = useState(null);
  const [itinerary, setItinerary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [appliedSavings, setAppliedSavings] = useState([]);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [tripRes, itinRes] = await Promise.all([
          API.get(`/trips/${tripId}`),
          API.get(`/itinerary/${tripId}`),
        ]);
        setTrip(tripRes.data.trip);
        setItinerary(itinRes.data.itinerary);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [tripId]);

  if (loading) {
    return <div className="p-16 text-center text-[#777]">Loading budget breakdown...</div>;
  }

  const budget = trip?.budget || 10000;
  let estimatedCost = itinerary?.totalEstimatedCost || 6500;
  const breakdown = itinerary?.costBreakdown || {
    food: 3200,
    transport: 1500,
    activities: 1800,
  };

  // Adjust for applied savings
  const totalSaved = appliedSavings.reduce((sum, s) => sum + s.amount, 0);
  const adjustedCost = estimatedCost - totalSaved;
  const remaining = budget - adjustedCost;

  const suggestions = [
    {
      id: "metro-transit",
      title: "Use local transit & walking instead of private taxis",
      saving: 600,
      desc: "City buses, metros, and shared autos offer fast connections at very low cost.",
    },
    {
      id: "bistro-dining",
      title: "Savor authentic street food stalls & local dhabas",
      saving: 800,
      desc: "Legendary local eateries serve the freshest regional flavors at pocket-friendly rates.",
    },
    {
      id: "museum-pass",
      title: "Focus on free public viewpoints, ghats & architectural walks",
      saving: 500,
      desc: "Public plazas, historic bazaars, and temples offer unforgettable experiences with zero ticket fees.",
    },
  ];

  const handleApplyOptimization = (sug) => {
    if (appliedSavings.some((s) => s.id === sug.id)) return;
    setAppliedSavings([...appliedSavings, sug]);
    setToastMessage(`Applied optimization: Saved ₹${sug.saving.toLocaleString()}!`);
    setTimeout(() => setToastMessage(""), 3000);
  };

  const categories = [
    { name: "Food & Dining", amount: breakdown.food || 0, color: "bg-emerald-500", desc: "Local food stalls, street eats, and authentic dining" },
    { name: "Transportation & Transit", amount: breakdown.transport || 0, color: "bg-amber-500", desc: "Local buses, metro, shared autos, and walking" },
    { name: "Activities & Sights", amount: breakdown.activities || 0, color: "bg-[#ff573d]", desc: "Monuments, heritage landmarks, and admission fees" },
  ];

  return (
    <div className="max-w-[1000px] mx-auto space-y-8 pb-16">
      {/* HEADER */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => navigate(`/trips/${tripId}`)}
            className="w-10 h-10 rounded-full bg-white dark:bg-[#14171d] border border-[#eaeaea] dark:border-[#222731] flex items-center justify-center text-[#333] dark:text-white hover:bg-[#fafafa] dark:hover:bg-[#1e232c] transition shadow-xs cursor-pointer"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-[28px] font-bold text-[#202020] dark:text-white tracking-[-0.5px]">
              On-Trip Budget Optimizer
            </h1>
            <p className="text-[14px] text-[#777] dark:text-[#94a3b8]">
              {trip?.destination} • Dedicated to travelling, dining & daily activities (Excludes accommodation)
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate(`/trips/${tripId}/hotels`)}
          className="h-[42px] px-5 rounded-full border border-blue-200 dark:border-blue-900/60 bg-blue-50/60 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 text-[13px] font-semibold flex items-center gap-2 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition cursor-pointer shrink-0"
        >
          <Building2 size={16} />
          <span>Hotels & Stays</span>
        </button>
      </div>

      {toastMessage && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 text-emerald-800 dark:text-emerald-300 text-[14px] font-medium rounded-2xl flex items-center gap-2">
          <CheckCircle size={18} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* METRIC SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white dark:bg-[#14171d] p-6 rounded-[26px] border border-[#eaeaea] dark:border-[#222731] shadow-xs space-y-1 transition-colors">
          <span className="text-[13px] text-[#777] dark:text-[#94a3b8] font-medium">Total Planned Budget</span>
          <h2 className="text-[30px] font-bold text-[#202020] dark:text-white">
            ₹{budget.toLocaleString()}
          </h2>
          <span className="text-[12px] text-[#888] dark:text-[#64748b]">On-ground dining & travel limit</span>
        </div>

        <div className="bg-white dark:bg-[#14171d] p-6 rounded-[26px] border border-[#eaeaea] dark:border-[#222731] shadow-xs space-y-1 transition-colors">
          <span className="text-[13px] text-[#777] dark:text-[#94a3b8] font-medium">Estimated On-Trip Cost</span>
          <h2 className="text-[30px] font-bold text-[#ff573d]">
            ₹{adjustedCost.toLocaleString()}
          </h2>
          {totalSaved > 0 ? (
            <span className="text-[12px] text-emerald-600 dark:text-emerald-400 font-semibold">
              ₹{totalSaved.toLocaleString()} in AI savings applied
            </span>
          ) : (
            <span className="text-[12px] text-[#888] dark:text-[#64748b]">Covers food, transit & activities</span>
          )}
        </div>

        <div className="bg-white dark:bg-[#14171d] p-6 rounded-[26px] border border-[#eaeaea] dark:border-[#222731] shadow-xs space-y-1 transition-colors">
          <span className="text-[13px] text-[#777] dark:text-[#94a3b8] font-medium">Remaining Surplus</span>
          <h2 className="text-[30px] font-bold text-emerald-600 dark:text-emerald-400">
            ₹{remaining.toLocaleString()}
          </h2>
          <span className="text-[12px] text-[#888] dark:text-[#64748b]">Buffer for leisure & treats</span>
        </div>
      </div>

      {/* HOTELS & STAYS SEPARATION BANNER */}
      <div className="p-6 rounded-[26px] bg-gradient-to-r from-blue-50 via-indigo-50 to-white dark:from-blue-950/30 dark:via-indigo-950/20 dark:to-[#14171f] border border-blue-200/80 dark:border-blue-900/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center shrink-0 mt-0.5">
            <Building2 size={24} className="text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h3 className="text-[16px] font-bold text-[#1a1a1a] dark:text-white">
              Accommodations & Hotels are Tracked Separately
            </h3>
            <p className="text-[13px] text-[#555] dark:text-[#94a3b8] mt-1 leading-relaxed max-w-[620px]">
              Your trip budget is dedicated exclusively to daily travelling and dining on the ground. Check out our curated list of top-rated hostels, boutique stays, and luxury resorts with approximate pricing and direct booking links.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate(`/trips/${tripId}/hotels`)}
          className="h-[44px] px-6 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-[13px] font-semibold flex items-center gap-1.5 shrink-0 transition shadow-sm cursor-pointer"
        >
          <span>View Hotels & Stays</span>
          <ArrowRight size={15} />
        </button>
      </div>

      {/* CATEGORY BREAKDOWN SECTION */}
      <div className="bg-white dark:bg-[#14171d] rounded-[28px] border border-[#eaeaea] dark:border-[#222731] p-8 shadow-xs space-y-6 transition-colors">
        <div className="flex items-center justify-between">
          <h3 className="text-[18px] font-bold text-[#202020] dark:text-white">
            Expense Distribution by Category
          </h3>
          <span className="text-[13px] text-[#777] dark:text-[#94a3b8]">
            Calculated across {trip?.durationDays} days
          </span>
        </div>

        <div className="space-y-4">
          {categories.map((cat) => {
            const percent = Math.min(100, Math.round((cat.amount / budget) * 100));
            return (
              <div key={cat.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-[14px]">
                  <span className="font-semibold text-[#333] dark:text-[#cbd5e1]">{cat.name}</span>
                  <span className="font-bold text-[#202020] dark:text-white">
                    ₹{cat.amount.toLocaleString()}{" "}
                    <span className="text-[12px] text-[#888] dark:text-[#64748b] font-normal">({percent}%)</span>
                  </span>
                </div>
                <div className="w-full h-3 rounded-full bg-[#f0f0f0] dark:bg-[#1e232c] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${cat.color}`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* AI BUDGET OPTIMIZATION SUGGESTIONS */}
      <div className="bg-white dark:bg-[#14171d] rounded-[28px] border border-[#eaeaea] dark:border-[#222731] p-8 shadow-xs space-y-6 transition-colors">
        <div className="flex items-center gap-2">
          <Sparkles size={22} className="text-[#ff573d]" />
          <div>
            <h3 className="text-[18px] font-bold text-[#202020] dark:text-white">
              TravelGenie Cost Saving Suggestions
            </h3>
            <p className="text-[13px] text-[#777] dark:text-[#94a3b8]">
              Smart alternatives that preserve your trip quality while lowering cost
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {suggestions.map((sug) => {
            const isApplied = appliedSavings.some((s) => s.id === sug.id);
            return (
              <div
                key={sug.id}
                className="p-5 rounded-2xl border border-[#eee] dark:border-[#222731] bg-[#fafafa] dark:bg-[#1e232c] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="text-[15px] font-bold text-[#202020] dark:text-white">{sug.title}</h4>
                    <span className="text-[12px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300">
                      Save ₹{sug.saving.toLocaleString()}
                    </span>
                  </div>
                  <p className="text-[13px] text-[#666] dark:text-[#94a3b8]">{sug.desc}</p>
                </div>

                <button
                  type="button"
                  disabled={isApplied}
                  onClick={() => handleApplyOptimization(sug)}
                  className={`h-[42px] px-6 rounded-full text-[13px] font-medium transition shrink-0 ${
                    isApplied
                      ? "bg-emerald-600 text-white cursor-default"
                      : "bg-[#202020] dark:bg-white text-white dark:text-[#121212] hover:bg-[#ff573d] dark:hover:bg-[#ff573d] dark:hover:text-white"
                  }`}
                >
                  {isApplied ? "Applied ✓" : "Apply Optimization"}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default TripBudgetPage;
