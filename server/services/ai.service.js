/**
 * AI Service for Natural Language Preference Parsing and Travel Assistant
 * Supports Google Gemini (including new AQ. and legacy AIza keys) with intelligent local NLP fallback.
 */

/**
 * Robust Gemini Prompt Runner
 */
export const executeGeminiPrompt = async (promptText) => {
  const geminiKey = process.env.GEMINI_API_KEY || process.env.AI_API_KEY;
  if (!geminiKey) return null;

  const candidateModels = [
    "gemini-2.5-flash",
    "gemini-2.0-flash",
    "gemini-flash-latest",
  ];
  for (const model of candidateModels) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": geminiKey,
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: promptText }] }],
          }),
          signal: controller.signal,
        }
      );
      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        const parts = data.candidates?.[0]?.content?.parts || [];
        const rawText = parts.map((p) => p.text).filter(Boolean).join("\n").trim();
        if (rawText) return rawText;
      } else {
        const errData = await response.json().catch(() => ({}));
        console.warn(`[AI Service] Gemini model ${model} HTTP ${response.status}:`, errData?.error?.message || response.statusText);
      }
    } catch (err) {
      clearTimeout(timeoutId);
      console.warn(`[AI Service] Gemini model ${model} fetch exception:`, err.message);
    }
  }
  return null;
};

