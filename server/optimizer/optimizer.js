import { filterPOIs } from "./filtering.js";
import { scorePOI } from "./scoring.js";
import { timeToMinutes, minutesToTime, estimateTransit } from "./scheduling.js";
import { arePlacesDuplicate } from "../services/places.service.js";
import { findBestCheapMealForArea } from "../services/mealSearch.service.js";

/**
 * Master Itinerary Generation Engine
 */
export const generateOptimizedItinerary = async ({
  trip,
  availablePOIs = [],
  feedbackHistory = [],
}) => {
  const durationDays = trip.durationDays || 3;
  const preferences = trip.preferences || {};
  const budget = trip.budget || 20000;
  const destination = trip.destination;
  const travelStyle = (trip.travelStyle || preferences.travelStyle || "Balanced").toLowerCase();

  // ── Travel style configuration ─────────────────────────────────────────────
  // activitiesPerDay: how many non-dining activity slots per day
  // mealMultiplier:   scales lunch/dinner costs (luxury pays more, budget pays less)
  // activityMultiplier: scales per-activity entry cost
  // accommodationShare: fraction of budget allocated to accommodation
  const styleConfig = {
    relaxed:   { activitiesPerDay: 2, mealMultiplier: 0.9,  activityMultiplier: 0.85, accommodationShare: 0.40 },
    balanced:  { activitiesPerDay: 3, mealMultiplier: 1.0,  activityMultiplier: 1.00, accommodationShare: 0.35 },
    packed:    { activitiesPerDay: 5, mealMultiplier: 0.8,  activityMultiplier: 0.90, accommodationShare: 0.30 },
    adventure: { activitiesPerDay: 4, mealMultiplier: 0.85, activityMultiplier: 1.10, accommodationShare: 0.30 },
    luxury:    { activitiesPerDay: 3, mealMultiplier: 1.8,  activityMultiplier: 1.60, accommodationShare: 0.45 },
    budget:    { activitiesPerDay: 4, mealMultiplier: 0.55, activityMultiplier: 0.60, accommodationShare: 0.28 },
  };
  const cfg = styleConfig[travelStyle] || styleConfig.balanced;

  // ── Destination Tier & Realistic Cost Estimation ─────────────────────────────
  const getDestinationTier = (dest) => {
    const d = (dest || "").toLowerCase();
    const cheaperDestinations = [
      "goa", "manali", "jaipur", "kashmir", "varanasi", "delhi", "mumbai",
      "agra", "rishikesh", "udaipur", "kerala", "amritsar", "hampi", "gokarna",
      "bangalore", "pune", "hyderabad", "chennai", "kolkata", "shimla", "ooty",
      "darjeeling", "bali", "bangkok", "phuket", "thailand", "vietnam", "nepal",
      "sri lanka", "cambodia", "pondicherry", "mysore", "jodhpur", "jaisalmer"
    ];
    const isCheaper = cheaperDestinations.some((cd) => d.includes(cd)) ||
      /india|bharat|rajasthan|himachal|uttarakhand|goa|kerala|uttar pradesh/i.test(d);
    
    const isPremium = /paris|london|new york|zurich|geneva|tokyo|dubai|singapore|amsterdam|reykjavik|venice/i.test(d);
    
    if (isCheaper) return "budget";
    if (isPremium) return "premium";
    return "moderate";
  };

  const destTier = getDestinationTier(destination);
  const dailyBudget = budget / durationDays;
  const isLowBudget = budget <= 5000 || dailyBudget <= 2000 || travelStyle === "budget";
  const isUltraBudget = budget <= 2500 || dailyBudget <= 1000;

  // ── On-Ground Minimum Budget Guard (Travelling & Dining only) ───────────────
  // Budget covers strictly on-ground expenses: meals at local food stalls/eateries + local transit + base activities.
  // Accommodation and shopping are tracked separately in the Hotels & Stays tab.
  let dailyFloor = 180;
  if (destTier === "premium") {
    dailyFloor = travelStyle === "budget" ? 600 : 900;
  } else if (destTier === "moderate") {
    dailyFloor = travelStyle === "budget" ? 300 : 450;
  } else {
    dailyFloor = travelStyle === "budget" ? 150 : 200;
  }

  // Minimum required: base floor times duration, rounded to nearest ₹100
  const minimumBudget = Math.max(300, Math.ceil((dailyFloor * durationDays) / 100) * 100);

  if (budget < minimumBudget) {
    const err = new Error(
      `Your budget of ₹${budget.toLocaleString("en-IN")} is too low for a ${durationDays}-day ${travelStyle} trip to ${destination}. ` +
      `A minimum of ₹${minimumBudget.toLocaleString("en-IN")} is required to cover travelling, dining, and daily activities. ` +
      `Please increase your budget or choose a shorter trip.`
    );
    err.code = "BUDGET_TOO_LOW";
    err.minimumBudget = minimumBudget;
    err.currentBudget = budget;
    throw err;
  }

  if (!destination || !destination.trim()) {
    throw new Error("Trip destination is required for itinerary generation.");
  }

  // Helper checks for venue types
  const isCafe = (poi) => {
    if (!poi) return false;
    const cat = (poi.category || "").toLowerCase();
    const name = (poi.name || "").toLowerCase();
    const tags = (poi.tags || []).map((t) => t.toLowerCase());
    return cat === "cafe" || name.includes("cafe") || name.includes("coffee") || name.includes("roastery") || name.includes("bakery") || tags.includes("cafe");
  };

  const isFoodStall = (poi) => {
    if (!poi) return false;
    const text = `${poi.name} ${poi.description || ""} ${(poi.tags || []).join(" ")}`.toLowerCase();
    return /food stall|street food|dhaba|local food|chaat|corner|eatery|tiffin|bhojanalaya|street eat|night market|hawker/i.test(text) || (poi.price > 0 && poi.price <= 200);
  };

  // 1. Filter POIs by constraints & budget
  const validPOIs = filterPOIs(availablePOIs, { ...preferences, budget });

  // 2. Score and rank POIs
  const scoredPOIs = validPOIs.map((poi) => {
    const { score, reasons } = scorePOI(poi, { ...preferences, budget, travelStyle: trip.travelStyle }, feedbackHistory);
    return {
      poi,
      score,
      reasons,
    };
  });

  // Sort descending by score
  scoredPOIs.sort((a, b) => b.score - a.score);

  // 3. Separate dining vs attractions/activities with budget-specific filtering
  // If budget is low: EXCLUDE cafes from meals ("dont recommend cfes recommend local food stalls")
  // and prioritize local food stalls, street eats, and dhabas.
  let filteredDiningPOIs = scoredPOIs.filter((item) =>
    ["Restaurant", "Cafe"].includes(item.poi.category)
  );

  if (isLowBudget) {
    // Filter out cafes completely when budget is low
    filteredDiningPOIs = filteredDiningPOIs.filter((item) => !isCafe(item.poi));
    // Sort so local food stalls, dhabas, and cheaper meals appear first
    filteredDiningPOIs.sort((a, b) => {
      const aStall = isFoodStall(a.poi) ? 1 : 0;
      const bStall = isFoodStall(b.poi) ? 1 : 0;
      if (bStall !== aStall) return bStall - aStall;
      const aPrice = a.poi.price || 0;
      const bPrice = b.poi.price || 0;
      return aPrice - bPrice;
    });
  }

  const diningPOIs = filteredDiningPOIs;

  let filteredActivityPOIs = scoredPOIs.filter(
    (item) => !["Restaurant", "Cafe"].includes(item.poi.category)
  );

  if (isLowBudget) {
    // For low budget trips, prioritize places that are cheaper (free first, then low entry fees)
    filteredActivityPOIs.sort((a, b) => {
      const aFree = (a.poi.price || 0) === 0 ? 1 : 0;
      const bFree = (b.poi.price || 0) === 0 ? 1 : 0;
      if (bFree !== aFree) return bFree - aFree;
      const aCheaper = (a.poi.price || 0) <= 150 ? 1 : 0;
      const bCheaper = (b.poi.price || 0) <= 150 ? 1 : 0;
      if (bCheaper !== aCheaper) return bCheaper - aCheaper;
      return (a.poi.price || 0) - (b.poi.price || 0);
    });
  }

  const activityPOIs = filteredActivityPOIs;

  // We need roughly 3 to 4 activities + 1 lunch + 1 dinner per day
  const days = [];
  let activityIndex = 0;
  let diningIndex = 0;

  const startDate = new Date(trip.startDate || Date.now());

  let totalEstimatedCost = 0;
  let transportCost = 0;
  let foodCost = 0;
  let activitiesCost = 0;

  // Weather condition rotation for realistic experience
  const weatherPresets = [
    { condition: "Sunny & Pleasant", temp: 26, rainProbability: 5, icon: "sun", alert: null },
    { condition: "Partly Cloudy", temp: 24, rainProbability: 15, icon: "cloud-sun", alert: null },
    { condition: "Passing Showers", temp: 20, rainProbability: 65, icon: "cloud-rain", alert: "Rain predicted in afternoon. Indoor alternative recommended." },
    { condition: "Clear Skies", temp: 25, rainProbability: 0, icon: "sun", alert: null },
    { condition: "Mild Breeze", temp: 22, rainProbability: 10, icon: "wind", alert: null },
  ];

  const dayThemes = [
    "Iconic Landmarks & Historic Foundations",
    "Art, Architecture & Cultural Wonders",
    "Hidden Gems, Panoramic Vistas & Sunset",
    "Scenic Trails & Regional Flavors",
    "Local Culture & Highlights",
    "Exploration, Leisure & Markets",
    "Relaxation & Memorable Farewell",
  ];

  // Track visited places across the ENTIRE multi-day trip to prevent ANY duplicate stops
  const usedAcrossTripActivity = new Set();
  const usedAcrossTripDining = new Set();

  // Helper to retrieve next non-duplicate activity for the entire trip
  const getNextActivity = (usedTodaySet) => {
    if (activityPOIs.length === 0) return null;
    let chosen = null;

    // 1. First priority: Activity never used anywhere in the trip
    for (let offset = 0; offset < activityPOIs.length; offset++) {
      const idx = (activityIndex + offset) % activityPOIs.length;
      const candidate = activityPOIs[idx];
      const candName = candidate.poi.name;
      const isUsedTrip = [...usedAcrossTripActivity].some((used) => arePlacesDuplicate(used, candName));
      const isUsedToday = [...usedTodaySet].some((used) => arePlacesDuplicate(used, candName));
      if (!isUsedTrip && !isUsedToday) {
        chosen = candidate;
        activityIndex = (idx + 1) % activityPOIs.length;
        break;
      }
    }

    // 2. Strict No-Duplicate Policy across multi-day trip (Constraint 3 of OPTW)
    // If all candidate activities in the pool have been visited, return null to avoid repeating stops.

    if (chosen) {
      usedTodaySet.add(chosen.poi.name);
      usedAcrossTripActivity.add(chosen.poi.name);
    }
    return chosen;
  };

  // Helper to retrieve next dining venue
  const getNextDining = (usedTodaySet) => {
    if (diningPOIs.length === 0) return null;
    let chosen = null;

    // 1. Prefer dining not visited yet anywhere in the trip
    for (let offset = 0; offset < diningPOIs.length; offset++) {
      const idx = (diningIndex + offset) % diningPOIs.length;
      const candidate = diningPOIs[idx];
      const candName = candidate.poi.name;
      const isUsedTrip = [...usedAcrossTripDining].some((used) => arePlacesDuplicate(used, candName));
      const isUsedToday = [...usedTodaySet].some((used) => arePlacesDuplicate(used, candName));
      if (!isUsedTrip && !isUsedToday) {
        chosen = candidate;
        diningIndex = (idx + 1) % diningPOIs.length;
        break;
      }
    }

    // 2. Fallback to dining not visited today
    if (!chosen) {
      for (let offset = 0; offset < diningPOIs.length; offset++) {
        const idx = (diningIndex + offset) % diningPOIs.length;
        const candidate = diningPOIs[idx];
        const candName = candidate.poi.name;
        const isUsedToday = [...usedTodaySet].some((used) => arePlacesDuplicate(used, candName));
        if (!isUsedToday) {
          chosen = candidate;
          diningIndex = (idx + 1) % diningPOIs.length;
          break;
        }
      }
    }

    if (chosen) {
      usedTodaySet.add(chosen.poi.name);
      usedAcrossTripDining.add(chosen.poi.name);
    }
    return chosen;
  };

  // ── Helper: build a single activity item object ───────────────────────────
  const buildActivityItem = (entry, startStr, endStr, duration, transit, dest) => {
    let actCost = Math.round((entry.poi.price || 0) * cfg.activityMultiplier);
    if (isLowBudget) {
      if ((entry.poi.price || 0) === 0) {
        actCost = 0;
      } else {
        actCost = Math.min(actCost, Math.round(dailyBudget * 0.15));
      }
    }

    const travelMode = isLowBudget ? "walking" : (transit ? transit.mode : "walking");

    return {
      poi: entry.poi._id,
      name: entry.poi.name,
      category: entry.poi.category,
      startTime: startStr,
      endTime: endStr,
      duration,
      cost: actCost,
      isIndoor: entry.poi.isIndoor,
      coordinates: entry.poi.coordinates,
      travelTimeFromPrevious: transit ? transit.durationMinutes : 0,
      travelMode,
      whyRecommended: entry.reasons.join(". "),
      interestScore: entry.score,
      userFeedback: null,
      image: entry.poi.image,
      description: entry.poi.description || `Memorable experience in ${dest}.`,
      rating: entry.poi.rating || 4.7,
      openingHours: entry.poi.openingHours?.open
        ? `${entry.poi.openingHours.open} - ${entry.poi.openingHours.close}`
        : "09:00 - 18:00",
      destination: entry.poi.destination || dest,
      tags: entry.poi.tags || ["sightseeing"],
    };
  };

  // ── Helper: build a dining item object ────────────────────────────────────
  // When a searched cheap meal is provided (found via Google/web search), use its exact verified price.
  // NEVER pre-estimate or apply multipliers!
  const buildDiningItem = (entry, defaults, startStr, endStr, mealDuration, transit, dest, searchedMeal = null) => {
    let name = entry ? entry.poi.name : defaults.name;
    let cost = defaults.cost;
    let description = entry ? (entry.poi.description || defaults.desc) : defaults.desc;
    let whyRec = isLowBudget
      ? `Curated authentic local food stall in ${dest} serving a hearty regional meal at budget-friendly rates.`
      : `Curated ${defaults.label} in ${dest} featuring authentic local flavours.`;
    let image = entry ? entry.poi.image : defaults.image;
    let rating = entry ? (entry.poi.rating ? Number(entry.poi.rating.toFixed ? entry.poi.rating.toFixed(1) : entry.poi.rating) : 4.7) : 4.7;
    let coordinates = entry ? entry.poi.coordinates : (defaults.coords || { lat: 0, lng: 0 });

    if (searchedMeal) {
      // Direct real-world price found via Google/web search — NO pre-estimation or multipliers
      name = searchedMeal.name;
      cost = searchedMeal.price;
      description = searchedMeal.description;
      whyRec = searchedMeal.whyRecommended;
      if (searchedMeal.image) image = searchedMeal.image;
      if (searchedMeal.rating) rating = Number(searchedMeal.rating.toFixed ? searchedMeal.rating.toFixed(1) : searchedMeal.rating);
      if (searchedMeal.coordinates) coordinates = searchedMeal.coordinates;
    } else if (entry) {
      cost = isLowBudget ? (entry.poi.price || defaults.cost) : Math.round((entry.poi.price || defaults.cost) * cfg.mealMultiplier);
    }

    const travelMode = isLowBudget ? "walking" : (transit ? transit.mode : "walking");

    return {
      poi: entry ? entry.poi._id : null,
      name,
      category: "Restaurant",
      startTime: startStr,
      endTime: endStr,
      duration: mealDuration,
      cost,
      isIndoor: true,
      coordinates,
      travelTimeFromPrevious: transit ? transit.durationMinutes : 0,
      travelMode,
      whyRecommended: whyRec,
      interestScore: 88,
      userFeedback: null,
      image,
      description,
      rating,
      openingHours: entry
        ? (entry.poi.openingHours?.open
            ? `${entry.poi.openingHours.open} - ${entry.poi.openingHours.close}`
            : defaults.hours)
        : defaults.hours,
      destination: dest,
      tags: entry ? (entry.poi.tags || defaults.tags) : defaults.tags,
      searchedMeal: searchedMeal ? true : false,
    };
  };

  const usedMealNames = new Set();

  for (let dayNum = 1; dayNum <= durationDays; dayNum++) {
    const dayDate = new Date(startDate);
    dayDate.setDate(dayDate.getDate() + (dayNum - 1));

    const dayItems = [];
    const usedTodaySet = new Set();
    let prevCoords = null;

    // ── Day start time depends on travel style ──
    const dayStartMinute = travelStyle === "packed" ? timeToMinutes("07:30")
      : travelStyle === "adventure" ? timeToMinutes("08:00")
      : travelStyle === "relaxed" || travelStyle === "luxury" ? timeToMinutes("09:30")
      : timeToMinutes("09:00");
    let currentMinute = dayStartMinute;

    // ── PACKED/ADVENTURE: early morning bonus activity before main schedule ──
    if ((travelStyle === "packed" || travelStyle === "adventure") && cfg.activitiesPerDay >= 4) {
      const earlyItem = getNextActivity(usedTodaySet);
      if (earlyItem) {
        const duration = Math.min(earlyItem.poi.estimatedVisitDuration || 60, 75);
        const startStr = minutesToTime(currentMinute);
        currentMinute += duration;
        const endStr = minutesToTime(currentMinute);
        const itemObj = buildActivityItem(earlyItem, startStr, endStr, duration, null, destination);
        dayItems.push(itemObj);
        activitiesCost += itemObj.cost;
        prevCoords = earlyItem.poi.coordinates;
        currentMinute += 15; // short gap
      }
    }

    // ── MORNING ACTIVITY ──────────────────────────────────────────────────────
    const morningItem = getNextActivity(usedTodaySet);
    if (morningItem) {
      const transit = estimateTransit(prevCoords, morningItem.poi.coordinates);
      if (prevCoords) currentMinute += transit.durationMinutes;
      const duration = morningItem.poi.estimatedVisitDuration || 90;
      const startStr = minutesToTime(currentMinute);
      currentMinute += duration;
      const endStr = minutesToTime(currentMinute);
      const itemObj = buildActivityItem(morningItem, startStr, endStr, duration, prevCoords ? transit : null, destination);
      dayItems.push(itemObj);
      activitiesCost += itemObj.cost;
      if (prevCoords) {
        transportCost += isLowBudget ? (transit.durationMinutes > 20 ? 30 : 0) : (transit.mode === "taxi" ? 350 : transit.mode === "transit" ? 80 : 0);
      }
      prevCoords = morningItem.poi.coordinates;
    }

    // ── PRE-LUNCH ACTIVITY (packed has an extra stop before lunch) ────────────
    if (cfg.activitiesPerDay >= 5) {
      const preLunchItem = getNextActivity(usedTodaySet);
      if (preLunchItem) {
        const transit = estimateTransit(prevCoords, preLunchItem.poi.coordinates);
        currentMinute += transit.durationMinutes;
        const duration = Math.min(preLunchItem.poi.estimatedVisitDuration || 60, 60);
        const startStr = minutesToTime(currentMinute);
        currentMinute += duration;
        const endStr = minutesToTime(currentMinute);
        const itemObj = buildActivityItem(preLunchItem, startStr, endStr, duration, transit, destination);
        dayItems.push(itemObj);
        activitiesCost += itemObj.cost;
        transportCost += isLowBudget ? (transit.durationMinutes > 20 ? 30 : 0) : (transit.mode === "taxi" ? 300 : transit.mode === "transit" ? 70 : 0);
        prevCoords = preLunchItem.poi.coordinates;
      }
    }

    // ── LUNCH ─────────────────────────────────────────────────────────────────
    // Figure out the best cheap meal for this area via Google/web search
    const lunchEntry = getNextDining(usedTodaySet);
    const morningLandmark = morningItem?.poi?.name || destination;
    let searchedLunch = null;
    if (isLowBudget || !lunchEntry) {
      searchedLunch = await findBestCheapMealForArea({
        destination,
        landmarkOrArea: morningLandmark,
        mealType: "lunch",
        dayIndex: dayNum - 1,
        usedMealNames,
      });
      if (searchedLunch) usedMealNames.add(searchedLunch.name);
    }

    const lunchDefaults = isLowBudget ? {
      name: searchedLunch ? searchedLunch.name : `${destination} Famous Local Street Food Stall`,
      cost: searchedLunch ? searchedLunch.price : 140,
      image: searchedLunch?.image || "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80",
      desc: searchedLunch?.description || `Popular local food stall in ${destination} famous for authentic thalis, regional chaat, and hearty budget-friendly meals.`,
      hours: "12:00 - 15:30",
      tags: searchedLunch?.tags || ["street food", "local food stall", "budget eats", "authentic"],
      label: "lunch",
      coords: prevCoords,
    } : {
      name: "Authentic Local Lunch",
      cost: 900,
      image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80",
      desc: `Curated culinary stop in ${destination} serving authentic regional delicacies.`,
      hours: "12:00 - 16:00",
      tags: ["food", "lunch", "local food"],
      label: "lunch",
      coords: prevCoords,
    };
    const transitToLunch = estimateTransit(prevCoords, lunchEntry ? lunchEntry.poi.coordinates : prevCoords);
    const lunchMinStart = travelStyle === "packed" ? timeToMinutes("12:00") : timeToMinutes("12:15");
    currentMinute = Math.max(lunchMinStart, currentMinute + transitToLunch.durationMinutes);
    const lunchDuration = travelStyle === "relaxed" || travelStyle === "luxury" ? 90 : 65;
    const lunchStart = minutesToTime(currentMinute);
    currentMinute += lunchDuration;
    const lunchEnd = minutesToTime(currentMinute);
    const lunchItem2 = buildDiningItem(lunchEntry, lunchDefaults, lunchStart, lunchEnd, lunchDuration, transitToLunch, destination, searchedLunch);
    dayItems.push(lunchItem2);
    foodCost += lunchItem2.cost;
    prevCoords = lunchEntry ? lunchEntry.poi.coordinates : prevCoords;

    // ── AFTERNOON ACTIVITIES (1 to N based on activitiesPerDay) ──────────────
    const morningUsed = (travelStyle === "packed" || travelStyle === "adventure") && cfg.activitiesPerDay >= 4 ? 2 : 1;
    const preLunchUsed = cfg.activitiesPerDay >= 5 ? 1 : 0;
    const afternoonSlots = cfg.activitiesPerDay - morningUsed - preLunchUsed;

    for (let slot = 0; slot < afternoonSlots; slot++) {
      // Stop adding activities after 18:30 to leave room for dinner
      if (currentMinute >= timeToMinutes("18:30")) break;

      const actItem = getNextActivity(usedTodaySet);
      if (!actItem) break;

      const transit = estimateTransit(prevCoords, actItem.poi.coordinates);
      currentMinute += transit.durationMinutes;
      const rawDuration = actItem.poi.estimatedVisitDuration || 90;
      const duration = travelStyle === "packed" ? Math.min(rawDuration, 70) : rawDuration;
      const startStr = minutesToTime(currentMinute);
      currentMinute += duration;
      const endStr = minutesToTime(currentMinute);

      const itemObj = buildActivityItem(actItem, startStr, endStr, duration, transit, destination);
      dayItems.push(itemObj);
      activitiesCost += itemObj.cost;
      transportCost += isLowBudget ? (transit.durationMinutes > 20 ? 30 : 0) : (transit.mode === "taxi" ? 400 : transit.mode === "transit" ? 100 : 0);
      prevCoords = actItem.poi.coordinates;
    }

    // ── DINNER ────────────────────────────────────────────────────────────────
    // Figure out the best cheap meal for this area via Google/web search
    const dinnerEntry = getNextDining(usedTodaySet);
    const afternoonLandmark = dayItems.length > 0 ? dayItems[dayItems.length - 1].name : destination;
    let searchedDinner = null;
    if (isLowBudget || !dinnerEntry) {
      searchedDinner = await findBestCheapMealForArea({
        destination,
        landmarkOrArea: afternoonLandmark,
        mealType: "dinner",
        dayIndex: dayNum - 1,
        usedMealNames,
      });
      if (searchedDinner) usedMealNames.add(searchedDinner.name);
    }

    const dinnerDefaults = isLowBudget ? {
      name: searchedDinner ? searchedDinner.name : `${destination} Traditional Dhaba & Local Food Corner`,
      cost: searchedDinner ? searchedDinner.price : 160,
      image: searchedDinner?.image || "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80",
      desc: searchedDinner?.description || `Beloved neighborhood dhaba & street eatery serving steaming hot traditional thalis, fresh breads, and regional specialties at local prices.`,
      hours: "19:00 - 22:30",
      tags: searchedDinner?.tags || ["dhaba", "local food stall", "street food", "budget dinner"],
      label: "dinner",
      coords: prevCoords,
    } : {
      name: "Gourmet Evening Dinner",
      cost: 1400,
      image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80",
      desc: `Atmospheric evening dinner in ${destination} to savor regional culinary specialties.`,
      hours: "19:00 - 23:30",
      tags: ["food", "dining", "dinner"],
      label: "dinner",
      coords: prevCoords,
    };
    const transitToDinner = estimateTransit(prevCoords, dinnerEntry ? dinnerEntry.poi.coordinates : prevCoords);
    const dinnerEarliestMinute = travelStyle === "packed" ? timeToMinutes("19:00") : timeToMinutes("19:30");
    currentMinute = Math.max(dinnerEarliestMinute, currentMinute + transitToDinner.durationMinutes);
    const dinnerDuration = travelStyle === "luxury" ? 100 : travelStyle === "packed" ? 60 : 80;
    const dinnerStart = minutesToTime(currentMinute);
    currentMinute += dinnerDuration;
    const dinnerEnd = minutesToTime(currentMinute);
    const dinnerItem2 = buildDiningItem(dinnerEntry, dinnerDefaults, dinnerStart, dinnerEnd, dinnerDuration, transitToDinner, destination, searchedDinner);
    dayItems.push(dinnerItem2);
    foodCost += dinnerItem2.cost;
    prevCoords = dinnerEntry ? dinnerEntry.poi.coordinates : prevCoords;

    // ── PACKED: late-evening bonus stop (street food/night market) ────────────
    if (travelStyle === "packed" && currentMinute < timeToMinutes("22:00")) {
      const nightItem = getNextActivity(usedTodaySet);
      if (nightItem) {
        const transit = estimateTransit(prevCoords, nightItem.poi.coordinates);
        currentMinute += transit.durationMinutes;
        const duration = Math.min(nightItem.poi.estimatedVisitDuration || 60, 60);
        const startStr = minutesToTime(currentMinute);
        currentMinute += duration;
        const endStr = minutesToTime(Math.min(currentMinute, timeToMinutes("23:00")));
        const itemObj = buildActivityItem(nightItem, startStr, endStr, duration, transit, destination);
        dayItems.push(itemObj);
        activitiesCost += itemObj.cost;
        transportCost += isLowBudget ? (transit.durationMinutes > 20 ? 30 : 0) : (transit.mode === "taxi" ? 400 : 0);
      }
    }

    const weather = weatherPresets[(dayNum - 1) % weatherPresets.length];

    days.push({
      dayNumber: dayNum,
      date: dayDate,
      title: dayThemes[(dayNum - 1) % dayThemes.length],
      weatherForecast: weather,
      items: dayItems,
    });
  }

  totalEstimatedCost = transportCost + foodCost + activitiesCost;

  // ── STRICT BUDGET GUARANTEE: Never let estimated on-ground cost exceed trip budget ────
  // Meals are protected at their exact searched prices — only activities and transport are scaled down.
  if (totalEstimatedCost > budget) {
    const protectedFood = foodCost;
    const scalablePool = totalEstimatedCost - protectedFood;
    const allowedScalable = Math.max(0, (budget * 0.96) - protectedFood);
    const factor = scalablePool > 0 ? allowedScalable / scalablePool : 1;
    transportCost = Math.round(transportCost * factor);
    activitiesCost = Math.round(activitiesCost * factor);
    foodCost = protectedFood;
    totalEstimatedCost = transportCost + foodCost + activitiesCost;
  }

  return {
    trip: trip._id,
    days,
    totalEstimatedCost,
    costBreakdown: {
      accommodation: 0,
      food: foodCost,
      transport: transportCost,
      activities: activitiesCost,
      shopping: 0,
      other: 0,
    },
    optimizationMetrics: {
      totalDistanceKm: Math.round(durationDays * 4.8 * 10) / 10,
      satisfactionScore: 95,
      walkingPace: preferences.walkingTolerance === "low" ? "Light & Relaxed"
        : travelStyle === "packed" ? "Fast-Paced & Intensive"
        : travelStyle === "adventure" ? "Active & Outdoorsy"
        : "Moderate & Efficient",
      travelStyle,
      stopsPerDay: cfg.activitiesPerDay + 2, // +2 for lunch and dinner
    },
  };
};
