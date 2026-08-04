import { Router } from "express";
import protect, { authorize } from "../middleware/authMiddleware.js";
import {
  register,
  registerValidation,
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
router.post("/register", protect, authorize("ADMIN"), registerValidation, register);
router.get("/me", protect, getMe);

export default router;
