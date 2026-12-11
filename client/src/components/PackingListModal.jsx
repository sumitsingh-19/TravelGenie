import { useState, useEffect } from "react";
import {
  X,
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  CloudSun,
  ShieldCheck,
  Luggage,
  Sparkles,
  RotateCcw,
} from "lucide-react";
import API from "../services/api";

export default function PackingListModal({ isOpen, onClose, tripId, destination, weatherForecast }) {
  const [categories, setCategories] = useState([]);
  const [checkedItems, setCheckedItems] = useState({});
  const [loading, setLoading] = useState(true);
  const [newItemText, setNewItemText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Weather Essentials");
  const [activeFilter, setActiveFilter] = useState("all"); // "all" | "unpacked" | "packed"

  const storageKey = `travelgenie_packing_${tripId}`;

  useEffect(() => {
    if (!isOpen || !tripId) return;

    // Load checked state from localStorage
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        setCheckedItems(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved packing items:", e);
      }
    }

    // Fetch dynamic packing list
    const fetchPackingList = async () => {
      try {
        setLoading(true);
        const res = await API.get(`/itinerary/${tripId}/packing-list`);
        if (res.data?.packingData?.categories) {
          const normalized = res.data.packingData.categories.map((c) => ({
            category: c.category || c.name || "Essentials",
            items: Array.isArray(c.items) ? c.items : [],
          }));
          setCategories(normalized);
        } else {
          // Default rich categorized list
          setCategories([
            {
              category: "Weather Essentials",
              items: [
                weatherForecast?.rainProbability > 30 ? "Compact umbrella or rain poncho" : "Sun protection & UV sunglasses",
                "Lightweight breathable layers",
                "Water-resistant day backpack",
                "Refillable insulated water bottle",
              ],
            },
            {
              category: "Activity & Cultural Attire",
              items: [
                "Cushioned walking or trekking shoes",
                "Modest clothing covering shoulders/knees (for temples & heritage monuments)",
                "Slip-on footwear for easy removal at sacred sites",
                "Quick-dry hand towel",
              ],
            },
            {
              category: "Health & First Aid",
              items: [
                "Prescription personal medications",
                "Electrolyte / ORS rehydration sachets",
                "Mosquito & insect repellent",
                "Antacid and motion sickness tablets",
                "Band-aids & antiseptic wipes",
              ],
            },
            {
              category: "Documents & Gadgets",
              items: [
                "Government ID / Passport physical copy",
                "Emergency offline cash in local currency",
                "High-capacity 20,000mAh power bank",
                "Universal travel adapter & charging cables",
                "Printed copy of itinerary and emergency contacts",
              ],
            },
          ]);
        }
      } catch (err) {
        console.error("Packing list load error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPackingList();
  }, [isOpen, tripId, storageKey]);

  // Persist checked items to localStorage
  const toggleItem = (itemKey) => {
    const updated = { ...checkedItems, [itemKey]: !checkedItems[itemKey] };
    setCheckedItems(updated);
    localStorage.setItem(storageKey, JSON.stringify(updated));
  };

  const handleAddItem = (e) => {
    e.preventDefault();
    if (!newItemText.trim()) return;

    const updatedCategories = categories.map((cat) => {
      if (cat.category === selectedCategory) {
        return {
          ...cat,
          items: [...cat.items, newItemText.trim()],
        };
      }
      return cat;
    });

    setCategories(updatedCategories);
    setNewItemText("");
  };

  const handleResetChecklist = () => {
    if (confirm("Reset all checked items for this trip?")) {
      setCheckedItems({});
      localStorage.removeItem(storageKey);
    }
  };

  if (!isOpen) return null;

  // Flatten all items for total metrics
  const allItems = categories.flatMap((cat) =>
    cat.items.map((item) => ({ item, category: cat.category, key: `${cat.category}:${item}` }))
  );
  const totalCount = allItems.length;
  const packedCount = allItems.filter((i) => checkedItems[i.key]).length;
  const progressPercent = totalCount > 0 ? Math.round((packedCount / totalCount) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#12151c] rounded-[28px] max-w-[620px] w-full p-5 sm:p-7 shadow-2xl border border-[#eaeaea] dark:border-[#222731] my-6 relative overflow-hidden flex flex-col max-h-[90vh]">
        {/* Glow Header Accent */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-[#ff573d] via-amber-500 to-emerald-500" />

        {/* TOP BAR */}
        <div className="flex items-center justify-between pb-4 border-b border-[#f0f0f0] dark:border-[#222731]">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shadow-inner shrink-0">
              <Luggage size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-[20px] sm:text-[22px] font-extrabold text-[#1a1a1a] dark:text-white tracking-tight">
                  Smart Packing Checklist
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-500 text-white tracking-wider">
                  AI Weather-Aware
                </span>
              </div>
              <p className="text-[12px] text-[#666] dark:text-[#94a3b8]">
                Customized for <strong className="text-[#202020] dark:text-white">{destination}</strong> & active forecast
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

        {/* PROGRESS STRIP */}
        <div className="py-4 border-b border-[#f0f0f0] dark:border-[#222731]">
          <div className="flex items-center justify-between text-[13px] mb-2 font-medium">
            <span className="text-[#202020] dark:text-white font-bold">
              {packedCount} of {totalCount} Items Packed
            </span>
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">
              {progressPercent}% Complete
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-[#f0f0f0] dark:bg-[#222731] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#ff573d] to-emerald-500 transition-all duration-300 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* FILTER TABS & RESET */}
          <div className="flex items-center justify-between mt-3 gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveFilter("all")}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                  activeFilter === "all"
                    ? "bg-[#202020] dark:bg-white text-white dark:text-[#111]"
                    : "bg-[#f4f4f4] dark:bg-[#1a1f29] text-[#666] dark:text-[#aaa]"
                }`}
              >
                All ({totalCount})
              </button>
              <button
                type="button"
                onClick={() => setActiveFilter("unpacked")}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                  activeFilter === "unpacked"
                    ? "bg-[#202020] dark:bg-white text-white dark:text-[#111]"
                    : "bg-[#f4f4f4] dark:bg-[#1a1f29] text-[#666] dark:text-[#aaa]"
                }`}
              >
                Unpacked ({totalCount - packedCount})
              </button>
              <button
                type="button"
                onClick={() => setActiveFilter("packed")}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                  activeFilter === "packed"
                    ? "bg-emerald-600 text-white"
                    : "bg-[#f4f4f4] dark:bg-[#1a1f29] text-[#666] dark:text-[#aaa]"
                }`}
              >
                Packed ({packedCount})
              </button>
            </div>

            {packedCount > 0 && (
              <button
                type="button"
                onClick={handleResetChecklist}
                className="text-[11px] font-semibold text-[#888] hover:text-red-500 flex items-center gap-1 transition"
              >
                <RotateCcw size={12} /> Reset
              </button>
            )}
          </div>
        </div>

        {/* SCROLLABLE CHECKLIST */}
        <div className="flex-1 overflow-y-auto space-y-5 py-4 pr-1">
          {loading ? (
            <div className="p-12 text-center text-[#888]">
              <Sparkles size={24} className="mx-auto text-amber-500 animate-spin mb-2" />
              <p>Analyzing trip weather and assembling gear list...</p>
            </div>
          ) : (
            categories.map((cat) => {
              const catItems = cat.items.map((it) => ({
                text: it,
                key: `${cat.category}:${it}`,
                isPacked: !!checkedItems[`${cat.category}:${it}`],
              }));

              const filtered = catItems.filter((it) => {
                if (activeFilter === "packed") return it.isPacked;
                if (activeFilter === "unpacked") return !it.isPacked;
                return true;
              });

              if (filtered.length === 0) return null;

              return (
                <div key={cat.category} className="space-y-2">
                  <h4 className="text-[13px] font-bold uppercase tracking-wider text-[#ff573d] flex items-center gap-1.5">
                    <span>{cat.category}</span>
                  </h4>

                  <div className="space-y-1.5">
                    {filtered.map((item) => (
                      <div
                        key={item.key}
                        onClick={() => toggleItem(item.key)}
                        className={`p-3 rounded-2xl border transition flex items-center gap-3 cursor-pointer group select-none ${
                          item.isPacked
                            ? "bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900 text-emerald-900 dark:text-emerald-300 line-through opacity-85"
                            : "bg-white dark:bg-[#181d26] border-[#eee] dark:border-[#222731] hover:border-[#ff573d] text-[#202020] dark:text-white"
                        }`}
                      >
                        <div className="shrink-0">
                          {item.isPacked ? (
                            <CheckCircle2 size={20} className="text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <Circle size={20} className="text-[#bbb] dark:text-[#555] group-hover:text-[#ff573d] transition-colors" />
                          )}
                        </div>
                        <span className="text-[13px] font-medium leading-snug flex-1">
                          {item.text}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* ADD CUSTOM ITEM INPUT FORM */}
        <form onSubmit={handleAddItem} className="pt-3 border-t border-[#f0f0f0] dark:border-[#222731] flex gap-2">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#eaeaea] dark:border-[#272f3d] bg-[#fafafa] dark:bg-[#181c24] text-[12px] font-medium text-[#444] dark:text-[#aaa] outline-none"
          >
            {categories.map((c) => (
              <option key={c.category} value={c.category}>
                {c.category}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Add personal item (e.g., Asthma inhaler, Drone, Tripod)..."
            value={newItemText}
            onChange={(e) => setNewItemText(e.target.value)}
            className="flex-1 px-3.5 py-2 rounded-xl border border-[#eaeaea] dark:border-[#272f3d] bg-white dark:bg-[#181c24] text-[13px] text-[#202020] dark:text-white placeholder-[#999] outline-none focus:border-[#ff573d]"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#202020] dark:bg-[#ff573d] text-white text-[13px] font-bold flex items-center gap-1.5 hover:bg-[#333] transition shrink-0"
          >
            <Plus size={16} /> Add
          </button>
        </form>
      </div>
    </div>
  );
}
