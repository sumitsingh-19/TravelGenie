import SavedPlace from "../models/SavedPlace.js";

export const getSavedPlaces = async (req, res) => {
  try {
    const savedPlaces = await SavedPlace.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ savedPlaces });
  } catch (error) {
    console.error("Get saved places error:", error);
    res.status(500).json({ message: "Failed to fetch saved places" });
  }
};

export const toggleSavePlace = async (req, res) => {
  try {
    const { name, destination, category, rating, image, priceLevel } = req.body;

    const existing = await SavedPlace.findOne({
      user: req.user._id,
      name,
      destination,
    });

    if (existing) {
      await SavedPlace.findByIdAndDelete(existing._id);
      return res.json({ saved: false, message: "Removed from saved places" });
    }

    const saved = await SavedPlace.create({
      user: req.user._id,
      name,
      destination: destination || "Global",
      category: category || "Attraction",
      rating: rating || 4.8,
      image: image || "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80",
      priceLevel: priceLevel || "$$",
    });

    res.status(201).json({ saved: true, message: "Saved to your places", savedPlace: saved });
  } catch (error) {
    console.error("Toggle save place error:", error);
    res.status(500).json({ message: "Failed to update saved place" });
  }
};

export const deleteSavedPlace = async (req, res) => {
  try {
    const saved = await SavedPlace.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!saved) {
      return res.status(404).json({ message: "Saved place not found" });
    }
    res.json({ message: "Removed from saved places" });
  } catch (error) {
    console.error("Delete saved place error:", error);
    res.status(500).json({ message: "Failed to delete saved place" });
  }
};
