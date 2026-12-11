import mongoose from "mongoose";

const poiSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    destination: {
      type: String,
      required: true,
      index: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        "Attraction",
        "Museum",
        "Park",
        "Restaurant",
        "Cafe",
        "Shopping",
        "Activity",
        "Hotel",
        "Beach",
        "Historical",
        "Nightlife"
      ],
    },
    description: {
      type: String,
      default: "",
    },
    rating: {
      type: Number,
      default: 4.5,
      min: 0,
      max: 5,
    },
    reviewsCount: {
      type: Number,
      default: 120,
    },
    price: {
      type: Number,
      default: 0,
    },
    priceLevel: {
      type: String,
      enum: ["Free", "$", "$$", "$$$", "$$$$"],
      default: "$$",
    },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    openingHours: {
      open: { type: String, default: "09:00" }, // "09:00"
      close: { type: String, default: "18:00" }, // "18:00"
      closedDays: [{ type: String }], // e.g. ["Monday"]
    },
    estimatedVisitDuration: {
      type: Number, // in minutes
      default: 90,
    },
    isIndoor: {
      type: Boolean,
      default: false,
    },
    accessibility: {
      wheelchairAccessible: { type: Boolean, default: true },
      audioGuide: { type: Boolean, default: false },
    },
    tags: [{ type: String }],
    image: {
      type: String,
      default: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80",
    },
  },
  {
    timestamps: true,
  }
);

const POI = mongoose.model("POI", poiSchema);

export default POI;
