import Trip from "../models/Trip.js";
import POI from "../models/POI.js";
import Itinerary from "../models/Itinerary.js";
import Feedback from "../models/Feedback.js";
import { generateOptimizedItinerary } from "../optimizer/optimizer.js";
import { validateFeasibility, estimateTransit, timeToMinutes, minutesToTime } from "../optimizer/scheduling.js";
import { getPlacesForDestination } from "../services/places.service.js";
import { generatePackingList, generateCulturalGuide, findHiddenGem } from "../services/ai.service.js";
import { getHotelsForDestination } from "../services/hotel.service.js";

export const generateItinerary = async (req, res) => {
  try {
    const { tripId, force } = req.body;
    if (!tripId) {
      return res.status(400).json({ message: "tripId is required" });
    }

    const trip = await Trip.findById(tripId);
    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    if (force) {
      await POI.deleteMany({
        destination: new RegExp(trip.destination, "i"),
        name: /Panoramic Viewpoint|Artisan Promenade|Royal Culinary|Heritage Cafe & Roastery|Heritage Old Town|National Museum & Art Gallery|Authentic Local Lunch|Gourmet Evening Dinner/,
      });
    }

    // 1. Fetch available POIs for destination with enough variety for the trip duration
    const minRequired = Math.max(14, (trip.durationDays || 3) * 3 + 4);
    const pois = await getPlacesForDestination(trip.destination, minRequired);

    // 2. Fetch user feedback history
    const feedbackHistory = await Feedback.find({ user: req.user._id });

    // 3. Generate optimized itinerary
    const generatedData = await generateOptimizedItinerary({
      trip,
      availablePOIs: pois,
      feedbackHistory,
    });

    // 4. Upsert into database safely
    const itinerary = await Itinerary.findOneAndUpdate(
      { trip: trip._id },
      {
        $set: {
          days: generatedData.days,
          totalEstimatedCost: generatedData.totalEstimatedCost,
          costBreakdown: generatedData.costBreakdown,
          optimizationMetrics: generatedData.optimizationMetrics,
          lastOptimizedAt: new Date(),
        },
        $setOnInsert: {
          trip: trip._id,
          user: trip.user,
        },
      },
      { upsert: true, new: true }
    );

    res.json({ message: "Itinerary successfully optimized and generated", itinerary });
  } catch (error) {
    console.error("Generate itinerary error:", error);
    if (error.code === "BUDGET_TOO_LOW") {
      return res.status(422).json({
        message: error.message,
        code: "BUDGET_TOO_LOW",
        minimumBudget: error.minimumBudget,
        currentBudget: error.currentBudget,
      });
    }
    res.status(500).json({ message: error.message || "Failed to generate itinerary" });
  }
};

export const getItinerary = async (req, res) => {
  try {
    const { tripId } = req.params;
    let itinerary = await Itinerary.findOne({ trip: tripId }).populate("days.items.poi");

    // Check if existing itinerary was generated with legacy generic templates or has empty days
    const hasLegacyGeneric = itinerary?.days?.some((d) =>
      d.items?.some(
        (it) =>
          it.name?.includes("Panoramic Viewpoint") ||
          it.name?.includes("Royal Culinary Dining Hall") ||
          it.name?.includes("Artisan Promenade")
      )
    ) || (itinerary?.days?.length >= 3 && itinerary.days[itinerary.days.length - 1]?.items?.length <= 2);

    if (!itinerary || hasLegacyGeneric) {
      // Auto-generate or upgrade to authentic POIs
      const trip = await Trip.findById(tripId);
      if (trip) {
        const minRequired = Math.max(14, (trip.durationDays || 3) * 3 + 4);
        const pois = await getPlacesForDestination(trip.destination, minRequired);
        const feedbackHistory = await Feedback.find({ user: req.user?._id || trip.user });
        const generatedData = await generateOptimizedItinerary({ trip, availablePOIs: pois, feedbackHistory });

        itinerary = await Itinerary.findOneAndUpdate(
          { trip: trip._id },
          {
            $set: {
              ...generatedData,
              trip: trip._id,
              user: trip.user,
              lastOptimizedAt: new Date(),
            },
          },
          { upsert: true, new: true }
        );
      }
    }

    res.json({ itinerary });
  } catch (error) {
    console.error("Get itinerary error:", error);
    res.status(500).json({ message: "Failed to retrieve itinerary" });
  }
};

