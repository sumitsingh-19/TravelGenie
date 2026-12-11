import express from "express";
import {
  getFeaturedDestinations,
  searchPOIs,
  getPOIsByDestination,
} from "../controllers/poiController.js";

const router = express.Router();

router.get("/featured", getFeaturedDestinations);
router.get("/search", searchPOIs);
router.get("/destination/:destination", getPOIsByDestination);

export default router;
