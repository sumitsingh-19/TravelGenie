import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Sparkles,
  CheckCircle2,
  Loader2,
  AlertCircle,
  RefreshCw,
  ArrowLeft,
  SlidersHorizontal,
} from "lucide-react";
import API from "../services/api";
import { clearTripDraft, getTripDraft } from "../services/tripDraftStorage";

function TripGeneratingPage() {
  const { tripId } = useParams();
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(0);
  const [error, setError] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [subStatus, setSubStatus] = useState("Analyzing pace, budget, and walking preferences...");
  const [budgetModal, setBudgetModal] = useState(null); // { minimumBudget, currentBudget }
  const hasStartedRef = useRef(false);

  const pipelineStages = [
    { title: "Analyzing Travel Style & Constraints", desc: "Setting pace, budget allocations, and walking tolerance..." },
    { title: "Querying AI for Authentic Landmarks", desc: "Discovering genuine attractions, cultural sites, and top dining..." },
    { title: "Filtering & Strict Deduplication", desc: "Eliminating overlapping places and verifying coordinates..." },
    { title: "Solving Opening Hours & Transit Feasibility", desc: "Calculating transit intervals and scheduling visits..." },
    { title: "Finalizing Day-by-Day Timeline", desc: "Balancing schedule and saving authentic itinerary..." },
  ];

  const startGeneration = async () => {
    setError("");
    setBudgetModal(null);
    setIsGenerating(true);
    setCurrentStep(0);
    setSubStatus("Analyzing travel pace, budget, and walking preferences...");

    // Smooth stage progression pacing
    const t1 = setTimeout(() => {
      setCurrentStep(1);
      setSubStatus("Searching authentic attractions and top dining venues...");
    }, 2400);

    const t2 = setTimeout(() => {
      setCurrentStep(2);
      setSubStatus("Verifying locations and applying dietary & accessibility constraints...");
    }, 6000);

    const t3 = setTimeout(() => {
      setCurrentStep(3);
      setSubStatus("Calculating optimal routes, opening hours, and visit times...");
    }, 10500);

    try {
      const res = await API.post(
        "/itinerary/generate",
        { tripId, force: true },
        { timeout: 90000 }
      );

      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);

      if (res.data?.itinerary) {
        // Advance to final step
        setCurrentStep(4);
        setSubStatus("Itinerary successfully synthesized!");
        // Generation succeeded: clear persistent draft now
        clearTripDraft();
        setTimeout(() => {
          navigate(`/trips/${tripId}`);
        }, 800);
      } else {
        throw new Error("Invalid itinerary response from server");
      }
    } catch (err) {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      console.error("Generation error:", err);

      const errData = err.response?.data;
      if (errData?.code === "BUDGET_TOO_LOW") {
        setBudgetModal({
          minimumBudget: errData.minimumBudget,
          currentBudget: errData.currentBudget,
        });
      } else {
        setError(
          errData?.message ||
          err.message ||
          "Itinerary generation encountered an issue. Your preferences have been safely preserved."
        );
      }
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    if (!hasStartedRef.current && tripId) {
      hasStartedRef.current = true;
      startGeneration();
    }
  }, [tripId]);

  return (
    <div className="min-h-[75vh] flex items-center justify-center p-4">

      {/* ── BUDGET TOO LOW MODAL ─────────────────────────────────────── */}
      {budgetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-[480px] bg-white dark:bg-[#14171d] rounded-[28px] border border-rose-200 dark:border-rose-900/60 p-8 shadow-2xl space-y-6">
            <div className="flex items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-rose-100 dark:bg-rose-950/60 flex items-center justify-center">
                <AlertCircle size={32} className="text-rose-500" />
              </div>
            </div>
            <div className="text-center space-y-2">
              <h2 className="text-[22px] font-bold text-[#202020] dark:text-white tracking-[-0.5px]">Budget Too Low</h2>
              <p className="text-[14px] text-[#666] dark:text-[#94a3b8] leading-relaxed">
                Your budget isn&apos;t enough to cover accommodation, meals, and activities for this trip.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/40 text-center space-y-1">
                <p className="text-[11px] text-rose-500 font-semibold uppercase tracking-wide">Your Budget</p>
                <p className="text-[22px] font-bold text-rose-600 dark:text-rose-400">₹{(budgetModal.currentBudget || 0).toLocaleString("en-IN")}</p>
              </div>
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40 text-center space-y-1">
                <p className="text-[11px] text-emerald-600 font-semibold uppercase tracking-wide">Minimum Required</p>
                <p className="text-[22px] font-bold text-emerald-600 dark:text-emerald-400">₹{(budgetModal.minimumBudget || 0).toLocaleString("en-IN")}</p>
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 text-[13px] text-amber-800 dark:text-amber-300 font-medium text-center">
              ⚠️ You need{" "}
              <span className="font-bold">₹{((budgetModal.minimumBudget || 0) - (budgetModal.currentBudget || 0)).toLocaleString("en-IN")}</span>{" "}
              more to generate this itinerary.
            </div>
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => navigate("/trips/new")}
                className="w-full h-[48px] rounded-full bg-[#ff573d] hover:bg-[#f44d33] text-white text-[15px] font-semibold transition shadow-sm hover:shadow-[0_4px_16px_rgba(255,87,61,0.3)]"
              >
                Go Fix Budget →
              </button>
              <button
                type="button"
                onClick={() => { setBudgetModal(null); startGeneration(); }}
                className="w-full h-[44px] rounded-full border border-[#e0e0e0] dark:border-[#282f3a] text-[#555] dark:text-[#cbd5e1] text-[14px] font-medium hover:bg-[#fafafa] dark:hover:bg-[#181d26] transition"
              >
                Try Again Anyway
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="w-full max-w-[620px] bg-white dark:bg-[#14171d] rounded-[32px] border border-[#eaeaea] dark:border-[#222731] p-8 md:p-12 shadow-xl text-center space-y-8 transition-colors">
        <div className="relative w-24 h-24 mx-auto">
          <div className="absolute inset-0 rounded-full bg-[#ff573d]/15 animate-ping" />
          <div className="relative w-24 h-24 rounded-full bg-gradient-to-tr from-[#ff573d] to-[#ff8c42] flex items-center justify-center text-white shadow-lg">
            {error || budgetModal ? (
              <AlertCircle size={40} className="text-white" />
            ) : currentStep === 4 ? (
              <CheckCircle2 size={40} className="text-white" />
            ) : (
              <Sparkles size={40} className="animate-pulse" />
            )}
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-[28px] md:text-[34px] font-bold text-[#202020] dark:text-white tracking-[-0.8px]">
            {error || budgetModal ? "Generation Paused" : currentStep === 4 ? "Itinerary Ready!" : "Synthesizing Your Itinerary"}
          </h1>
          <p className="text-[#666] dark:text-[#94a3b8] text-[15px]">
            {error
              ? "We encountered a temporary issue assembling your itinerary. Your preferences are safely saved."
              : budgetModal
              ? "Your budget needs a top-up — see the popup above for details."
              : subStatus}
          </p>
        </div>

        {error && (
          <div className="space-y-4">
            <div className="p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-700 dark:text-rose-300 text-[14px] rounded-2xl font-medium text-left">
              {error}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={startGeneration}
                className="h-[46px] px-6 rounded-full bg-[#ff573d] hover:bg-[#ff4526] text-white text-[14px] font-semibold flex items-center gap-2 shadow-sm transition"
              >
                <RefreshCw size={16} />
                <span>Retry Generation</span>
              </button>

              <button
                type="button"
                onClick={() => navigate("/trips/new/constraints")}
                className="h-[46px] px-6 rounded-full border border-[#ff573d]/40 text-[#ff573d] hover:bg-[#ff573d]/10 text-[14px] font-medium flex items-center gap-2 transition"
              >
                <SlidersHorizontal size={16} />
                <span>Edit Preferences</span>
              </button>

              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                className="h-[46px] px-6 rounded-full border border-[#eaeaea] dark:border-[#282f3a] text-[#555] dark:text-[#cbd5e1] text-[14px] font-medium flex items-center gap-2 hover:bg-[#fafafa] dark:hover:bg-[#181d26] transition"
              >
                <ArrowLeft size={16} />
                <span>Go to Dashboard</span>
              </button>
            </div>
          </div>
        )}

        {/* PIPELINE PROGRESS BARS */}
        <div className="space-y-3 text-left pt-2">
          {pipelineStages.map((stage, idx) => {
            const isCompleted = currentStep > idx;
            const isCurrent = currentStep === idx && !error && !budgetModal;

            return (
              <div
                key={idx}
                className={`p-4 rounded-2xl border transition-all duration-300 flex items-start gap-3.5 ${
                  isCurrent
                    ? "bg-[#fff8f6] dark:bg-[#1f1a16] border-[#ff573d]/40 shadow-xs"
                    : isCompleted
                    ? "bg-[#fafafa] dark:bg-[#181d26] border-[#eaeaea] dark:border-[#222731] opacity-90"
                    : "bg-white dark:bg-[#14171d] border-[#f0f0f0] dark:border-[#222731] opacity-40"
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {isCompleted ? (
                    <CheckCircle2 size={20} className="text-emerald-500" />
                  ) : isCurrent ? (
                    <Loader2 size={20} className="text-[#ff573d] animate-spin" />
                  ) : (
                    <div className="w-5 h-5 rounded-full border border-[#ccc] dark:border-[#444]" />
                  )}
                </div>
                <div>
                  <h4 className="text-[14px] font-semibold text-[#202020] dark:text-white">
                    {stage.title}
                  </h4>
                  <p className="text-[12px] text-[#777] dark:text-[#94a3b8] mt-0.5">
                    {stage.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default TripGeneratingPage;
