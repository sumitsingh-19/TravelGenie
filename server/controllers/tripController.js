import Trip from "../models/Trip.js";
import Itinerary from "../models/Itinerary.js";
import Expense from "../models/Expense.js";

const generateShareId = () => {
  return Math.random().toString(36).substring(2, 10);
};

export const createTrip = async (req, res) => {
  try {
    const {
      title,
      destination,
      destinationImage,
      startDate,
      endDate,
      durationDays,
      travelers,
      budget,
      travelStyle,
      preferences,
    } = req.body;

    const targetDest = (destination && destination.trim()) ? destination.trim() : "Paris";
    const start = startDate ? new Date(startDate) : new Date(Date.now() + 86400000 * 7);
    const end = endDate ? new Date(endDate) : new Date(start.getTime() + 86400000 * 3);
    const calculatedDays = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1);

    const destImages = {
      paris: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80",
      goa: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80",
      manali: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=80",
      jaipur: "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80",
      bali: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
      tokyo: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80",
      kashmir: "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80",
      dubai: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
    };

    const imageToUse =
      destinationImage ||
      destImages[targetDest.toLowerCase()] ||
      "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=80";

    const trip = await Trip.create({
      title: title || `${targetDest} Adventure`,
      destination: targetDest,
      destinationImage: imageToUse,
      startDate: start,
      endDate: end,
      durationDays: durationDays || calculatedDays,
      travelers: travelers || 1,
      budget: budget || 25000,
      travelStyle: travelStyle || "Balanced",
      preferences: preferences || {},
      user: req.user._id,
      shareId: generateShareId(),
    });

    res.status(201).json({ message: "Trip created successfully", trip });
  } catch (error) {
    console.error("Create trip error:", error);
    res.status(500).json({ message: error.message || "Failed to create trip" });
  }
};

export const getUserTrips = async (req, res) => {
  try {
    const trips = await Trip.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ trips });
  } catch (error) {
    console.error("Get user trips error:", error);
    res.status(500).json({ message: "Failed to fetch trips" });
  }
};

export const getTripById = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }
    res.json({ trip });
  } catch (error) {
    console.error("Get trip by ID error:", error);
    res.status(500).json({ message: "Failed to fetch trip" });
  }
};

export const updateTrip = async (req, res) => {
  try {
    const trip = await Trip.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true }
    );
    if (!trip) {
      return res.status(404).json({ message: "Trip not found or unauthorized" });
    }
    res.json({ message: "Trip updated successfully", trip });
  } catch (error) {
    console.error("Update trip error:", error);
    res.status(500).json({ message: "Failed to update trip" });
  }
};

export const deleteTrip = async (req, res) => {
  try {
    const trip = await Trip.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!trip) {
      return res.status(404).json({ message: "Trip not found or unauthorized" });
    }
    await Itinerary.deleteMany({ trip: req.params.id });
    await Expense.deleteMany({ trip: req.params.id });
    res.json({ message: "Trip deleted successfully" });
  } catch (error) {
    console.error("Delete trip error:", error);
    res.status(500).json({ message: "Failed to delete trip" });
  }
};

export const duplicateTrip = async (req, res) => {
  try {
    const original = await Trip.findById(req.params.id);
    if (!original) {
      return res.status(404).json({ message: "Original trip not found" });
    }

    const duplicated = await Trip.create({
      title: `${original.title} (Copy)`,
      destination: original.destination,
      destinationImage: original.destinationImage,
      startDate: original.startDate,
      endDate: original.endDate,
      durationDays: original.durationDays,
      travelers: original.travelers,
      budget: original.budget,
      travelStyle: original.travelStyle,
      preferences: original.preferences,
      user: req.user._id,
      shareId: generateShareId(),
    });

    // Also copy itinerary if exists
    const originalItinerary = await Itinerary.findOne({ trip: original._id });
    if (originalItinerary) {
      await Itinerary.create({
        trip: duplicated._id,
        days: originalItinerary.days,
        totalEstimatedCost: originalItinerary.totalEstimatedCost,
        costBreakdown: originalItinerary.costBreakdown,
        optimizationMetrics: originalItinerary.optimizationMetrics,
      });
    }

    res.status(201).json({ message: "Trip duplicated successfully", trip: duplicated });
  } catch (error) {
    console.error("Duplicate trip error:", error);
    res.status(500).json({ message: "Failed to duplicate trip" });
  }
};

export const getSharedTrip = async (req, res) => {
  try {
    const trip = await Trip.findOne({ shareId: req.params.shareId });
    if (!trip) {
      return res.status(404).json({ message: "Shared trip not found" });
    }

    const itinerary = await Itinerary.findOne({ trip: trip._id });
    res.json({ trip, itinerary });
  } catch (error) {
    console.error("Get shared trip error:", error);
    res.status(500).json({ message: "Failed to load shared trip" });
  }
};
