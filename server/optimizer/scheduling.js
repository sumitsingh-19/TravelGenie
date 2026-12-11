/**
 * Scheduling, travel time calculation, and feasibility validation module
 */

export const timeToMinutes = (timeStr) => {
  if (!timeStr) return 0;
  const [hours, minutes] = timeStr.split(":").map(Number);
  return hours * 60 + (minutes || 0);
};

export const minutesToTime = (totalMinutes) => {
  const normalized = Math.max(0, Math.min(23 * 60 + 59, Math.round(totalMinutes)));
  const hours = Math.floor(normalized / 60);
  const minutes = normalized % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
};

/**
 * Calculate distance in kilometers between two GPS coordinates
 */
export const calculateDistanceKm = (coord1, coord2) => {
  if (!coord1 || !coord2 || !coord1.lat || !coord2.lat) return 1.5;
  const R = 6371; // Earth radius in km
  const dLat = ((coord2.lat - coord1.lat) * Math.PI) / 180;
  const dLon = ((coord2.lng - coord1.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((coord1.lat * Math.PI) / 180) *
      Math.cos((coord2.lat * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
};

/**
 * Estimate transit time and mode
 */
export const estimateTransit = (coord1, coord2) => {
  const dist = calculateDistanceKm(coord1, coord2);
  if (dist <= 1.5) {
    const mins = Math.max(8, Math.round((dist / 4.5) * 60));
    return { durationMinutes: mins, mode: "walking", distanceKm: dist };
  } else if (dist <= 6) {
    const mins = Math.max(15, Math.round((dist / 22) * 60) + 7);
    return { durationMinutes: mins, mode: "transit", distanceKm: dist };
  } else {
    const mins = Math.max(20, Math.round((dist / 35) * 60) + 10);
    return { durationMinutes: mins, mode: "taxi", distanceKm: dist };
  }
};

/**
 * Feasibility Check for reordering / editing an itinerary
 */
export const validateFeasibility = (items) => {
  const conflicts = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const startMin = timeToMinutes(item.startTime);
    const endMin = timeToMinutes(item.endTime);

    // 1. Check end time after start time
    if (endMin <= startMin) {
      conflicts.push({
        item: item.name,
        reason: `End time (${item.endTime}) cannot be earlier than start time (${item.startTime}).`,
      });
    }

    // 2. Check overlap with previous item
    if (i > 0) {
      const prevItem = items[i - 1];
      const prevEndMin = timeToMinutes(prevItem.endTime);
      const transitNeeded = item.travelTimeFromPrevious || 10;

      if (startMin < prevEndMin + transitNeeded) {
        conflicts.push({
          item: item.name,
          reason: `Not enough transit time after "${prevItem.name}". Needed: ${transitNeeded} min, available: ${Math.max(0, startMin - prevEndMin)} min.`,
        });
      }
    }

    // 3. Check opening hours if POI data is attached
    if (item.poi && item.poi.openingHours) {
      const { open, close } = item.poi.openingHours;
      if (open && close) {
        const openMin = timeToMinutes(open);
        const closeMin = timeToMinutes(close);

        if (startMin < openMin) {
          conflicts.push({
            item: item.name,
            reason: `Opens at ${open}, but scheduled at ${item.startTime}.`,
          });
        }
        if (endMin > closeMin) {
          conflicts.push({
            item: item.name,
            reason: `Closes at ${close}, but scheduled until ${item.endTime}.`,
          });
        }
      }
    }
  }

  return {
    isValid: conflicts.length === 0,
    conflicts,
  };
};
