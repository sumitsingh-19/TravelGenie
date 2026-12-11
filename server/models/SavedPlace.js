import mongoose from "mongoose";

const savedPlaceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    destination: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      default: "Attraction",
    },
    rating: {
      type: Number,
      default: 4.8,
    },
    image: {
      type: String,
      default: "",
    },
    priceLevel: {
      type: String,
      default: "$$",
    },
    notes: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

savedPlaceSchema.index({ user: 1, name: 1, destination: 1 }, { unique: true });

const SavedPlace = mongoose.model("SavedPlace", savedPlaceSchema);

export default SavedPlace;
