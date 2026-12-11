import { useState } from "react";
import {
  X,
  Clock,
  Zap,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import API from "../services/api";

export default function RunningLateModal({
  isOpen,
  onClose,
  tripId,
  selectedDayNum,
  dayItems = [],
  onRebalanceSuccess,
}) {
  const [delayMinutes, setDelayMinutes] = useState(30);
  const [submitting, setSubmitting] = useState(false);
  const [resultMessage, setResultMessage] = useState(null);

  if (!isOpen) return null;

  const presets = [15, 30, 45, 60, 90];

  const handleRebalance = async () => {
    try {
      setSubmitting(true);
      setResultMessage(null);

      const res = await API.post(`/itinerary/${tripId}/rebalance-delay`, {
        dayNumber: selectedDayNum,
        delayMinutes,
      });

      if (res.data?.success) {
        setResultMessage(res.data);
        if (onRebalanceSuccess) {
          onRebalanceSuccess(res.data.itinerary, res.data.message);
        }
        setTimeout(() => {
          onClose();
        }, 1800);
      }
    } catch (err) {
      console.error("Auto-rebalance error:", err);
      alert(err.response?.data?.message || "Failed to rebalance schedule");
    } finally {
      setSubmitting(false);
    }
  };

  // Preview shifted times
  const firstItem = dayItems[0];
  const lastItem = dayItems[dayItems.length - 1];

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#12151c] rounded-[28px] max-w-[540px] w-full p-5 sm:p-7 shadow-2xl border border-[#eaeaea] dark:border-[#222731] my-6 relative overflow-hidden">
        {/* Glow Header Accent */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-amber-500 via-orange-500 to-[#ff573d]" />

        {/* TOP BAR */}
        <div className="flex items-center justify-between pb-4 border-b border-[#f0f0f0] dark:border-[#222731]">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-orange-100 dark:bg-orange-950/60 text-[#ff573d] flex items-center justify-center shadow-inner shrink-0">
              <Clock size={24} />
            </div>
            <div>
              <h3 className="text-[20px] font-extrabold text-[#1a1a1a] dark:text-white tracking-tight">
                Running Late? Auto-Rebalance
              </h3>
              <p className="text-[12px] text-[#666] dark:text-[#94a3b8]">
                Dynamically shift Day {selectedDayNum} without missing closing hours
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#f4f4f4] dark:bg-[#1e232c] text-[#666] dark:text-[#aaa] flex items-center justify-center hover:bg-[#e8e8e8] dark:hover:bg-[#28303d] transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* BODY */}
        <div className="space-y-5 pt-4">
          {/* DELAY PRESET SELECTOR */}
          <div>
            <label className="text-[12px] font-bold text-[#888] dark:text-[#94a3b8] uppercase tracking-wider block mb-2">
              How many minutes are you running late?
            </label>
            <div className="grid grid-cols-5 gap-2">
              {presets.map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setDelayMinutes(mins)}
                  className={`py-3 rounded-2xl text-[13px] font-bold transition flex flex-col items-center justify-center ${
                    delayMinutes === mins
                      ? "bg-[#ff573d] text-white shadow-sm"
                      : "bg-[#f4f4f4] dark:bg-[#181d26] text-[#444] dark:text-[#aaa] hover:bg-[#eee] dark:hover:bg-[#222834]"
                  }`}
                >
                  <span>+{mins}</span>
                  <span className="text-[10px] opacity-80 font-normal">mins</span>
                </button>
              ))}
            </div>
          </div>

          {/* HOW REBALANCE WORKS CARD */}
          <div className="p-4 rounded-2xl bg-[#fafafa] dark:bg-[#181d26] border border-[#eee] dark:border-[#252c38] space-y-2 text-[12px]">
            <p className="font-bold text-[#202020] dark:text-white flex items-center gap-1.5">
              <Zap size={15} className="text-amber-500" />
              <span>How the Mathematical Rebalancer Works:</span>
            </p>
            <ul className="space-y-1.5 text-[#666] dark:text-[#94a3b8] list-disc list-inside">
              <li>
                Shifts downstream start times forward by <strong>+{delayMinutes} mins</strong>.
              </li>
              <li>
                <strong>Compresses visit duration</strong> if a landmark would otherwise close before you finish.
              </li>
              <li>
                <strong>Preserves evening dinner reservations</strong> by gracefully dropping lowest-priority stops only if necessary.
              </li>
            </ul>
          </div>

          {/* SCHEDULE SHIFT PREVIEW */}
          {firstItem && (
            <div className="p-3.5 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 text-[12px] flex items-center justify-between text-[#333] dark:text-[#cbd5e1]">
              <div>
                <span className="text-[#888] dark:text-[#94a3b8] block text-[11px]">First Stop Shift:</span>
                <strong>{firstItem.name}</strong>
              </div>
              <div className="flex items-center gap-2 font-bold text-[13px]">
                <span className="text-[#888] line-through">{firstItem.startTime}</span>
                <ArrowRight size={14} className="text-[#ff573d]" />
                <span className="text-[#ff573d] font-extrabold">
                  {(() => {
                    const [h, m] = (firstItem.startTime || "09:00").split(":").map(Number);
                    const total = h * 60 + m + delayMinutes;
                    const newH = Math.floor(total / 60) % 24;
                    const newM = total % 60;
                    return `${String(newH).padStart(2, "0")}:${String(newM).padStart(2, "0")}`;
                  })()}
                </span>
              </div>
            </div>
          )}

          {/* SUCCESS NOTIFICATION */}
          {resultMessage && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-300 text-[13px] flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
              <span>{resultMessage.message}</span>
            </div>
          )}

          {/* ACTION BUTTON */}
          <button
            type="button"
            disabled={submitting}
            onClick={handleRebalance}
            className="w-full py-3.5 px-4 rounded-2xl bg-[#ff573d] hover:bg-[#f44d33] text-white text-[14px] font-bold flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition disabled:opacity-60 cursor-pointer"
          >
            {submitting ? (
              <>
                <Sparkles size={17} className="animate-spin" />
                <span>Rebalancing Day {selectedDayNum} Timeline...</span>
              </>
            ) : (
              <>
                <Zap size={17} />
                <span>Rebalance Day {selectedDayNum} (+{delayMinutes} Mins)</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
