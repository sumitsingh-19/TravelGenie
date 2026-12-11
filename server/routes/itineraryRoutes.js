import express from "express";
import {
  generateItinerary,
  getItinerary,
  reorderItems,
  replanDayWeather,
  deleteItem,
  addItem,
  setItemFeedback,
  getPackingList,
  getCulturalGuide,
  addHiddenGem,
  rebalanceDelayedSchedule,
  getHotelsForTrip,
} from "../controllers/itineraryController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.post("/generate", generateItinerary);
router.get("/:tripId", getItinerary);
router.get("/:tripId/hotels", getHotelsForTrip);
router.get("/:tripId/packing-list", getPackingList);
router.get("/:tripId/cultural-guide", getCulturalGuide);
router.post("/:tripId/hidden-gem", addHiddenGem);
router.post("/:tripId/rebalance-delay", rebalanceDelayedSchedule);
router.post("/reorder", reorderItems);
router.post("/replan", replanDayWeather);
router.post("/add", addItem);
router.delete("/:tripId/items/:itemId", deleteItem);
router.post("/feedback", setItemFeedback);

export default router;
