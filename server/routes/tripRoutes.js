import express from "express";
import {
  createTrip,
  getUserTrips,
  getTripById,
  updateTrip,
  deleteTrip,
  duplicateTrip,
  getSharedTrip,
} from "../controllers/tripController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public share route
router.get("/share/:shareId", getSharedTrip);

// Protected routes
router.use(protect);
router.post("/", createTrip);
router.get("/", getUserTrips);
router.get("/:id", getTripById);
router.put("/:id", updateTrip);
router.delete("/:id", deleteTrip);
router.post("/:id/duplicate", duplicateTrip);

export default router;