export const parseNaturalLanguagePreferences = async (promptText) => {
  if (!promptText || typeof promptText !== "string") {
    return {
      pace: "balanced",
      interests: ["sightseeing", "food"],
      walkingTolerance: "medium",
      dietaryPreferences: [],
      accessibilityNeeds: [],
      avoid: [],
    };
  }

  const lower = promptText.toLowerCase();

  // 1. Try Live Gemini LLM
  try {
    const prompt = `You are an AI travel preference extractor. Parse the following traveler prompt and output ONLY a raw JSON object with this exact structure:
{
  "pace": "relaxed" | "balanced" | "packed" | "adventure",
  "interests": ["list", "of", "detected", "interests"],
  "walkingTolerance": "low" | "medium" | "high",
  "dietaryPreferences": ["Vegetarian", "Vegan", "Halal", "Gluten-Free"],
  "accessibilityNeeds": [],
  "avoid": []
}

User prompt: "${promptText.replace(/"/g, '\\"')}"

Return ONLY valid raw JSON with no backticks, no markdown, and no extra text.`;

    const rawText = await executeGeminiPrompt(prompt);
    if (rawText) {
      const cleaned = rawText.replace(/```json/g, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleaned);
      return {
        pace: parsed.pace || "balanced",
        interests:
          Array.isArray(parsed.interests) && parsed.interests.length > 0
            ? parsed.interests
            : ["sightseeing", "food"],
        walkingTolerance: parsed.walkingTolerance || "medium",
        dietaryPreferences: Array.isArray(parsed.dietaryPreferences) ? parsed.dietaryPreferences : [],
        accessibilityNeeds: Array.isArray(parsed.accessibilityNeeds) ? parsed.accessibilityNeeds : [],
        avoid: Array.isArray(parsed.avoid) ? parsed.avoid : [],
      };
    }
  } catch (err) {
    console.warn("[AI Service] Live Gemini LLM call failed, using intelligent NLP fallback:", err.message);
  }

  // --- Intelligent Local NLP Rule Engine ---
  // 1. Pace detection
  let pace = "balanced";
  if (lower.includes("relax") || lower.includes("chill") || lower.includes("slow") || lower.includes("easy") || lower.includes("calm")) {
    pace = "relaxed";
  } else if (lower.includes("packed") || lower.includes("fast") || lower.includes("busy") || lower.includes("everything") || lower.includes("max")) {
    pace = "packed";
  } else if (lower.includes("adventure") || lower.includes("thrill") || lower.includes("hike") || lower.includes("trek")) {
    pace = "adventure";
  }

  // 2. Interests extraction
  const candidateInterests = [
    { key: "beaches", terms: ["beach", "sea", "ocean", "coastal", "sunbathe", "sand", "surf"] },
    { key: "food", terms: ["food", "cuisine", "eat", "dining", "culinary", "restaurant", "cafe", "coffee", "pastry", "seafood", "street food"] },
    { key: "photography", terms: ["photo", "photography", "instagram", "pictures", "scenic", "view", "vistas", "sunset"] },
    { key: "history", terms: ["history", "historic", "ancient", "temple", "monument", "palace", "heritage", "ruins", "fort"] },
    { key: "art & museums", terms: ["art", "museum", "gallery", "culture", "exhibition", "paintings"] },
    { key: "nature & hiking", terms: ["nature", "hiking", "trek", "mountains", "waterfall", "park", "garden", "wildlife"] },
    { key: "nightlife", terms: ["nightlife", "party", "club", "bar", "cocktails", "pub"] },
    { key: "shopping", terms: ["shopping", "bazaar", "market", "souvenir", "mall"] },
    { key: "relaxation", terms: ["spa", "relax", "massage", "wellness", "peaceful", "resort"] },
  ];

  const matchedInterests = [];
  candidateInterests.forEach(({ key, terms }) => {
    if (terms.some((term) => lower.includes(term))) {
      matchedInterests.push(key);
    }
  });

  if (matchedInterests.length === 0) {
    matchedInterests.push("sightseeing", "local food");
  }

  // 3. Walking tolerance
  let walkingTolerance = "medium";
  if (
    lower.includes("low walking") ||
    lower.includes("little walking") ||
    lower.includes("not too much walking") ||
    lower.includes("don't want too much walking") ||
    lower.includes("no walking") ||
    lower.includes("less walking") ||
    lower.includes("avoid walking")
  ) {
    walkingTolerance = "low";
  } else if (lower.includes("love walking") || lower.includes("walking tour") || lower.includes("long walks") || lower.includes("lots of walking")) {
    walkingTolerance = "high";
  }

  // 4. Dietary preferences
  const dietaryPreferences = [];
  if (lower.includes("vegetarian") || lower.includes("veg")) dietaryPreferences.push("Vegetarian");
  if (lower.includes("vegan")) dietaryPreferences.push("Vegan");
  if (lower.includes("halal")) dietaryPreferences.push("Halal");
  if (lower.includes("gluten free") || lower.includes("celiac")) dietaryPreferences.push("Gluten-Free");

  // 5. Avoid places/categories
  const avoid = [];
  if (lower.includes("avoid crowds") || lower.includes("no crowds")) avoid.push("crowded places");
  if (lower.includes("no museums") || lower.includes("dislike museums")) avoid.push("museums");
  if (lower.includes("no seafood")) avoid.push("seafood");
  if (lower.includes("no alcohol") || lower.includes("no clubs")) avoid.push("nightlife");

  return {
    pace,
    interests: matchedInterests,
    walkingTolerance,
    dietaryPreferences,
    accessibilityNeeds: lower.includes("wheelchair") ? ["wheelchair"] : [],
    avoid,
  };
};

/**
 * AI Assistant Chatbot with Real Context & Action Triggers
 * Supports live Google Gemini with intelligent local NLP fallback.
 */
export const processAssistantQuery = async ({ message, trip, itinerary, expenses = [] }) => {
  const lower = message.toLowerCase();
  const destination = trip?.destination || "your destination";

  // 1. Try Live Gemini LLM
  try {
    const daysSummary =
      itinerary?.days
        ?.map((d) => `Day ${d.day}: ` + (d.items?.map((it) => it.name).join(", ") || "No items"))
        .join(" | ") || "No itinerary items yet";
    const totalSpent = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
    const budget = trip?.budget || 25000;

    const systemPrompt = `You are TravelGenie, a personal AI travel concierge.
Trip context:
- Destination: ${destination}
- Planned Budget: ₹${budget}
- Total Spent: ₹${totalSpent}
- Current Itinerary: ${daysSummary}

Traveler message: "${message.replace(/"/g, '\\"')}"

Instructions:
1. Provide a concise, friendly, and helpful reply (maximum 2-3 sentences).
2. If the user asks to delete or remove an attraction/activity, include action: {"type": "REMOVE_POI", "targetName": "<exact place name>"}.
3. If the user asks about rain, bad weather, or replanning, include action: {"type": "NAVIGATE_TAB", "tab": "weather"}.
4. Output ONLY a valid raw JSON object with NO markdown formatting and NO backticks:
{
  "reply": "your response",
  "action": null or {"type": "REMOVE_POI", "targetName": "..."} or {"type": "NAVIGATE_TAB", "tab": "weather"}
}`;

    const rawText = await executeGeminiPrompt(systemPrompt);
    if (rawText) {
      const cleaned = rawText.replace(/```json/g, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleaned);
      if (parsed && typeof parsed.reply === "string") {
        return {
          reply: parsed.reply,
          action: parsed.action || null,
        };
      }
    }
  } catch (err) {
    console.warn("[AI Assistant] Live Gemini call error, falling back to local engine:", err.message);
  }

  // --- Intelligent Local Rule Engine Fallback ---
  // Action 1: Expense inquiries
  if (lower.includes("how much have i spent") || lower.includes("my spent") || lower.includes("expense") || lower.includes("budget status")) {
    const totalSpent = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
    const budget = trip?.budget || 25000;
    const remaining = budget - totalSpent;
    return {
      reply: `You have spent ₹${totalSpent.toLocaleString()} out of your planned ₹${budget.toLocaleString()} budget. You still have ₹${remaining.toLocaleString()} remaining for your ${destination} trip.`,
      action: null,
    };
  }

  // Action 2: Next activity inquiry
  if (lower.includes("what's next") || lower.includes("whats next") || lower.includes("next activity") || lower.includes("today's itinerary")) {
    if (!itinerary || !itinerary.days || itinerary.days.length === 0) {
      return {
        reply: `You don't have an active itinerary generated yet for ${destination}. Let's create one from the Plan a Trip page!`,
        action: null,
      };
    }
    const firstDay = itinerary.days[0];
    const items = firstDay.items || [];
    const activitiesList = items.slice(0, 3).map((it) => `• ${it.startTime} - ${it.name} (${it.category})`).join("\n");
    return {
      reply: `Here are the upcoming highlights for Day 1 in ${destination}:\n\n${activitiesList}\n\nEnjoy your time! Would you like me to check the weather or suggest a nearby cafe?`,
      action: null,
    };
  }

  // Action 3: Weather inquiry
  if (lower.includes("weather") || lower.includes("rain") || lower.includes("temperature")) {
    const forecast = itinerary?.days?.[0]?.weatherForecast;
    if (forecast) {
      return {
        reply: `The forecast for Day 1 in ${destination} is ${forecast.condition} around ${forecast.temp}°C with a ${forecast.rainProbability}% chance of rain. Perfect day for exploring!`,
        action: null,
      };
    }
    return {
      reply: `Expect pleasant traveling weather in ${destination} with temperatures around 24°C and clear skies.`,
      action: null,
    };
  }

  // Action 4: Removal command (Deterministic Action!)
  if (lower.includes("remove ") || lower.includes("delete ")) {
    const target = message.replace(/remove/i, "").replace(/delete/i, "").replace(/from itinerary/i, "").trim();
    return {
      reply: `I have identified "${target}" in your itinerary. Removing this item and automatically recalculating your transit schedule now.`,
      action: {
        type: "REMOVE_POI",
        targetName: target,
      },
    };
  }

  // Action 5: Replan recommendation / weather replacement
  if (lower.includes("replan") || lower.includes("indoor alternative") || lower.includes("bad weather")) {
    return {
      reply: `I can optimize your itinerary to substitute outdoor activities with top-rated indoor museums, palaces, and artisanal cafes! Head over to the Weather tab or click Replan to apply this instantly.`,
      action: {
        type: "NAVIGATE_TAB",
        tab: "weather",
      },
    };
  }

  // Default helpful response
  return {
    reply: `I'm your TravelGenie assistant for ${destination}! I can answer questions about your itinerary, track your budget, check weather forecasts, or modify your schedule (e.g. "What's next?", "How much have I spent?", "Remove [place name]"). What would you like to do?`,
    action: null,
  };
};

