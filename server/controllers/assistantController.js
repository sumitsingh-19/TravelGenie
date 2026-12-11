import Trip from "../models/Trip.js";
import Itinerary from "../models/Itinerary.js";
import Expense from "../models/Expense.js";
import { processAssistantQuery } from "../services/ai.service.js";

export const chatWithAssistant = async (req, res) => {
  try {
    const { message, tripId } = req.body;

    if (!message) {
      return res.status(400).json({ message: "Message is required" });
    }

    let trip = null;
    let itinerary = null;
    let expenses = [];

    if (tripId) {
      trip = await Trip.findById(tripId);
      itinerary = await Itinerary.findOne({ trip: tripId });
      expenses = await Expense.find({ trip: tripId });
    } else {
      // Find latest trip for user
      trip = await Trip.findOne({ user: req.user._id }).sort({ createdAt: -1 });
      if (trip) {
        itinerary = await Itinerary.findOne({ trip: trip._id });
        expenses = await Expense.find({ trip: trip._id });
      }
    }

    const { reply, action } = await processAssistantQuery({
      message,
      trip,
      itinerary,
      expenses,
    });

    let actionExecuted = false;

    // Execute deterministic action if requested by AI
    if (action && action.type === "REMOVE_POI" && itinerary && action.targetName) {
      const targetLower = action.targetName.toLowerCase();
      itinerary.days.forEach((day) => {
        day.items = day.items.filter(
          (it) => !it.name.toLowerCase().includes(targetLower)
        );
      });
      await itinerary.save();
      actionExecuted = true;
    }

    res.json({
      reply,
      action,
      actionExecuted,
      updatedItinerary: actionExecuted ? itinerary : null,
    });
  } catch (error) {
    console.error("Assistant chat error:", error);
    res.status(500).json({ message: "Failed to process assistant query" });
  }
};
