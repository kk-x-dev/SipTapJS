import { Router } from "express";
import protect, { authorize } from "../middleware/authMiddleware.js";
import {
  registerUser,
  adminRegisterValidation,
  deactivateUser,
} from "../controllers/adminController.js";

const router = Router();

// All admin routes require protect + authorize("ADMIN")
router.use(protect, authorize("ADMIN"));

// Register a new user
router.post("/register", adminRegisterValidation, registerUser);

// Deactivate a user (soft delete)
router.patch("/users/:id/deactivate", deactivateUser);
// Delete a user (hard delete)
router.delete("/users/:id", deactivateUser);

export default router;
