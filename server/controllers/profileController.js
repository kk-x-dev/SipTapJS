import { body, validationResult } from "express-validator";
import User from "../models/User.js";
import EmployeeProfile from "../models/EmployeeProfile.js";
import SellerProfile from "../models/SellerProfile.js";

// ── Helper: get the correct profile model for a role ──
const getProfileModel = (role) => {
  if (role === "EMPLOYEE") return EmployeeProfile;
  if (role === "SELLER") return SellerProfile;
  return null;
};

// ── Validation rules for profile completion ──
export const completeProfileValidation = [
  // EMPLOYEE fields
  body("employeeCode")
    .if((value, { req }) => req.user?.role === "EMPLOYEE")
    .notEmpty()
    .withMessage("Employee code is required")
    .trim()
    .toUpperCase(),

  body("firstName")
    .if((value, { req }) => req.user?.role === "EMPLOYEE")
    .notEmpty()
    .withMessage("First name is required")
    .trim(),

  body("lastName")
    .if((value, { req }) => req.user?.role === "EMPLOYEE")
    .notEmpty()
    .withMessage("Last name is required")
    .trim(),

  body("department")
    .if((value, { req }) => req.user?.role === "EMPLOYEE")
    .notEmpty()
    .withMessage("Department is required")
    .trim(),

  body("deskZone")
    .if((value, { req }) => req.user?.role === "EMPLOYEE")
    .notEmpty()
    .withMessage("Desk zone is required")
    .trim(),

  // SELLER fields
  body("vendorName")
    .if((value, { req }) => req.user?.role === "SELLER")
    .notEmpty()
    .withMessage("Vendor name is required")
    .trim(),

  body("contactNumber")
    .if((value, { req }) => req.user?.role === "SELLER")
    .notEmpty()
    .withMessage("Contact number is required")
    .trim(),
];

/**
 * @desc    Complete user profile (first-time setup)
 * @route   PATCH /api/profile/complete
 * @access  Private (protect only — no checkProfileComplete)
 */
export const completeProfile = async (req, res, next) => {
  try {
    // STEP 1 — check not already complete
    if (req.user.isProfileComplete === true) {
      return res.status(400).json({
        success: false,
        message: "Profile already completed",
      });
    }

    // STEP 2 — validate required fields based on role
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

    const { role, _id: userId } = req.user;
    const ProfileModel = getProfileModel(role);

    if (!ProfileModel) {
      return res.status(400).json({
        success: false,
        message: "Profile completion is not available for this role",
      });
    }

    // STEP 3 — check employeeCode uniqueness (EMPLOYEE only)
    if (role === "EMPLOYEE") {
      const { employeeCode } = req.body;
      const existingCode = await EmployeeProfile.findOne({
        employeeCode: employeeCode.trim().toUpperCase(),
      });

      if (existingCode) {
        return res.status(409).json({
          success: false,
          message: "Employee code already in use",
        });
      }
    }

    // STEP 4 — find profile document by userId
    const profile = await ProfileModel.findOne({ userId });

    if (!profile) {
      return res.status(500).json({
        success: false,
        message: "Profile document missing. Contact admin.",
      });
    }

    // STEP 5 — update profile fields (only fields that belong to that role)
    // Store original values for potential rollback
    const originalValues = {};

    if (role === "EMPLOYEE") {
      const fields = [
        "employeeCode",
        "firstName",
        "lastName",
        "department",
        "deskZone",
      ];
      for (const field of fields) {
        originalValues[field] = profile[field];
        profile[field] = req.body[field];
      }
      // Ensure employeeCode is uppercase after assignment
      profile.employeeCode = profile.employeeCode?.trim().toUpperCase();
    }

    if (role === "SELLER") {
      const fields = ["vendorName", "contactNumber"];
      for (const field of fields) {
        originalValues[field] = profile[field];
        profile[field] = req.body[field];
      }
    }

    await profile.save();

    // STEP 6 — flip isProfileComplete on User
    try {
      await User.findByIdAndUpdate(userId, { isProfileComplete: true });
    } catch (userUpdateError) {
      // ⚠️ ROLLBACK — revert profile fields back to original values
      for (const [field, value] of Object.entries(originalValues)) {
        profile[field] = value;
      }
      await profile.save();

      return res.status(500).json({
        success: false,
        message: "Profile update failed. Try again.",
      });
    }

    // STEP 7 — return updated profile
    // Remove mongoose internals from response
    const profileData = profile.toObject();
    delete profileData.__v;

    return res.status(200).json({
      success: true,
      message: "Profile completed successfully",
      data: { profile: profileData },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current user's full profile
 * @route   GET /api/profile/me
 * @access  Private (protect + checkProfileComplete)
 */
export const getMyProfile = async (req, res, next) => {
  try {
    const { _id: userId, role, email, isActive } = req.user;
    const ProfileModel = getProfileModel(role);

    if (!ProfileModel) {
      return res.status(400).json({
        success: false,
        message: "No profile available for this role",
      });
    }

    const profile = await ProfileModel.findOne({ userId }).lean();

    if (!profile) {
      return res.status(500).json({
        success: false,
        message: "Profile document missing. Contact admin.",
      });
    }

    // Remove internal fields from profile
    delete profile.__v;
    delete profile._id;
    delete profile.userId;

    return res.status(200).json({
      success: true,
      data: {
        email,
        role,
        isActive,
        profile,
      },
    });
  } catch (error) {
    next(error);
  }
};
