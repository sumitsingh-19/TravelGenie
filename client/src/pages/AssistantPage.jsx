import { useState, useEffect, useRef } from "react";
import {
  Bot,
  Send,
  Sparkles,
  Compass,
  CheckCircle2,
  Trash2,
  CloudSun,
  DollarSign,
  Calendar,
} from "lucide-react";
import API from "../services/api";

function AssistantPage() {
  const [trips, setTrips] = useState([]);
  const [selectedTripId, setSelectedTripId] = useState("");
  const [messages, setMessages] = useState([
    {
      sender: "assistant",
      text: "Hello! I'm your TravelGenie AI Assistant. I have full context of your itinerary, scheduled activities, and budget spending. How can I help you today?",
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const res = await API.get("/trips");
        const userTrips = res.data.trips || [];
        setTrips(userTrips);
        if (userTrips.length > 0) {
          setSelectedTripId(userTrips[0]._id);
        }
      } catch (e) {
        console.error(e);
      }
    };
    fetchTrips();
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (textToSend) => {
    const text = textToSend || inputText;
    if (!text.trim() || loading) return;

    const userMsg = { sender: "user", text };
    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setLoading(true);

    try {
      const res = await API.post("/assistant/chat", {
        message: text,
        tripId: selectedTripId,
      });

      const assistantMsg = {
        sender: "assistant",
        text: res.data.reply,
        actionExecuted: res.data.actionExecuted,
        action: res.data.action,
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          sender: "assistant",
          text: "I couldn't process that query right now. Please check that your server is running.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    "What's my next activity?",
    "How much have I spent so far?",
    "What's the weather tomorrow?",
    "Suggest an indoor alternative",
    "Remove Louvre from itinerary",
  ];

  return (
    <div className="max-w-[1000px] mx-auto h-[calc(100vh-140px)] min-h-[600px] flex flex-col space-y-4 pb-4">
      {/* HEADER & TRIP CONTEXT SELECTOR */}
      <div className="bg-white dark:bg-[#14171d] p-5 rounded-[26px] border border-[#eaeaea] dark:border-[#222731] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#ff573d]/10 text-[#ff573d] flex items-center justify-center shrink-0">
            <Bot size={24} />
          </div>
          <div>
            <h1 className="text-[20px] font-bold text-[#202020] dark:text-white">
              TravelGenie Assistant
            </h1>
            <p className="text-[13px] text-[#777] dark:text-[#94a3b8]">
              Context-aware natural language trip companion with action triggers
            </p>
          </div>
        </div>

        {/* TRIP SELECTOR */}
        {trips.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-semibold text-[#666] dark:text-[#94a3b8]">Active Trip:</span>
            <select
              value={selectedTripId}
              onChange={(e) => setSelectedTripId(e.target.value)}
              className="h-[40px] px-3 rounded-full border border-[#d5d5d5] dark:border-[#282f3a] text-[13px] font-medium outline-none focus:border-[#ff573d] bg-[#fafafa] dark:bg-[#181d26] text-[#202020] dark:text-white"
            >
              {trips.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.destination} ({t.title})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* CHAT MESSAGES VIEWPORT */}
      <div className="flex-1 bg-white dark:bg-[#14171d] rounded-[28px] border border-[#eaeaea] dark:border-[#222731] p-6 overflow-y-auto space-y-4 shadow-xs transition-colors">
        {messages.map((msg, idx) => {
          const isUser = msg.sender === "user";
          return (
            <div
              key={idx}
              className={`flex items-start gap-3 ${isUser ? "justify-end" : "justify-start"}`}
            >
              {!isUser && (
                <div className="w-8 h-8 rounded-full bg-[#ff573d] text-white flex items-center justify-center shrink-0 text-[12px] font-bold mt-1">
                  AI
                </div>
              )}

              <div
                className={`max-w-[80%] p-4 rounded-2xl text-[14px] leading-relaxed ${
                  isUser
                    ? "bg-[#202020] dark:bg-[#2a3241] text-white rounded-tr-xs"
                    : "bg-[#f8f8f8] dark:bg-[#181d26] text-[#202020] dark:text-[#f8fafc] border border-[#eee] dark:border-[#282f3a] rounded-tl-xs space-y-2"
                }`}
              >
                <p className="whitespace-pre-line">{msg.text}</p>

                {msg.actionExecuted && (
                  <div className="mt-2 p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900/50 text-emerald-800 dark:text-emerald-300 text-[12px] font-semibold flex items-center gap-1.5">
                    <CheckCircle2 size={14} />
                    <span>Itinerary updated automatically by AI action!</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center gap-2 text-[#888] dark:text-[#94a3b8] text-[13px] pl-11">
            <span className="w-2 h-2 rounded-full bg-[#ff573d] animate-bounce" />
            <span>TravelGenie is thinking...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* QUICK PROMPTS CHIPS */}
      <div className="flex items-center gap-2 overflow-x-auto py-1">
        {quickPrompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => handleSendMessage(prompt)}
            className="text-[12px] px-3.5 py-1.5 rounded-full bg-white dark:bg-[#14171d] border border-[#eaeaea] dark:border-[#222731] text-[#555] dark:text-[#cbd5e1] hover:border-[#ff573d] dark:hover:border-[#ff573d] hover:text-[#ff573d] dark:hover:text-[#ff573d] transition whitespace-nowrap shrink-0 shadow-2xs"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* INPUT FORM */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="flex items-center gap-3 bg-white dark:bg-[#14171d] p-2.5 rounded-full border border-[#d5d5d5] dark:border-[#282f3a] focus-within:border-[#ff573d] dark:focus-within:border-[#ff573d] shadow-sm transition"
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Ask TravelGenie anything about your schedule, budget, or request modifications..."
          className="flex-1 px-4 text-[14px] text-[#202020] dark:text-white placeholder-[#888] dark:placeholder-[#64748b] outline-none bg-transparent"
        />

        <button
          type="submit"
          disabled={!inputText.trim() || loading}
          className="w-11 h-11 rounded-full bg-[#ff573d] text-white flex items-center justify-center hover:bg-[#f44d33] transition disabled:opacity-50 shrink-0"
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}

export default AssistantPage;
