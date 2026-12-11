/**
 * Multi-factor interest scoring module with explainable reasons
 */
export const scorePOI = (poi, preferences = {}, feedbackHistory = []) => {
  let score = 50; // base score
  const reasons = [];

  const interests = (preferences.interests || []).map((i) => i.toLowerCase());
  const travelStyle = (preferences.travelStyle || "Balanced").toLowerCase();

  // 1. Category and Tag Matching (+25 max)
  const categoryLower = poi.category.toLowerCase();
  const poiTags = (poi.tags || []).map((t) => t.toLowerCase());

  const matchedInterests = interests.filter(
    (int) => categoryLower.includes(int) || poiTags.some((tag) => tag.includes(int))
  );

  if (matchedInterests.length > 0) {
    score += Math.min(25, matchedInterests.length * 12);
    reasons.push(`Matches your passion for ${matchedInterests.join(", ")}`);
  }

  // 2. Travel Style Compatibility (+15 max)
  if (travelStyle === "relaxed" && (categoryLower === "beach" || categoryLower === "park" || poi.estimatedVisitDuration <= 90)) {
    score += 12;
    reasons.push("Perfect fit for a relaxed, unhurried pace");
  } else if (travelStyle === "adventure" && (categoryLower === "activity" || poiTags.includes("adventure") || poiTags.includes("hiking"))) {
    score += 15;
    reasons.push("Thrilling outdoor adventure activity");
  } else if (travelStyle === "luxury" && (poi.priceLevel === "$$$" || poi.priceLevel === "$$$$")) {
    score += 12;
    reasons.push("Premium experience tailored for luxury travel");
  } else if (travelStyle === "budget" && (poi.priceLevel === "Free" || poi.priceLevel === "$" || poi.price <= 200)) {
    score += 18;
    reasons.push("High value experience that saves on your budget");
  } else {
    score += 8;
  }

  // 3. Rating & Quality (+15 max)
  if (poi.rating >= 4.7) {
    score += 14;
    reasons.push(`Top-rated destination (${poi.rating}★ from travelers)`);
  } else if (poi.rating >= 4.3) {
    score += 10;
    reasons.push(`Popular and well-reviewed (${poi.rating}★)`);
  }

  // 4. Budget & Price Optimization (+25 max or penalty)
  const tripBudget = preferences.budget || 20000;
  const isLowBudget = tripBudget <= 5000 || travelStyle === "budget";
  const poiText = `${poi.name} ${poi.description || ""} ${(poi.tags || []).join(" ")}`.toLowerCase();
  const isFoodStall = /food stall|street food|dhaba|local food|chaat|bhojanalaya|local eatery|street eat|night market/i.test(poiText) || (poi.price > 0 && poi.price <= 180);
  const isCafe = categoryLower === "cafe" || poiText.includes("cafe") || poiText.includes("roastery") || poiText.includes("coffee");

  if (isLowBudget) {
    // When budget is low, prioritize free and cheap places
    if (poi.price === 0) {
      score += 25;
      reasons.push("Free admission — maximum value for your budget");
    } else if (poi.price <= 100) {
      score += 20;
      reasons.push("Extremely affordable entry fee (₹" + poi.price + ")");
    } else if (poi.price <= 300) {
      score += 10;
      reasons.push("Budget-friendly stop");
    } else if (poi.price > 800) {
      score -= 35; // Heavy penalty for expensive places on low budget
    }

    // Food preferences for low budget: recommend local food stalls/dhabas, NOT cafes
    if (isFoodStall) {
      score += 25;
      reasons.push("Authentic local food stall serving delicious street specialties within budget");
    } else if (isCafe) {
      score -= 40; // Penalize cafes when budget is low
    }
  } else {
    // Standard budget evaluation
    if (poi.price <= tripBudget * 0.05) {
      score += 10;
      reasons.push("Comfortably within your daily budget");
    } else if (poi.price <= tripBudget * 0.15) {
      score += 6;
    }
  }

  // 5. Dynamic Feedback Loop (+15 or -35)
  // If user has previously liked or disliked similar categories
  const userFeedbackForCat = feedbackHistory.filter(
    (f) => f.category && f.category.toLowerCase() === categoryLower
  );

  userFeedbackForCat.forEach((f) => {
    if (f.vote === "like") {
      score += 10;
      reasons.push(`Boosted because you liked other ${poi.category}s`);
    } else if (f.vote === "dislike") {
      score -= 25;
    }
  });

  // Normalize score between 40 and 99
  const normalizedScore = Math.min(99, Math.max(40, Math.round(score)));

  // Fallback reason if none were pushed
  if (reasons.length === 0) {
    reasons.push("Highly recommended landmark for this destination");
    reasons.push("Convenient hours and great traveler reception");
  }

  return {
    score: normalizedScore,
    reasons: reasons.slice(0, 3), // Return top 3 compelling reasons
  };
};
