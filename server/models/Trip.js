import mongoose from "mongoose";

const tripSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    destination: {
      type: String,
      required: true,
      trim: true,
    },
    destinationImage: {
      type: String,
      default: "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=1200&q=80",
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    durationDays: {
      type: Number,
      required: true,
      default: 3,
    },
    travelers: {
      type: Number,
      required: true,
      default: 1,
      min: 1,
    },
    budget: {
      type: Number,
      required: true,
      default: 25000,
    },
    currency: {
      type: String,
      default: "INR",
    },
    travelStyle: {
      type: String,
      enum: ["Relaxed", "Balanced", "Packed", "Adventure", "Luxury", "Budget"],
      default: "Balanced",
    },
    status: {
      type: String,
      enum: ["Upcoming", "Completed", "Draft"],
      default: "Upcoming",
    },
    shareId: {
      type: String,
      unique: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    preferences: {
      pace: { type: String, default: "balanced" },
      interests: [{ type: String }],
      walkingTolerance: { type: String, default: "medium" },
      dietaryPreferences: [{ type: String }],
      accessibilityNeeds: [{ type: String }],
      transportPreferences: [{ type: String }],
      maxDailyHours: { type: Number, default: 8 },
      mustVisit: [{ type: String }],
      avoid: [{ type: String }],
      naturalLanguagePrompt: { type: String, default: "" },
    },
  },
  {
    timestamps: true,
  }
);

const Trip = mongoose.model("Trip", tripSchema);

export default Trip;
