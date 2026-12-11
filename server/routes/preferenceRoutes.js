import express from "express";
import { parsePreferences } from "../controllers/preferenceController.js";

const router = express.Router();

router.post("/parse", parsePreferences);

export default router;