export const reorderItems = async (req, res) => {
  try {
    const { tripId, dayNumber, items, force } = req.body;
    const itinerary = await Itinerary.findOne({ trip: tripId });
    if (!itinerary) {
      return res.status(404).json({ message: "Itinerary not found" });
    }

    // Feasibility check
    const feasibility = validateFeasibility(items);
    if (!feasibility.isValid && !force) {
      return res.status(400).json({
        success: false,
        isFeasible: false,
        conflicts: feasibility.conflicts,
        message: "Scheduling conflict detected with opening hours or transit time.",
      });
    }

    // Update the day
    const dayIndex = itinerary.days.findIndex((d) => d.dayNumber === Number(dayNumber));
    if (dayIndex !== -1) {
      itinerary.days[dayIndex].items = items;
      await itinerary.save();
    }

    res.json({
      success: true,
      isFeasible: true,
      message: "Itinerary updated successfully",
      itinerary,
    });
  } catch (error) {
    console.error("Reorder items error:", error);
    res.status(500).json({ message: "Failed to reorder itinerary items" });
  }
};

export const replanDayWeather = async (req, res) => {
  try {
    const { tripId, dayNumber } = req.body;
    const trip = await Trip.findById(tripId);
    const itinerary = await Itinerary.findOne({ trip: tripId });

    if (!trip || !itinerary) {
      return res.status(404).json({ message: "Trip or itinerary not found" });
    }

    const dayIndex = itinerary.days.findIndex((d) => d.dayNumber === Number(dayNumber));
    if (dayIndex === -1) {
      return res.status(404).json({ message: "Day not found" });
    }

    // Find indoor alternatives
    const allPOIs = await getPlacesForDestination(trip.destination);
    const indoorPOIs = allPOIs.filter((p) => p.isIndoor && !["Restaurant", "Cafe"].includes(p.category));

    let indoorIdx = 0;
    const updatedItems = itinerary.days[dayIndex].items.map((item) => {
      // If it's an outdoor activity, swap with indoor
      if (!item.isIndoor && !["Restaurant", "Cafe"].includes(item.category) && indoorIdx < indoorPOIs.length) {
        const replacement = indoorPOIs[indoorIdx++];
        return {
          ...item.toObject(),
          poi: replacement._id,
          name: replacement.name,
          category: replacement.category,
          cost: replacement.price,
          isIndoor: true,
          coordinates: replacement.coordinates,
          whyRecommended: `Substituted with top-rated indoor venue (${replacement.name}) due to weather advisory.`,
          interestScore: 92,
          image: replacement.image,
        };
      }
      return item;
    });

    itinerary.days[dayIndex].items = updatedItems;
    itinerary.days[dayIndex].weatherForecast.alert = "Replanned: Outdoor activities replaced with weather-proof indoor venues.";
    await itinerary.save();

    res.json({ message: "Day successfully replanned for weather conditions", itinerary });
  } catch (error) {
    console.error("Replan weather error:", error);
    res.status(500).json({ message: "Failed to replan day" });
  }
};

export const deleteItem = async (req, res) => {
  try {
    const { tripId, itemId } = req.params;
    const itinerary = await Itinerary.findOne({ trip: tripId });
    if (!itinerary) {
      return res.status(404).json({ message: "Itinerary not found" });
    }

    let itemRemoved = false;
    itinerary.days.forEach((day) => {
      const initialLen = day.items.length;
      day.items = day.items.filter((item) => String(item._id) !== itemId && item.name.toLowerCase() !== itemId.toLowerCase());
      if (day.items.length < initialLen) itemRemoved = true;
    });

    if (itemRemoved) {
      await itinerary.save();
    }

    res.json({ message: "Item removed from itinerary", itinerary });
  } catch (error) {
    console.error("Delete item error:", error);
    res.status(500).json({ message: "Failed to delete item" });
  }
};

export const addItem = async (req, res) => {
  try {
    const { tripId, dayNumber, item } = req.body;
    const itinerary = await Itinerary.findOne({ trip: tripId });
    if (!itinerary) {
      return res.status(404).json({ message: "Itinerary not found" });
    }

    const day = itinerary.days.find((d) => d.dayNumber === Number(dayNumber));
    if (!day) {
      return res.status(404).json({ message: "Day not found" });
    }

    day.items.push(item);
    await itinerary.save();

    res.json({ message: "Item added to itinerary", itinerary });
  } catch (error) {
    console.error("Add item error:", error);
    res.status(500).json({ message: "Failed to add item" });
  }
};

