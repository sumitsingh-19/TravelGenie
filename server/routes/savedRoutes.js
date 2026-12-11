import express from "express";
import {
  getSavedPlaces,
  toggleSavePlace,
  deleteSavedPlace,
} from "../controllers/savedController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/", getSavedPlaces);
router.post("/", toggleSavePlace);
router.delete("/:id", deleteSavedPlace);

export default router;
