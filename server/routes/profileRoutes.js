import { Router } from "express";
import protect from "../middleware/authMiddleware.js";
import checkProfileComplete from "../middleware/checkProfileComplete.js";
import {
  completeProfile,
  completeProfileValidation,
  getMyProfile,
} from "../controllers/profileController.js";

const router = Router();

// Complete profile — protect only, NO checkProfileComplete
// This is the gate-opener; must be accessible to incomplete profiles
router.patch("/complete", protect, completeProfileValidation, completeProfile);

// Get my profile — protect + checkProfileComplete
router.get("/me", protect, checkProfileComplete, getMyProfile);

export default router;
