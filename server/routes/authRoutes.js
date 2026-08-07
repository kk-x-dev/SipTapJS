import { Router } from "express";
import protect from "../middleware/authMiddleware.js";
import checkProfileComplete from "../middleware/checkProfileComplete.js";
import {
  login,
  loginValidation,
  refresh,
  logout,
  getMe,
} from "../controllers/authController.js";

const router = Router();

// Public routes
router.post("/login", loginValidation, login);
router.post("/refresh", refresh);
router.post("/logout", logout);

// Protected routes
router.get("/me", protect, checkProfileComplete, getMe);

export default router;
