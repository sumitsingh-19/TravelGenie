import { useState } from "react";
import {
  X,
  PhoneCall,
  MapPin,
  HeartPulse,
  ShieldAlert,
  Volume2,
  Share2,
  AlertTriangle,
  Flame,
  UserCheck,
  Check,
  ExternalLink,
} from "lucide-react";

// Smart Emergency Directory per country / destination
const getEmergencyDirectory = (destination = "") => {
  const dest = (destination || "").toLowerCase();

  // Europe / France / Italy / Spain / Germany
  if (/france|paris|nice|lyon|marseille|italy|rome|milan|spain|barcelona|madrid|germany|berlin|europe/i.test(dest)) {
    return {
      country: "Europe / France",
      universal: "112",
      police: "17",
      ambulance: "15",
      fire: "18",
      tourist: "112",
      notes: "112 works across all European Union countries without SIM credits.",
      language: "fr-FR",
      phrases: [
        { text: "J'ai besoin d'une aide médicale urgente.", meaning: "I need urgent medical help." },
        { text: "Où se trouve l'hôpital le plus proche?", meaning: "Where is the nearest hospital?" },
        { text: "J'ai perdu mon passeport. Aidez-moi s'il vous plaît.", meaning: "I lost my passport. Please help me." },
        { text: "Appelez une ambulance tout de suite!", meaning: "Call an ambulance immediately!" },
      ],
    };
  }

  // USA / Canada
  if (/usa|united states|new york|california|florida|canada|toronto|vancouver/i.test(dest)) {
    return {
      country: "North America (USA / Canada)",
      universal: "911",
      police: "911",
      ambulance: "911",
      fire: "911",
      tourist: "311 (Non-emergency info)",
      notes: "911 handles all life safety emergencies nationwide 24/7.",
      language: "en-US",
      phrases: [
        { text: "I need immediate medical emergency assistance.", meaning: "Urgent medical help." },
        { text: "Where is the nearest trauma center or emergency room?", meaning: "Nearest hospital." },
        { text: "I lost my identification and passport.", meaning: "Lost ID / passport." },
        { text: "Please dispatch an ambulance right now.", meaning: "Call ambulance." },
      ],
    };
  }

  // Japan
  if (/japan|tokyo|kyoto|osaka/i.test(dest)) {
    return {
      country: "Japan",
      universal: "110",
      police: "110",
      ambulance: "119",
      fire: "119",
      tourist: "050-3816-2787 (Japan Visitor Hotline)",
      notes: "English support is available via the 24/7 Japan Visitor Hotline.",
      language: "ja-JP",
      phrases: [
        { text: "Kyūkyūsha o yonde kudasai.", meaning: "Please call an ambulance." },
        { text: "Byōin wa doko desu ka?", meaning: "Where is the hospital?" },
        { text: "Tasukete kudasai!", meaning: "Please help me!" },
        { text: "Keisatsu o yonde kudasai.", meaning: "Please call the police." },
      ],
    };
  }

  // Default: India & Global Universal
  return {
    country: "India (National & State)",
    universal: "112",
    police: "100",
    ambulance: "108",
    fire: "101",
    tourist: "1363 (24x7 Multi-lingual Tourist Helpline)",
    womenHelpline: "1091",
    notes: "112 is India's unified National Emergency Response System available 24x7 in multiple languages.",
    language: "hi-IN",
    phrases: [
      { text: "Mujhe turant medical sahayata chahiye.", meaning: "I need urgent medical help." },
      { text: "Kripya yahan ambulance bhejiye.", meaning: "Please send an ambulance here." },
      { text: "Nazdeeki hospital kahan hai?", meaning: "Where is the nearest hospital?" },
      { text: "Mera bag aur passport kho gaya hai, kripya madad karein.", meaning: "I lost my bag and passport, please help." },
    ],
  };
};

