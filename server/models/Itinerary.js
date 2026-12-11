import mongoose from "mongoose";

const itineraryItemSchema = new mongoose.Schema({
  poi: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "POI",
  },
  name: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    default: "Attraction",
  },
  startTime: {
    type: String,
    required: true, // "09:00"
  },
  endTime: {
    type: String,
    required: true, // "11:00"
  },
  duration: {
    type: Number, // in minutes
    default: 90,
  },
  cost: {
    type: Number,
    default: 0,
  },
  isIndoor: {
    type: Boolean,
    default: false,
  },
  coordinates: {
    lat: { type: Number, default: 0 },
    lng: { type: Number, default: 0 },
  },
  travelTimeFromPrevious: {
    type: Number, // minutes
    default: 15,
  },
  travelMode: {
    type: String,
    enum: ["walking", "transit", "taxi", "drive"],
    default: "walking",
  },
  whyRecommended: {
    type: String,
    default: "Recommended based on your travel interests and geographic convenience.",
  },
  interestScore: {
    type: Number,
    default: 90,
  },
  userFeedback: {
    type: String,
    enum: ["like", "dislike", null],
    default: null,
  },
  notes: {
    type: String,
    default: "",
  },
  image: {
    type: String,
    default: "",
  },
  description: {
    type: String,
    default: "",
  },
  rating: {
    type: Number,
    default: 4.7,
  },
  openingHours: {
    type: String,
    default: "09:00 - 18:00",
  },
  destination: {
    type: String,
    default: "",
  },
  tags: [{ type: String }],
});

const dayPlanSchema = new mongoose.Schema({
  dayNumber: {
    type: Number,
    required: true,
  },
  date: {
    type: Date,
  },
  title: {
    type: String,
    default: "Exploration & Sightseeing",
  },
  weatherForecast: {
    condition: { type: String, default: "Sunny" },
    temp: { type: Number, default: 24 },
    rainProbability: { type: Number, default: 10 },
    icon: { type: String, default: "sun" },
    alert: { type: String, default: null },
  },
  items: [itineraryItemSchema],
});

const itinerarySchema = new mongoose.Schema(
  {
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trip",
      required: true,
      unique: true,
    },
    days: [dayPlanSchema],
    totalEstimatedCost: {
      type: Number,
      default: 0,
    },
    costBreakdown: {
      accommodation: { type: Number, default: 0 },
      food: { type: Number, default: 0 },
      transport: { type: Number, default: 0 },
      activities: { type: Number, default: 0 },
      shopping: { type: Number, default: 0 },
      other: { type: Number, default: 0 },
    },
    optimizationMetrics: {
      totalDistanceKm: { type: Number, default: 12.5 },
      satisfactionScore: { type: Number, default: 94 },
      walkingPace: { type: String, default: "Moderate" },
    },
  },
  {
    timestamps: true,
  }
);

const Itinerary = mongoose.model("Itinerary", itinerarySchema);

export default Itinerary;
