import express from "express";
import {
  getGroupDetails,
  addGroupMember,
  castVote,
} from "../controllers/groupController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/:tripId", getGroupDetails);
router.post("/:tripId/members", addGroupMember);
router.post("/:tripId/vote", castVote);

export default router;