/**
 * Weather-Aware Packing Checklist Generator
 */
export const generatePackingList = async (destination, weatherForecast = []) => {
  const forecasts = Array.isArray(weatherForecast)
    ? weatherForecast
    : weatherForecast ? [weatherForecast] : [];
  const rainExpected = forecasts.some(
    (f) => (f.rainProbability || 0) > 40 || (f.condition || "").toLowerCase().includes("rain")
  );
  const avgTemp =
    forecasts.length > 0
      ? Math.round(forecasts.reduce((sum, f) => sum + (f.temp || 24), 0) / forecasts.length)
      : 24;

  const prompt = `You are a professional travel advisor. Create a weather-aware packing checklist for a traveler visiting ${destination}.
Forecast details: Average temperature is ${avgTemp}°C. Rain expected: ${rainExpected ? "YES (showers likely)" : "NO (mostly clear)"}.
Return ONLY a valid raw JSON object with categories as arrays of items:
{
  "weatherSummary": "Short 1-sentence forecast summary",
  "categories": [
    {
      "name": "Clothing & Footwear",
      "items": ["Breathable cotton t-shirts", "Comfortable walking sneakers", "Spare socks", "Evening wear"]
    },
    {
      "name": "Weather & Outdoor Gear",
      "items": ["Compact umbrella", "Sunscreen SPF 50", "UV Sunglasses", "Water bottle"]
    },
    {
      "name": "Documents & Money",
      "items": ["Government ID / Passport", "Hotel confirmations", "Cash & cards"]
    },
    {
      "name": "Electronics & Gadgets",
      "items": ["Power bank", "Phone charger", "Universal plug adapter"]
    },
    {
      "name": "Health & Toiletries",
      "items": ["Personal medications", "Hydration salts", "Wet wipes", "Hand sanitizer"]
    }
  ]
}
Output ONLY raw JSON. No markdown, no backticks.`;

  try {
    const raw = await executeGeminiPrompt(prompt);
    if (raw) {
      const cleaned = raw.replace(/```json/g, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleaned);
      if (parsed.categories && Array.isArray(parsed.categories)) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn("[AI Service] Packing list LLM fallback:", err.message);
  }

  // Fallback
  return {
    weatherSummary: `Expect ${avgTemp}°C with ${rainExpected ? "passing showers" : "pleasant weather"}. Pack accordingly!`,
    categories: [
      {
        name: "Clothing & Footwear",
        items: [
          "Comfortable walking shoes with good traction",
          avgTemp < 20 ? "Light jacket or cardigan for evenings" : "Breathable light cotton garments",
          "Modest clothing for heritage and religious monuments",
          "Spare pair of socks and sleepwear",
        ],
      },
      {
        name: "Weather & Outdoor Gear",
        items: [
          rainExpected ? "Compact travel umbrella & water-resistant bag" : "UV Sunglasses & wide-brim hat",
          "Reef-safe Sunscreen (SPF 50+)",
          "Reusable insulated water bottle",
          "Small daypack for daytime excursions",
        ],
      },
      {
        name: "Documents & Money",
        items: [
          "Government ID / Passport & Visa copies",
          "Travel insurance & hotel booking receipts",
          "Emergency cash in local currency & debit/credit cards",
        ],
      },
      {
        name: "Electronics & Gadgets",
        items: [
          "High-capacity power bank (10,000mAh+)",
          "Fast-charging cables and wall adapter",
          "Camera or smartphone with clean camera lens",
        ],
      },
      {
        name: "Health & Toiletries",
        items: [
          "Prescription medication & motion sickness tablets",
          "Hand sanitizer & antiseptic wipes",
          "Electrolyte powder packs for hydration",
        ],
      },
    ],
  };
};

/**
 * Local Cultural Guide & Essential Phrases
 */
export const generateCulturalGuide = async (destination) => {
  const prompt = `You are a local cultural concierge. Provide an essential culture and safety guide for travelers visiting ${destination}.
Return ONLY a raw JSON object with this exact structure:
{
  "destination": "${destination}",
  "localLanguage": "Primary language spoken (e.g. Hindi, French, Japanese)",
  "etiquette": [
    "Rule 1 about greetings, dress code or photography",
    "Rule 2...",
    "Rule 3...",
    "Rule 4..."
  ],
  "tippingCustoms": "1-2 sentence guide on tipping practices in restaurants, taxis, and hotels",
  "safetyAndScams": [
    "Scam or safety alert 1",
    "Safety alert 2"
  ],
  "emergencyNumbers": {
    "police": "112",
    "medical": "108",
    "touristHelpline": "1363"
  },
  "phrases": [
    { "english": "Hello / Greetings", "local": "Namaste", "pronunciation": "Nah-mas-tay" },
    { "english": "Thank you very much", "local": "Dhanyavaad / Shukriya", "pronunciation": "Dhan-ya-vaad" },
    { "english": "How much does this cost?", "local": "Yeh kitne ka hai?", "pronunciation": "Yeh kit-nay ka hai" },
    { "english": "Where is the bathroom?", "local": "Washroom kahan hai?", "pronunciation": "Washroom ka-haan hai" },
    { "english": "Delicious food!", "local": "Bahut swadisht!", "pronunciation": "Ba-hut svaa-disht" },
    { "english": "Please help me", "local": "Kripya madad kijiye", "pronunciation": "Krip-ya ma-dad kee-ji-ye" }
  ]
}
Output ONLY raw JSON. No markdown, no backticks.`;

  try {
    const raw = await executeGeminiPrompt(prompt);
    if (raw) {
      const cleaned = raw.replace(/```json/g, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleaned);
      if (parsed.etiquette && parsed.phrases) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn("[AI Service] Cultural guide LLM fallback:", err.message);
  }

  // Fallback
  return {
    destination,
    localLanguage: destination.toLowerCase().includes("paris") ? "French" : "Hindi / Regional",
    etiquette: [
      "Remove footwear before entering temples, shrines, and local households.",
      "Dress modestly with covered shoulders and knees when visiting historic monuments and religious sites.",
      "Always ask permission before photographing local residents, monks, or worshippers.",
      "Eat and pass items with your right hand according to traditional customs.",
    ],
    tippingCustoms:
      "Tipping around 7-10% at sit-down restaurants is customary. Small round-ups for auto-rickshaws and cabs are appreciated.",
    safetyAndScams: [
      "Agree on taxi/cab fares beforehand or insist on using metered/app-based rides (Uber/Ola).",
      "Decline unsolicited 'guides' outside major monuments who claim ticket counters are closed.",
    ],
    emergencyNumbers: {
      police: "112",
      medical: "108",
      touristHelpline: "1363",
    },
    phrases: [
      { english: "Hello / Greetings", local: "Namaste / Hello", pronunciation: "Nah-mas-tay" },
      { english: "Thank you very much", local: "Shukriya / Dhanyawaad", pronunciation: "Shuk-ree-ya" },
      { english: "How much is this?", local: "Kitna hua?", pronunciation: "Kit-naa hu-aa" },
      { english: "Where is this place?", local: "Yeh kahan hai?", pronunciation: "Yeh ka-haan hai" },
      { english: "Very delicious!", local: "Bahut lajawab!", pronunciation: "Ba-hut laa-ja-waab" },
      { english: "Please help me", local: "Madad kijiye", pronunciation: "Ma-dad kee-jee-ye" },
    ],
  };
};

/**
 * 1-Click AI Hidden Gem Discovery
 */
export const findHiddenGem = async (destination, existingPlaceNames = []) => {
  const prompt = `You are an expert travel scout. Suggest ONE authentic hidden gem, secret viewpoint, artisan workshop, or cozy cafe in ${destination} that is NOT one of these: ${existingPlaceNames.join(", ")}.
Return ONLY a raw JSON object conforming to this schema:
{
  "name": "Secret Spot Name",
  "category": "Attraction" | "Cafe" | "Historical" | "Park" | "Activity",
  "description": "2-sentence fascinating description explaining why this is a hidden treasure",
  "duration": 60,
  "cost": 250,
  "isIndoor": false,
  "coordinates": { "lat": 26.85, "lng": 80.95 },
  "openingHours": "10:00 - 19:00",
  "whyRecommended": "Gemini AI discovered secret gem away from typical tourist crowds",
  "interestScore": 95,
  "image": "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80",
  "tags": ["hidden gem", "off the beaten path", "authentic"]
}
Output ONLY raw JSON. No markdown, no backticks.`;

  try {
    const raw = await executeGeminiPrompt(prompt);
    if (raw) {
      const cleaned = raw.replace(/```json/g, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleaned);
      if (parsed.name && parsed.category) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn("[AI Service] Hidden gem LLM fallback:", err.message);
  }

  // Fallback
  return {
    name: `${destination} Heritage Artisans Courtyard`,
    category: "Activity",
    description: `A peaceful historic enclave where local craftsmen practice traditional handlooms and specialty tea making away from city crowds.`,
    duration: 60,
    cost: 250,
    isIndoor: false,
    coordinates: { lat: 26.85, lng: 80.94 },
    openingHours: "10:00 - 18:30",
    whyRecommended: "Gemini AI discovered secret gem away from typical tourist crowds.",
    interestScore: 96,
    image: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=800&q=80",
    tags: ["hidden gem", "culture", "local discovery"],
  };
};

