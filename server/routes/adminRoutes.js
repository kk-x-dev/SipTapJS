import { Router } from "express";
import protect, { authorize } from "../middleware/authMiddleware.js";
import {
  registerUser,
  adminRegisterValidation,
} from "../controllers/adminController.js";

const router = Router();

// Protected route: Admin only
router.post(
  "/register",
  protect,
  authorize("ADMIN"),
  adminRegisterValidation,
  registerUser
);

export default router;