export default function EmergencyModal({ isOpen, onClose, destination = "Your Destination" }) {
  const [copiedNumber, setCopiedNumber] = useState("");
  const [speakingIndex, setSpeakingIndex] = useState(null);

  if (!isOpen) return null;

  const directory = getEmergencyDirectory(destination);

  const handleCopy = (num, label) => {
    navigator.clipboard.writeText(num);
    setCopiedNumber(label);
    setTimeout(() => setCopiedNumber(""), 2200);
  };

  const handleSpeak = (phraseText, index) => {
    if (!("speechSynthesis" in window)) {
      alert("Text-to-speech is not supported on this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    setSpeakingIndex(index);
    const utterance = new SpeechSynthesisUtterance(phraseText);
    utterance.lang = directory.language || "en-US";
    utterance.rate = 0.85;
    utterance.onend = () => setSpeakingIndex(null);
    utterance.onerror = () => setSpeakingIndex(null);
    window.speechSynthesis.speak(utterance);
  };

  const handleShareSOS = () => {
    const text = encodeURIComponent(
      `🚨 EMERGENCY SOS - TravelGenie Traveler Assistance\n` +
      `I am currently traveling in ${destination} and need assistance.\n` +
      `Emergency Services in this region: Unified 112 / Police ${directory.police} / Medical ${directory.ambulance}.\n` +
      `Local Hospital Search: https://www.google.com/maps/search/hospitals+emergency+near+${encodeURIComponent(destination)}`
    );
    window.open(`https://wa.me/?text=${text}`, "_blank");
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#12151c] rounded-[28px] max-w-[620px] w-full p-5 sm:p-7 shadow-2xl border border-[#ff3b30]/30 dark:border-[#ff3b30]/40 my-6 relative overflow-hidden">
        {/* Glow Header Banner */}
        <div className="absolute top-0 left-0 right-0 h-2.5 bg-gradient-to-r from-red-600 via-rose-500 to-amber-500" />

        {/* Top bar with close button */}
        <div className="flex items-center justify-between pb-4 border-b border-[#f0f0f0] dark:border-[#222731]">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-red-100 dark:bg-red-950/60 text-red-600 flex items-center justify-center shadow-inner shrink-0">
              <ShieldAlert size={24} className="animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-[20px] sm:text-[22px] font-extrabold text-[#1a1a1a] dark:text-white tracking-tight">
                  Emergency & SOS Hub
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-red-500 text-white tracking-wider">
                  24/7
                </span>
              </div>
              <p className="text-[12px] text-[#666] dark:text-[#94a3b8]">
                Instant hotlines & medical assistance for <strong className="text-[#202020] dark:text-white">{destination}</strong>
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

        {/* CONTENT BODY */}
        <div className="space-y-5 pt-4">
          {/* SECTION 1: 1-TAP DIAL CALL TILES */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[12px] font-bold text-[#888] dark:text-[#94a3b8] uppercase tracking-wider">
                1-Tap Emergency Hotlines ({directory.country})
              </span>
              {copiedNumber && (
                <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1 animate-in fade-in">
                  <Check size={13} /> Copied {copiedNumber}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {/* Universal 112 */}
              <a
                href={`tel:${directory.universal}`}
                onClick={(e) => {
                  handleCopy(directory.universal, "Universal 112");
                }}
                className="p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 hover:bg-red-100 dark:hover:bg-red-900/50 transition flex flex-col items-center text-center group cursor-pointer"
              >
                <span className="text-[20px] font-black text-red-600 dark:text-red-400 group-hover:scale-105 transition-transform">
                  {directory.universal}
                </span>
                <span className="text-[11px] font-bold text-[#202020] dark:text-white mt-0.5">
                  Unified SOS
                </span>
                <span className="text-[10px] text-[#777] dark:text-[#94a3b8]">National</span>
              </a>

              {/* Police */}
              <a
                href={`tel:${directory.police}`}
                onClick={() => handleCopy(directory.police, "Police")}
                className="p-3.5 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition flex flex-col items-center text-center group cursor-pointer"
              >
                <span className="text-[20px] font-black text-blue-600 dark:text-blue-400 group-hover:scale-105 transition-transform">
                  {directory.police}
                </span>
                <span className="text-[11px] font-bold text-[#202020] dark:text-white mt-0.5">
                  Police
                </span>
                <span className="text-[10px] text-[#777] dark:text-[#94a3b8]">Safety</span>
              </a>

              {/* Ambulance */}
              <a
                href={`tel:${directory.ambulance}`}
                onClick={() => handleCopy(directory.ambulance, "Ambulance")}
                className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition flex flex-col items-center text-center group cursor-pointer"
              >
                <span className="text-[20px] font-black text-emerald-600 dark:text-emerald-400 group-hover:scale-105 transition-transform">
                  {directory.ambulance}
                </span>
                <span className="text-[11px] font-bold text-[#202020] dark:text-white mt-0.5">
                  Ambulance
                </span>
                <span className="text-[10px] text-[#777] dark:text-[#94a3b8]">Medical</span>
              </a>

              {/* Fire */}
              <a
                href={`tel:${directory.fire}`}
                onClick={() => handleCopy(directory.fire, "Fire")}
                className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition flex flex-col items-center text-center group cursor-pointer"
              >
                <span className="text-[20px] font-black text-amber-600 dark:text-amber-400 group-hover:scale-105 transition-transform">
                  {directory.fire}
                </span>
                <span className="text-[11px] font-bold text-[#202020] dark:text-white mt-0.5">
                  Fire Brigade
                </span>
                <span className="text-[10px] text-[#777] dark:text-[#94a3b8]">Rescue</span>
              </a>
            </div>

            {/* Tourist Helpline banner */}
            <div className="mt-2.5 p-2.5 rounded-xl bg-[#fafafa] dark:bg-[#181c24] border border-[#eaeaea] dark:border-[#282f3d] flex items-center justify-between text-[12px]">
              <div className="flex items-center gap-2 text-[#444] dark:text-[#cbd5e1]">
                <PhoneCall size={14} className="text-[#ff573d]" />
                <span><strong>Tourist Helpline:</strong> {directory.tourist}</span>
              </div>
              <a
                href={`tel:${directory.tourist.split(" ")[0]}`}
                className="text-[11px] font-bold text-[#ff573d] hover:underline"
              >
                Call Now →
              </a>
            </div>
          </div>

          {/* SECTION 2: MAP SHORTCUTS (Hospitals, Police, 24/7 Pharmacy) */}
          <div>
            <span className="text-[12px] font-bold text-[#888] dark:text-[#94a3b8] uppercase tracking-wider block mb-2">
              Find Care & Facilities Near {destination}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <a
                href={`https://www.google.com/maps/search/hospitals+emergency+near+${encodeURIComponent(destination)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 rounded-2xl bg-white dark:bg-[#181d26] border border-[#e5e7eb] dark:border-[#272f3d] hover:border-red-400 hover:shadow-xs transition flex items-center gap-3 group"
              >
                <div className="w-8 h-8 rounded-xl bg-red-100 dark:bg-red-950/60 text-red-600 flex items-center justify-center shrink-0">
                  <HeartPulse size={17} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-bold text-[#202020] dark:text-white truncate group-hover:text-red-600">
                    24/7 Hospitals
                  </p>
                  <p className="text-[11px] text-[#777] dark:text-[#94a3b8] flex items-center gap-1">
                    Open in Maps <ExternalLink size={10} />
                  </p>
                </div>
              </a>

              <a
                href={`https://www.google.com/maps/search/police+station+near+${encodeURIComponent(destination)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 rounded-2xl bg-white dark:bg-[#181d26] border border-[#e5e7eb] dark:border-[#272f3d] hover:border-blue-400 hover:shadow-xs transition flex items-center gap-3 group"
              >
                <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center shrink-0">
                  <ShieldAlert size={17} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-bold text-[#202020] dark:text-white truncate group-hover:text-blue-600">
                    Police Stations
                  </p>
                  <p className="text-[11px] text-[#777] dark:text-[#94a3b8] flex items-center gap-1">
                    Open in Maps <ExternalLink size={10} />
                  </p>
                </div>
              </a>

              <a
                href={`https://www.google.com/maps/search/pharmacy+24+hours+near+${encodeURIComponent(destination)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 rounded-2xl bg-white dark:bg-[#181d26] border border-[#e5e7eb] dark:border-[#272f3d] hover:border-emerald-400 hover:shadow-xs transition flex items-center gap-3 group"
              >
                <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center shrink-0">
                  <Flame size={17} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-bold text-[#202020] dark:text-white truncate group-hover:text-emerald-600">
                    24/7 Pharmacy
                  </p>
                  <p className="text-[11px] text-[#777] dark:text-[#94a3b8] flex items-center gap-1">
                    Open in Maps <ExternalLink size={10} />
                  </p>
                </div>
              </a>
            </div>
          </div>

          {/* SECTION 3: OFFLINE EMERGENCY PHRASES WITH AUDIO PRONUNCIATION */}
          <div>
            <span className="text-[12px] font-bold text-[#888] dark:text-[#94a3b8] uppercase tracking-wider block mb-2">
              Essential Local Phrases (Tap to Speak 🔊)
            </span>
            <div className="space-y-2">
              {directory.phrases.map((phrase, idx) => (
                <div
                  key={idx}
                  onClick={() => handleSpeak(phrase.text, idx)}
                  className="p-3 rounded-2xl bg-[#fafafa] dark:bg-[#171b24] border border-[#eee] dark:border-[#252c38] hover:border-[#ff573d] transition flex items-center justify-between gap-3 cursor-pointer group"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-bold text-[#202020] dark:text-white group-hover:text-[#ff573d] transition-colors">
                      "{phrase.text}"
                    </p>
                    <p className="text-[11px] text-[#777] dark:text-[#94a3b8] mt-0.5">
                      {phrase.meaning}
                    </p>
                  </div>
                  <button
                    type="button"
                    title="Pronounce with Audio"
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition ${
                      speakingIndex === idx
                        ? "bg-[#ff573d] text-white animate-pulse"
                        : "bg-white dark:bg-[#202633] text-[#555] dark:text-[#aaa] group-hover:text-[#ff573d]"
                    }`}
                  >
                    <Volume2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* SECTION 4: SHARE SOS ON WHATSAPP */}
          <div className="pt-2 border-t border-[#f0f0f0] dark:border-[#222731]">
            <button
              type="button"
              onClick={handleShareSOS}
              className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white text-[13px] font-bold flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition"
            >
              <Share2 size={16} />
              <span>Broadcast Emergency SOS Message on WhatsApp</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
