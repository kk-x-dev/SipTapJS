import { body, validationResult } from "express-validator";
import User from "../models/User.js";
import EmployeeProfile from "../models/EmployeeProfile.js";
import SellerProfile from "../models/SellerProfile.js";
import AdminProfile from "../models/AdminProfile.js";

// ── Validation rules for Admin User Registration ──
export const adminRegisterValidation = [
  body("email")
    .isEmail()
    .withMessage("Please provide a valid email address")
    .normalizeEmail(),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long"),
  body("role")
    .isIn(["EMPLOYEE", "SELLER", "ADMIN"])
    .withMessage("Role must be EMPLOYEE, SELLER, or ADMIN"),
];

/**
 * @desc    Admin registers a new user (EMPLOYEE, SELLER, or ADMIN) and creates an initial profile document
 * @route   POST /api/admin/register
 * @access  Private (Admin only)
 */
export const registerUser = async (req, res, next) => {
  try {
    // 1. Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array().map((err) => ({
          field: err.path,
          message: err.msg,
        })),
      });
    }

    const { email, password, role } = req.body;

    // 2. Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    // 3 & 4. Save User document (password is hashed automatically via pre-save hook with salt round 12)
    const isProfileComplete = role === "ADMIN";
    const user = new User({
      email,
      password,
      role,
      isProfileComplete,
    });

    const savedUser = await user.save();

    // 5. Instantiating profile document based on role
    let profile;
    if (role === "EMPLOYEE") {
      profile = new EmployeeProfile({ userId: savedUser._id });
    } else if (role === "SELLER") {
      profile = new SellerProfile({ userId: savedUser._id });
    } else if (role === "ADMIN") {
      profile = new AdminProfile({ userId: savedUser._id, name: savedUser.email });
    }

    // Rollback strategy: if profile save fails, delete created user document
    try {
      await profile.save();
    } catch (profileError) {
      await User.findByIdAndDelete(savedUser._id);
      return res.status(500).json({
        success: false,
        message: "Registration failed. Please try again.",
      });
    }

    // 6. Return success response (never return password or hash)
    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: {
        userId: savedUser._id,
        email: savedUser.email,
        role: savedUser.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Admin deactivates a user account (Soft delete)
 * @route   PATCH /api/admin/users/:id/deactivate
 * @access  Private (Admin only)
 */
export const deactivateUser = async (req, res, next) => {
  try {
    // 1. Get userId from req.params.id
    const { id: userId } = req.params;

    // 2. Block if admin is deleting themselves
    const currentAdminId = (req.user._id || req.user.id).toString();
    if (currentAdminId === userId.toString()) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete your own account",
      });
    }

    // 3. Find user by id → 404 if not found
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // 4. Block if already inactive
    if (user.isActive === false) {
      return res.status(400).json({
        success: false,
        message: "User already deactivated",
      });
    }

    // 5. SOFT DELETE — do not hard delete
    user.isActive = false;
    user.deactivatedAt = Date.now();

    // 6. Save user (no rollback needed if user.save fails)
    await user.save();

    // 7. Response
    return res.status(200).json({
      success: true,
      message: "User deactivated successfully",
    });
  } catch (error) {
    next(error);
  }
};

