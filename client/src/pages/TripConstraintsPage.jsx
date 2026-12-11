import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Clock,
  Footprints,
  Bus,
  Utensils,
  Accessibility,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import API from "../services/api";
import { getTripDraft, saveTripDraft } from "../services/tripDraftStorage";

function TripConstraintsPage() {
  const navigate = useNavigate();

  // Load constraints from persistent draft
  const [constraints, setConstraints] = useState(() => {
    const draft = getTripDraft();
    return draft.constraints;
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const updateConstraints = (newConstraints) => {
    setConstraints(newConstraints);
    saveTripDraft({ constraints: newConstraints });
  };

  const toggleTransport = (mode) => {
    const current = constraints.transport || [];
    let updated;
    if (current.includes(mode)) {
      if (current.length === 1) return; // Keep at least one
      updated = current.filter((m) => m !== mode);
    } else {
      updated = [...current, mode];
    }
    updateConstraints({ ...constraints, transport: updated });
  };

  const toggleDietary = (item) => {
    const current = constraints.dietary || [];
    let updated;
    if (current.includes(item)) {
      updated = current.filter((d) => d !== item);
    } else {
      updated = [...current, item];
    }
    updateConstraints({ ...constraints, dietary: updated });
  };

  const handleGenerate = async () => {
    try {
      setLoading(true);
      setError("");

      const draft = getTripDraft();
      const destination = (draft.destination || "").trim();
      if (!destination) {
        setError("Destination is missing. Please return to Step 1 and enter your destination.");
        setLoading(false);
        return;
      }

      const now = new Date();
      const defaultStart = new Date(now.getTime() + 86400000 * 7).toISOString().split("T")[0];
      const defaultEnd = new Date(now.getTime() + 86400000 * 11).toISOString().split("T")[0];

      const startDate = draft.startDate || defaultStart;
      const endDate = draft.endDate || defaultEnd;
      const step2 = draft.understoodPreferences || {};

      const mergedPreferences = {
        pace: step2.pace || "balanced",
        interests: step2.interests && step2.interests.length > 0 ? step2.interests : ["sightseeing", "food"],
        walkingTolerance: constraints.walkingTolerance || "medium",
        transportPreferences: constraints.transport || ["Walking", "Public Transport"],
        dietaryPreferences: constraints.dietary || [],
        accessibilityNeeds: constraints.accessibility || [],
        maxDailyHours: constraints.maxDailyHours || 8,
        mustVisit: constraints.mustVisit ? constraints.mustVisit.split(",").map((s) => s.trim()).filter(Boolean) : [],
        avoid: constraints.avoid ? constraints.avoid.split(",").map((s) => s.trim()).filter(Boolean) : (step2.avoid || []),
        naturalLanguagePrompt: draft.promptText || "",
      };

      // Save complete merged draft state
      saveTripDraft({ constraints, mergedPreferences });

      // 1. Create Trip in backend
      const res = await API.post("/trips", {
        title: `${destination} Adventure`,
        destination,
        startDate,
        endDate,
        travelers: draft.travelers || 2,
        budget: draft.budget || 20000,
        travelStyle: draft.travelStyle || "Balanced",
        preferences: mergedPreferences,
      });

      const newTrip = res.data.trip;

      // Keep draft intact with newly created tripId in case generation pauses or needs retry
      saveTripDraft({ tripId: newTrip._id });

      // Forward to animated generating screen
      navigate(`/trips/${newTrip._id}/generating`);
    } catch (err) {
      console.error("Trip creation error:", err);
      setError(
        err.response?.data?.message || "Failed to create trip. Please ensure backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[900px] mx-auto py-4 space-y-8 pb-16">
      {/* STEP PROGRESS INDICATOR */}
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-2 text-emerald-600">
          <span className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center font-bold text-[14px]">
            ✓
          </span>
          <span className="text-[15px] font-medium">Trip Basics</span>
        </div>
        <div className="flex-1 h-[2px] bg-emerald-500 mx-4" />
        <div className="flex items-center gap-2 text-emerald-600">
          <span className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center font-bold text-[14px]">
            ✓
          </span>
          <span className="text-[15px] font-medium">AI Preferences</span>
        </div>
        <div className="flex-1 h-[2px] bg-[#ff573d] mx-4" />
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-full bg-[#ff573d] text-white flex items-center justify-center font-bold text-[14px]">
            3
          </span>
          <span className="font-semibold text-[#202020] text-[15px]">Constraints</span>
        </div>
      </div>

      {/* CARD */}
      <div className="bg-white dark:bg-[#14171d] rounded-[32px] border border-[#eaeaea] dark:border-[#222731] p-8 md:p-12 shadow-sm space-y-8 transition-colors">
        <div>
          <span className="text-[13px] font-bold text-[#ff573d] uppercase tracking-wider">
            Step 3 of 3
          </span>
          <h1 className="text-[32px] md:text-[38px] font-bold text-[#202020] dark:text-white tracking-[-1px] mt-1">
            Set Trip Constraints
          </h1>
          <p className="text-[#666] dark:text-[#94a3b8] text-[15px]">
            Define hard parameters to ensure every day is comfortable, accessible, and logistically sound.
          </p>
        </div>

        {error && (
          <div className="p-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-300 rounded-2xl flex items-center gap-3 text-[14px]">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-6">
          {/* WALKING TOLERANCE */}
          <div className="space-y-3">
            <label className="text-[14px] font-semibold text-[#202020] dark:text-white flex items-center gap-2">
              <Footprints size={17} className="text-[#ff573d]" />
              <span>Walking Tolerance</span>
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: "low", label: "Low", desc: "Max 3-4 km / day, frequent rest" },
                { id: "medium", label: "Medium", desc: "5-7 km / day, standard pace" },
                { id: "high", label: "High", desc: "8+ km / day, love walking tours" },
              ].map((lvl) => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => updateConstraints({ ...constraints, walkingTolerance: lvl.id })}
                  className={`p-4 rounded-2xl border text-left transition ${
                    constraints.walkingTolerance === lvl.id
                      ? "bg-[#ff573d]/10 dark:bg-[#ff573d]/15 border-[#ff573d] ring-2 ring-[#ff573d]/20"
                      : "bg-[#fafafa] dark:bg-[#181d26] border-[#e5e5e5] dark:border-[#282f3a]"
                  }`}
                >
                  <p className="text-[15px] font-bold text-[#202020] dark:text-white">{lvl.label}</p>
                  <p className="text-[12px] text-[#666] dark:text-[#94a3b8] mt-1">{lvl.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* TRANSPORT MODES */}
          <div className="space-y-3">
            <label className="text-[14px] font-semibold text-[#202020] dark:text-white flex items-center gap-2">
              <Bus size={17} className="text-[#ff573d]" />
              <span>Preferred Transport Modes</span>
            </label>
            <div className="flex flex-wrap gap-3">
              {["Walking", "Public Transport", "Taxi / Rideshare"].map((mode) => {
                const active = constraints.transport.includes(mode);
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => toggleTransport(mode)}
                    className={`px-5 py-2.5 rounded-full border text-[14px] font-medium transition ${
                      active
                        ? "bg-[#202020] dark:bg-white text-white dark:text-[#121212] border-[#202020] dark:border-white shadow-xs"
                        : "bg-[#fafafa] dark:bg-[#181d26] border-[#ddd] dark:border-[#282f3a] text-[#555] dark:text-[#cbd5e1]"
                    }`}
                  >
                    {active ? `✓ ${mode}` : `+ ${mode}`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* MAXIMUM DAILY HOURS */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-[14px] font-semibold text-[#202020] dark:text-white flex items-center gap-2">
                <Clock size={17} className="text-[#ff573d]" />
                <span>Maximum Active Hours Per Day:</span>
              </label>
              <span className="font-bold text-[#ff573d] text-[16px]">
                {constraints.maxDailyHours} Hours
              </span>
            </div>
            <input
              type="range"
              min="4"
              max="12"
              step="1"
              value={constraints.maxDailyHours}
              onChange={(e) => updateConstraints({ ...constraints, maxDailyHours: Number(e.target.value) })}
              className="w-full accent-[#ff573d]"
            />
            <div className="flex justify-between text-[12px] text-[#777] dark:text-[#94a3b8]">
              <span>4h (Relaxed)</span>
              <span>8h (Standard)</span>
              <span>12h (Packed)</span>
            </div>
          </div>

          {/* DIETARY & AVOID */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[14px] font-semibold text-[#202020] dark:text-white flex items-center gap-2">
                <Utensils size={16} className="text-[#ff573d]" />
                <span>Dietary Preferences</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {["Vegetarian", "Vegan", "Halal", "Gluten-Free"].map((diet) => {
                  const active = constraints.dietary.includes(diet);
                  return (
                    <button
                      key={diet}
                      type="button"
                      onClick={() => toggleDietary(diet)}
                      className={`text-[13px] px-3 py-1.5 rounded-full border transition ${
                        active
                          ? "bg-[#ff573d] text-white border-[#ff573d]"
                          : "bg-[#fafafa] dark:bg-[#181d26] border-[#ddd] dark:border-[#282f3a] text-[#555] dark:text-[#cbd5e1]"
                      }`}
                    >
                      {active ? `✓ ${diet}` : `+ ${diet}`}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[14px] font-semibold text-[#202020] dark:text-white">
                Places / Categories to Avoid:
              </label>
              <input
                type="text"
                value={constraints.avoid}
                onChange={(e) => updateConstraints({ ...constraints, avoid: e.target.value })}
                placeholder="e.g. crowded clubs, extreme heights"
                className="w-full h-[46px] px-4 rounded-xl bg-[#fafafa] dark:bg-[#181d26] border border-[#d5d5d5] dark:border-[#282f3a] text-[14px] text-[#202020] dark:text-white outline-none focus:border-[#ff573d]"
              />
            </div>
          </div>
        </div>

        {/* NAVIGATION BUTTONS */}
        <div className="pt-6 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              saveTripDraft({ constraints });
              navigate("/trips/new/preferences");
            }}
            className="h-[52px] px-6 rounded-full border border-[#d5d5d5] dark:border-[#282f3a] text-[#333] dark:text-white text-[15px] font-medium flex items-center gap-2 hover:bg-[#fafafa] dark:hover:bg-[#181d26] transition shadow-xs"
          >
            <ArrowLeft size={17} />
            <span>Back</span>
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={handleGenerate}
            className="h-[54px] px-9 rounded-full bg-[#ff573d] text-white text-[16px] font-medium flex items-center gap-2.5 hover:bg-[#f44d33] hover:shadow-[0_6px_20px_rgba(255,87,61,0.32)] transition disabled:opacity-60"
          >
            <Sparkles size={18} />
            <span>{loading ? "Initializing..." : "Generate Optimized Itinerary"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default TripConstraintsPage;
