import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  MapPin,
  Calendar,
  Users,
  DollarSign,
  Compass,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { getTripDraft, saveTripDraft } from "../services/tripDraftStorage";

function CreateTripPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Initialize from persistent draft or query param
  const [formData, setFormData] = useState(() => {
    const draft = getTripDraft();
    const queryDest = searchParams.get("destination");
    return {
      destination: queryDest || draft.destination || "",
      startDate: draft.startDate,
      endDate: draft.endDate,
      travelers: draft.travelers || 2,
      budget: draft.budget || 20000,
      travelStyle: draft.travelStyle || "Balanced",
    };
  });

  // Keep draft updated when destination query param changes
  useEffect(() => {
    const queryDest = searchParams.get("destination");
    if (queryDest && queryDest !== formData.destination) {
      setFormData((prev) => ({ ...prev, destination: queryDest }));
      saveTripDraft({ destination: queryDest });
    }
  }, [searchParams]);

  const popularDestinations = [
    "Paris",
    "Goa",
    "Manali",
    "Jaipur",
    "Bali",
    "Tokyo",
    "Kashmir",
    "Dubai",
  ];

  const travelStyles = [
    { label: "Relaxed", desc: "Leisurely pace, scenic cafes, minimal rush" },
    { label: "Balanced", desc: "A mix of top landmarks and downtime" },
    { label: "Packed", desc: "See as much as humanly possible each day" },
    { label: "Adventure", desc: "Outdoor activities, hikes, and thrills" },
    { label: "Luxury", desc: "High-end dining, private transit, premium stays" },
    { label: "Budget", desc: "Cost-effective sights, transit, and food" },
  ];

  const handleNext = (e) => {
    e.preventDefault();
    const destTrimmed = (formData.destination || "").trim();
    if (!destTrimmed) {
      alert("Please enter a destination to proceed.");
      return;
    }
    // Save wizard step 1 data into persistent draft and legacy sessionStorage
    const step1Data = {
      ...formData,
      destination: destTrimmed,
      travelers: Number(formData.travelers) || 1,
      budget: Number(formData.budget) || 20000,
    };
    saveTripDraft(step1Data);
    sessionStorage.setItem("tripWizardStep1", JSON.stringify(step1Data));
    navigate("/trips/new/preferences");
  };

  return (
    <div className="max-w-[900px] mx-auto py-4 space-y-8 pb-16">
      {/* STEP PROGRESS INDICATOR */}
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-full bg-[#ff573d] text-white flex items-center justify-center font-bold text-[14px]">
            1
          </span>
          <span className="font-semibold text-[#202020] text-[15px]">Trip Basics</span>
        </div>
        <div className="flex-1 h-[2px] bg-[#e0e0e0] mx-4" />
        <div className="flex items-center gap-2 text-[#999]">
          <span className="w-8 h-8 rounded-full bg-[#eee] flex items-center justify-center font-bold text-[14px]">
            2
          </span>
          <span className="text-[15px]">AI Preferences</span>
        </div>
        <div className="flex-1 h-[2px] bg-[#e0e0e0] mx-4" />
        <div className="flex items-center gap-2 text-[#999]">
          <span className="w-8 h-8 rounded-full bg-[#eee] flex items-center justify-center font-bold text-[14px]">
            3
          </span>
          <span className="text-[15px]">Constraints</span>
        </div>
      </div>

      {/* CARD */}
      <div className="bg-white dark:bg-[#14171d] rounded-[32px] border border-[#eaeaea] dark:border-[#222731] p-8 md:p-12 shadow-sm space-y-8 transition-colors">
        <div>
          <span className="text-[13px] font-bold text-[#ff573d] uppercase tracking-wider">
            Step 1 of 3
          </span>
          <h1 className="text-[32px] md:text-[38px] font-bold text-[#202020] dark:text-white tracking-[-1px] mt-1">
            Plan Your Next Trip
          </h1>
          <p className="text-[#666] dark:text-[#94a3b8] text-[15px]">
            Where are you going, when are you traveling, and what is your overall style?
          </p>
        </div>

        <form onSubmit={handleNext} className="space-y-6">
          {/* DESTINATION */}
          <div className="space-y-2.5">
            <label className="text-[14px] font-semibold text-[#202020] dark:text-white flex items-center gap-2">
              <MapPin size={16} className="text-[#ff573d]" />
              <span>Destination</span>
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={formData.destination}
                onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                placeholder="e.g. Paris, Goa, Bali, Tokyo..."
                className="w-full h-[54px] px-5 rounded-2xl bg-[#fafafa] dark:bg-[#181d26] border border-[#d5d5d5] dark:border-[#282f3a] text-[16px] text-[#202020] dark:text-white outline-none focus:border-[#ff573d] focus:bg-white dark:focus:bg-[#181d26] transition"
              />
            </div>

            {/* QUICK PRESET CHIPS */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[12px] text-[#777] dark:text-[#94a3b8]">Popular:</span>
              {popularDestinations.map((dest) => (
                <button
                  key={dest}
                  type="button"
                  onClick={() => setFormData({ ...formData, destination: dest })}
                  className={`text-[12px] px-3 py-1 rounded-full border transition ${formData.destination.toLowerCase() === dest.toLowerCase()
                      ? "bg-[#ff573d] text-white border-[#ff573d]"
                      : "bg-[#f8f8f8] dark:bg-[#181d26] border-[#e2e2e2] dark:border-[#282f3a] text-[#555] dark:text-[#cbd5e1] hover:border-[#ff573d]"
                    }`}
                >
                  {dest}
                </button>
              ))}
            </div>
          </div>

          {/* DATES */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[14px] font-semibold text-[#202020] dark:text-white flex items-center gap-2">
                <Calendar size={16} className="text-[#ff573d]" />
                <span>Start Date</span>
              </label>
              <input
                type="date"
                required
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="w-full h-[52px] px-4 rounded-2xl bg-[#fafafa] dark:bg-[#181d26] border border-[#d5d5d5] dark:border-[#282f3a] text-[15px] text-[#202020] dark:text-white outline-none focus:border-[#ff573d] focus:bg-white dark:focus:bg-[#181d26] transition"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[14px] font-semibold text-[#202020] dark:text-white flex items-center gap-2">
                <Calendar size={16} className="text-[#ff573d]" />
                <span>End Date</span>
              </label>
              <input
                type="date"
                required
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className="w-full h-[52px] px-4 rounded-2xl bg-[#fafafa] dark:bg-[#181d26] border border-[#d5d5d5] dark:border-[#282f3a] text-[15px] text-[#202020] dark:text-white outline-none focus:border-[#ff573d] focus:bg-white dark:focus:bg-[#181d26] transition"
              />
            </div>
          </div>

          {/* TRAVELERS & BUDGET */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[14px] font-semibold text-[#202020] dark:text-white flex items-center gap-2">
                <Users size={16} className="text-[#ff573d]" />
                <span>Number of Travelers</span>
              </label>
              <input
                type="number"
                required
                min="1"
                max="20"
                value={formData.travelers ?? ""}
                onChange={(e) => setFormData({ ...formData, travelers: e.target.value })}
                className="w-full h-[52px] px-4 rounded-2xl bg-[#fafafa] dark:bg-[#181d26] border border-[#d5d5d5] dark:border-[#282f3a] text-[15px] text-[#202020] dark:text-white outline-none focus:border-[#ff573d] focus:bg-white dark:focus:bg-[#181d26] transition"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[14px] font-semibold text-[#202020] dark:text-white flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <DollarSign size={16} className="text-[#ff573d]" />
                  <span>On-Trip Budget (INR)</span>
                </span>
                <span className="text-[11px] font-normal text-[#888] dark:text-[#94a3b8]">
                  Travelling & Dining (Excludes stay)
                </span>
              </label>
              <input
                type="number"
                required
                step="1"
                min="100"
                placeholder="Enter budget (e.g. 1500)"
                value={formData.budget ?? ""}
                onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                className="w-full h-[52px] px-4 rounded-2xl bg-[#fafafa] dark:bg-[#181d26] border border-[#d5d5d5] dark:border-[#282f3a] text-[15px] text-[#202020] dark:text-white outline-none focus:border-[#ff573d] focus:bg-white dark:focus:bg-[#181d26] transition"
              />
            </div>
          </div>

          {/* TRAVEL STYLE */}
          <div className="space-y-3 pt-2">
            <label className="text-[14px] font-semibold text-[#202020] dark:text-white flex items-center gap-2">
              <Compass size={16} className="text-[#ff573d]" />
              <span>Travel Style</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {travelStyles.map((style) => (
                <div
                  key={style.label}
                  onClick={() => setFormData({ ...formData, travelStyle: style.label })}
                  className={`cursor-pointer p-4 rounded-2xl border transition ${formData.travelStyle === style.label
                      ? "bg-[#ff573d]/10 dark:bg-[#ff573d]/15 border-[#ff573d] ring-2 ring-[#ff573d]/20"
                      : "bg-[#fafafa] dark:bg-[#181d26] border-[#e5e5e5] dark:border-[#282f3a] hover:border-[#ccc] dark:hover:border-[#3b4354]"
                    }`}
                >
                  <h4 className="text-[15px] font-bold text-[#202020] dark:text-white">{style.label}</h4>
                  <p className="text-[12px] text-[#666] dark:text-[#94a3b8] mt-1">{style.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* SUBMIT */}
          <div className="pt-6">
            <button
              type="submit"
              className="w-full h-[56px] rounded-full bg-[#ff573d] text-white text-[16px] font-medium flex items-center justify-center gap-2 hover:bg-[#f44d33] hover:shadow-[0_6px_20px_rgba(255,87,61,0.28)] transition"
            >
              <span>Continue to AI Preferences</span>
              <ArrowRight size={18} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateTripPage;
