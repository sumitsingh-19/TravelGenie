/**
 * Persistent Trip Creation Wizard Draft Manager
 * Safely persists all inputs (Basics, Natural Language Prompt, AI Extracted Preferences, Constraints)
 * across page reloads, back-and-forth wizard navigation, and network hiccups.
 */

const STORAGE_KEY = "travelgenie_trip_wizard_draft";

export const getDefaultDraft = () => {
  const now = Date.now();
  return {
    // Step 1: Trip Basics
    destination: "",
    startDate: new Date(now + 86400000 * 7).toISOString().split("T")[0],
    endDate: new Date(now + 86400000 * 11).toISOString().split("T")[0],
    travelers: 2,
    budget: 35000,
    travelStyle: "Balanced",

    // Step 2: AI Natural Language Preferences
    promptText:
      "I want a relaxing trip with scenic landmarks, delicious local cuisine, and photography. I don't want too much walking.",
    understoodPreferences: null,

    // Step 3: Hard Logistics & Physical Constraints
    constraints: {
      maxDailyHours: 8,
      walkingTolerance: "medium",
      transport: ["Walking", "Public Transport"],
      dietary: [],
      accessibility: [],
      mustVisit: "",
      avoid: "",
    },

    // Session status
    tripId: null,
    lastUpdated: Date.now(),
  };
};

/**
 * Load saved wizard draft, migrating legacy sessionStorage keys if present
 */
export const getTripDraft = () => {
  const defaults = getDefaultDraft();
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY);
    let parsed = {};
    if (raw) {
      parsed = JSON.parse(raw);
    }

    // Check legacy sessionStorage keys for backward compatibility
    if (!parsed.destination) {
      const step1Raw = sessionStorage.getItem("tripWizardStep1");
      if (step1Raw) {
        try {
          const s1 = JSON.parse(step1Raw);
          parsed = { ...parsed, ...s1 };
        } catch (e) {
          console.warn("Legacy step1 migration error", e);
        }
      }
    }

    if (!parsed.understoodPreferences) {
      const step2Raw = sessionStorage.getItem("tripWizardStep2");
      if (step2Raw) {
        try {
          const s2 = JSON.parse(step2Raw);
          parsed.understoodPreferences = s2;
        } catch (e) {
          console.warn("Legacy step2 migration error", e);
        }
      }
    }

    return {
      ...defaults,
      ...parsed,
      constraints: {
        ...defaults.constraints,
        ...(parsed.constraints || {}),
      },
    };
  } catch (err) {
    console.error("Error reading trip draft:", err);
    return defaults;
  }
};

/**
 * Persist updates to draft in both localStorage and sessionStorage
 */
export const saveTripDraft = (updates) => {
  try {
    const current = getTripDraft();
    const updated = {
      ...current,
      ...updates,
      constraints: updates.constraints
        ? { ...current.constraints, ...updates.constraints }
        : current.constraints,
      lastUpdated: Date.now(),
    };

    const serialized = JSON.stringify(updated);
    localStorage.setItem(STORAGE_KEY, serialized);
    sessionStorage.setItem(STORAGE_KEY, serialized);
    return updated;
  } catch (err) {
    console.error("Error saving trip draft:", err);
    return null;
  }
};

/**
 * Clear wizard draft after itinerary generation is fully completed
 */
export const clearTripDraft = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem("tripWizardStep1");
    sessionStorage.removeItem("tripWizardStep2");
  } catch (err) {
    console.error("Error clearing trip draft:", err);
  }
};