export const setItemFeedback = async (req, res) => {
  try {
    const { tripId, itemId, poiName, category, vote } = req.body;
    const itinerary = await Itinerary.findOne({ trip: tripId });

    if (itinerary) {
      itinerary.days.forEach((day) => {
        const target = day.items.find((it) => String(it._id) === itemId || it.name === poiName);
        if (target) {
          target.userFeedback = vote;
        }
      });
      await itinerary.save();
    }

    await Feedback.create({
      user: req.user._id,
      trip: tripId,
      poiName: poiName || "Place",
      category: category || "Attraction",
      vote,
    });

    res.json({ message: `Feedback recorded: ${vote}`, itinerary });
  } catch (error) {
    console.error("Feedback error:", error);
    res.status(500).json({ message: "Failed to record feedback" });
  }
};

export const getPackingList = async (req, res) => {
  try {
    const { tripId } = req.params;
    const trip = await Trip.findById(tripId);
    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }
    const itinerary = await Itinerary.findOne({ trip: tripId });
    const weatherForecast = itinerary?.days?.[0]?.weatherForecast || null;
    const packingData = await generatePackingList(trip.destination, weatherForecast);
    res.json({ packingData });
  } catch (error) {
    console.error("Get packing list error:", error);
    res.status(500).json({ message: "Failed to generate packing checklist" });
  }
};

export const getCulturalGuide = async (req, res) => {
  try {
    const { tripId } = req.params;
    const trip = await Trip.findById(tripId);
    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }
    const guide = await generateCulturalGuide(trip.destination);
    res.json({ guide });
  } catch (error) {
    console.error("Get cultural guide error:", error);
    res.status(500).json({ message: "Failed to generate cultural guide" });
  }
};

export const addHiddenGem = async (req, res) => {
  try {
    const { tripId } = req.params;
    const { dayNumber } = req.body;
    const trip = await Trip.findById(tripId);
    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }
    const itinerary = await Itinerary.findOne({ trip: tripId });
    if (!itinerary) {
      return res.status(404).json({ message: "Itinerary not found" });
    }

    const day = itinerary.days.find((d) => d.dayNumber === Number(dayNumber || 1));
    if (!day) {
      return res.status(404).json({ message: "Day not found" });
    }

    // Collect all existing names to avoid duplicate recommendations
    const existingNames = [];
    itinerary.days.forEach((d) => {
      d.items?.forEach((it) => existingNames.push(it.name));
    });

    const gem = await findHiddenGem(trip.destination, existingNames);

    // Compute smart sequential schedule time based on last item
    let nextStartTime = "17:00";
    let nextEndTime = "18:00";
    if (day.items && day.items.length > 0) {
      const lastItem = day.items[day.items.length - 1];
      if (lastItem.endTime) {
        nextStartTime = lastItem.endTime;
        const [h, m] = nextStartTime.split(":").map(Number);
        const endH = Math.min(22, (h || 17) + 1);
        nextEndTime = `${String(endH).padStart(2, "0")}:${String(m || 0).padStart(2, "0")}`;
      }
    }

    const newItem = {
      name: gem.name,
      category: gem.category || "Activity",
      description: gem.description,
      startTime: nextStartTime,
      endTime: nextEndTime,
      duration: gem.duration || 60,
      cost: gem.cost || 0,
      isIndoor: gem.isIndoor || false,
      coordinates: gem.coordinates || { lat: 26.85, lng: 80.94 },
      openingHours: gem.openingHours || "10:00 - 19:00",
      whyRecommended: gem.whyRecommended || "Gemini AI discovered secret gem away from typical tourist crowds",
      interestScore: gem.interestScore || 95,
      image: gem.image || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80",
      tags: gem.tags || ["hidden gem", "local recommendation"],
    };

    day.items.push(newItem);
    await itinerary.save();

    res.json({ message: "Hidden gem added successfully!", newItem, itinerary });
  } catch (error) {
    console.error("Add hidden gem error:", error);
    res.status(500).json({ message: "Failed to discover hidden gem" });
  }
};

