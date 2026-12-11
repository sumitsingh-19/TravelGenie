import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Edit3,
  Check,
  Plus,
  X,
} from "lucide-react";
import API from "../services/api";
import { getTripDraft, saveTripDraft } from "../services/tripDraftStorage";

function TripPreferencesPage() {
  const navigate = useNavigate();

  // Load from persistent draft
  const [promptText, setPromptText] = useState(() => {
    const draft = getTripDraft();
    return (
      draft.promptText ||
      "I want a relaxing trip with scenic landmarks, delicious local cuisine, and photography. I don't want too much walking."
    );
  });
  const [analyzing, setAnalyzing] = useState(false);
  const [understoodPreferences, setUnderstoodPreferences] = useState(() => {
    const draft = getTripDraft();
    return draft.understoodPreferences || null;
  });
  const [isEditing, setIsEditing] = useState(false);

  // Sync draft when promptText changes
  const handlePromptChange = (val) => {
    setPromptText(val);
    saveTripDraft({ promptText: val });
  };

  const handleAnalyze = async () => {
    if (!promptText.trim()) return;

    try {
      setAnalyzing(true);
      const res = await API.post("/preferences/parse", { prompt: promptText });
      const parsed = res.data.preferences;
      setUnderstoodPreferences(parsed);
      saveTripDraft({ promptText, understoodPreferences: parsed });
      sessionStorage.setItem("tripWizardStep2", JSON.stringify(parsed));
      setIsEditing(false);
      return parsed;
    } catch (err) {
      console.error("Analysis error:", err);
      // Resilient Fallback
      const fallback = {
        pace: "relaxed",
        interests: ["sightseeing", "food", "photography"],
        walkingTolerance: "low",
        dietaryPreferences: [],
        accessibilityNeeds: [],
        avoid: [],
      };
      setUnderstoodPreferences(fallback);
      saveTripDraft({ promptText, understoodPreferences: fallback });
      sessionStorage.setItem("tripWizardStep2", JSON.stringify(fallback));
      return fallback;
    } finally {
      setAnalyzing(false);
    }
  };

  const handleToggleInterest = (interest) => {
    if (!understoodPreferences) return;
    const current = understoodPreferences.interests || [];
    const exists = current.includes(interest);
    const updated = exists
      ? current.filter((i) => i !== interest)
      : [...current, interest];

    const newPrefs = { ...understoodPreferences, interests: updated };
    setUnderstoodPreferences(newPrefs);
    saveTripDraft({ understoodPreferences: newPrefs });
    sessionStorage.setItem("tripWizardStep2", JSON.stringify(newPrefs));
  };

  const allAvailableInterests = [
    "sightseeing",
    "food",
    "photography",
    "history",
    "art & museums",
    "beaches",
    "nature & hiking",
    "nightlife",
    "shopping",
    "relaxation",
  ];

  const handleNext = async () => {
    if (!understoodPreferences) {
      await handleAnalyze();
    } else {
      saveTripDraft({ promptText, understoodPreferences });
      sessionStorage.setItem("tripWizardStep2", JSON.stringify(understoodPreferences));
    }
    navigate("/trips/new/constraints");
  };

  const handleBack = () => {
    saveTripDraft({ promptText, understoodPreferences });
    navigate("/trips/new");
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
        <div className="flex-1 h-[2px] bg-[#ff573d] mx-4" />
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-full bg-[#ff573d] text-white flex items-center justify-center font-bold text-[14px]">
            2
          </span>
          <span className="font-semibold text-[#202020] text-[15px]">AI Preferences</span>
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
            Step 2 of 3
          </span>
          <h1 className="text-[32px] md:text-[38px] font-bold text-[#202020] dark:text-white tracking-[-1px] mt-1">
            What kind of trip do you want?
          </h1>
          <p className="text-[#666] dark:text-[#94a3b8] text-[15px]">
            Describe your ideal vacation in natural language. TravelGenie's AI parser will translate your desires into structured itinerary logic.
          </p>
        </div>

        {/* PROMPT TEXTAREA */}
        <div className="space-y-3">
          <label className="text-[14px] font-semibold text-[#202020] dark:text-white">
            Describe your travel style, pace, and interests naturally:
          </label>
          <textarea
            rows={4}
            value={promptText}
            onChange={(e) => handlePromptChange(e.target.value)}
            placeholder="e.g. I want a relaxing trip with beaches, good seafood and photography. I don't want too much walking..."
            className="w-full p-4 rounded-2xl bg-[#fafafa] dark:bg-[#181d26] border border-[#d5d5d5] dark:border-[#282f3a] text-[15px] text-[#202020] dark:text-white outline-none focus:border-[#ff573d] focus:bg-white dark:focus:bg-[#181d26] transition"
          />

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={analyzing}
              className="h-[46px] px-6 rounded-full bg-[#ff573d] text-white text-[14px] font-medium flex items-center gap-2 hover:bg-[#f44d33] transition disabled:opacity-60 shadow-xs"
            >
              <Sparkles size={16} />
              <span>{analyzing ? "Analyzing Preferences..." : "Analyze My Preferences"}</span>
            </button>
          </div>
        </div>

        {/* AI UNDERSTANDING SECTION */}
        {understoodPreferences && (
          <div className="rounded-[24px] bg-[#fffaf8] dark:bg-[#1f1b18] border border-[#ffeedd] dark:border-[#382d24] p-6 space-y-5 animate-in fade-in duration-300">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#202020] dark:text-white font-bold text-[17px]">
                <CheckCircle2 size={20} className="text-[#ff573d]" />
                <span>Here's what we understood:</span>
              </div>
              <button
                type="button"
                onClick={() => setIsEditing(!isEditing)}
                className="text-[13px] font-semibold text-[#ff573d] hover:underline flex items-center gap-1"
              >
                <Edit3 size={14} />
                <span>{isEditing ? "Done Editing" : "Edit Preferences"}</span>
              </button>
            </div>

            {/* EXTRACTED BADGES */}
            <div className="flex flex-wrap gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white dark:bg-[#28211b] border border-[#ffcfbe] dark:border-[#4d3627] text-[13px] font-medium text-[#202020] dark:text-white">
                ✓ {understoodPreferences.pace} pace
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white dark:bg-[#28211b] border border-[#ffcfbe] dark:border-[#4d3627] text-[13px] font-medium text-[#202020] dark:text-white">
                ✓ {understoodPreferences.walkingTolerance} walking tolerance
              </span>
              {(understoodPreferences.interests || []).map((interest) => (
                <span
                  key={interest}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white dark:bg-[#28211b] border border-[#ffcfbe] dark:border-[#4d3627] text-[13px] font-medium text-[#202020] dark:text-white"
                >
                  ✓ {interest}
                </span>
              ))}
            </div>

            {/* EDITABLE CHECKLIST */}
            {isEditing && (
              <div className="pt-4 border-t border-[#ffeedd] dark:border-[#382d24] space-y-3">
                <p className="text-[13px] font-semibold text-[#555] dark:text-[#cbd5e1]">
                  Toggle or add interests:
                </p>
                <div className="flex flex-wrap gap-2">
                  {allAvailableInterests.map((item) => {
                    const selected = (understoodPreferences.interests || []).includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => handleToggleInterest(item)}
                        className={`text-[13px] px-3 py-1.5 rounded-full border transition flex items-center gap-1.5 ${
                          selected
                            ? "bg-[#ff573d] text-white border-[#ff573d]"
                            : "bg-white dark:bg-[#181d26] border-[#ddd] dark:border-[#282f3a] text-[#666] dark:text-[#cbd5e1] hover:border-[#aaa]"
                        }`}
                      >
                        {selected ? <Check size={14} /> : <Plus size={14} />}
                        <span className="capitalize">{item}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* NAVIGATION BUTTONS */}
        <div className="pt-6 flex items-center justify-between">
          <button
            type="button"
            onClick={handleBack}
            className="h-[52px] px-6 rounded-full border border-[#d5d5d5] dark:border-[#282f3a] text-[#333] dark:text-white text-[15px] font-medium flex items-center gap-2 hover:bg-[#fafafa] dark:hover:bg-[#181d26] transition shadow-xs"
          >
            <ArrowLeft size={17} />
            <span>Back</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="h-[52px] px-8 rounded-full bg-[#ff573d] text-white text-[15px] font-medium flex items-center gap-2 hover:bg-[#f44d33] hover:shadow-[0_6px_20px_rgba(255,87,61,0.28)] transition"
          >
            <span>Continue to Constraints</span>
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default TripPreferencesPage;
