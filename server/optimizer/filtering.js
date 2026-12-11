/**
 * Filtering module for deterministic POI selection
 */
export const filterPOIs = (allPOIs, preferences = {}, constraints = {}) => {
  const { avoid = [], accessibilityNeeds = [], budget = 100000 } = preferences;
  const avoidList = (avoid || []).map((s) => s.toLowerCase());

  return allPOIs.filter((poi) => {
    // 1. Exclude places or categories matching avoid list
    const nameMatch = avoidList.some((av) => poi.name.toLowerCase().includes(av));
    const catMatch = avoidList.some((av) => poi.category.toLowerCase().includes(av));
    if (nameMatch || catMatch) return false;

    // 2. Accessibility requirement
    if (accessibilityNeeds && accessibilityNeeds.includes("wheelchair")) {
      if (poi.accessibility && poi.accessibility.wheelchairAccessible === false) {
        return false;
      }
    }

    // 3. Price check against single-ticket absurdity
    const maxSingleTicket = budget <= 5000 ? Math.max(150, budget * 0.15) : Math.max(500, budget * 0.35);
    if (poi.price > maxSingleTicket) {
      return false;
    }

    return true;
  });
};