/**
 * "I'm Running Late" 1-Click Auto-Rebalance Engine
 * Shifts downstream schedule by delayMinutes, compresses durations if closing hours approach,
 * or gracefully drops low-priority non-meal activities to keep evening reservations safe.
 */
export const rebalanceDelayedSchedule = async (req, res) => {
  try {
    const { tripId } = req.params;
    const { dayNumber = 1, delayMinutes = 30 } = req.body;

    const delay = Math.max(5, Math.min(240, Number(delayMinutes) || 30));
    const dayNum = Number(dayNumber);

    const trip = await Trip.findById(tripId);
    if (!trip) return res.status(404).json({ message: "Trip not found" });

    const itinerary = await Itinerary.findOne({ trip: tripId });
    if (!itinerary) return res.status(404).json({ message: "Itinerary not found" });

    const day = itinerary.days.find((d) => d.dayNumber === dayNum);
    if (!day || !day.items || day.items.length === 0) {
      return res.status(404).json({ message: "Day has no items to rebalance" });
    }

    const droppedItems = [];
    const adjustedItems = [];
    let currentTimeMinutes = timeToMinutes(day.items[0].startTime) + delay;

    for (let i = 0; i < day.items.length; i++) {
      const item = day.items[i].toObject ? day.items[i].toObject() : { ...day.items[i] };
      const isMeal = /restaurant|cafe|food/i.test(item.category) || /lunch|dinner|breakfast/i.test(item.name);
      let duration = item.duration || 90;

      // Recalculate transit from previous item if not first
      if (adjustedItems.length > 0) {
        const prevItem = adjustedItems[adjustedItems.length - 1];
        const transit = estimateTransit(prevItem.coordinates, item.coordinates);
        item.travelTimeFromPrevious = transit.durationMinutes;
        item.travelMode = transit.mode;
        currentTimeMinutes += transit.durationMinutes;
      } else {
        item.travelTimeFromPrevious = 0;
      }

      let newStartTime = minutesToTime(currentTimeMinutes);
      let newEndTimeMinutes = currentTimeMinutes + duration;

      // Operating hours / evening cut-off check
      const isNightTime = newEndTimeMinutes > 21 * 60 + 30; // after 21:30
      const isLateSightseeing = !isMeal && newEndTimeMinutes > 19 * 60; // monuments closing around 19:00

      if (isNightTime || (isLateSightseeing && duration > 45)) {
        // Compress duration down to 45 mins to fit before closing
        if (duration > 45 && !isMeal) {
          duration = 45;
          item.duration = 45;
          newEndTimeMinutes = currentTimeMinutes + duration;
        }
      }

      // If still past night cut-off or late closing, gracefully drop lowest priority activity
      if (!isMeal && newEndTimeMinutes > 20 * 60 + 30 && adjustedItems.length >= 3) {
        droppedItems.push({
          name: item.name,
          category: item.category,
          reason: `Shifted past closing time (${minutesToTime(newEndTimeMinutes)}). Trimming to keep dinner & evening schedule intact.`
        });
        continue;
      }

      item.startTime = newStartTime;
      item.endTime = minutesToTime(newEndTimeMinutes);
      adjustedItems.push(item);
      currentTimeMinutes = newEndTimeMinutes;
    }

    day.items = adjustedItems;
    await itinerary.save();

    res.json({
      success: true,
      message: `Schedule rebalanced for Day ${dayNum}: shifted by +${delay} mins${droppedItems.length > 0 ? ` (${droppedItems.length} stop trimmed to preserve evening schedule)` : ""}.`,
      delayMinutes: delay,
      droppedItems,
      itinerary,
    });
  } catch (error) {
    console.error("Rebalance delayed schedule error:", error);
    res.status(500).json({ message: "Failed to rebalance schedule: " + error.message });
  }
};

export const getHotelsForTrip = async (req, res) => {
  try {
    const { tripId } = req.params;
    const trip = await Trip.findById(tripId);
    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    const destination = trip.destination || "Destination";
    const hotels = getHotelsForDestination(destination);

    res.json({
      success: true,
      destination,
      durationDays: trip.durationDays || 3,
      travelStyle: trip.travelStyle || "Balanced",
      hotels,
    });
  } catch (error) {
    console.error("Get hotels error:", error);
    res.status(500).json({ message: "Failed to fetch hotels: " + error.message });
  }
};

