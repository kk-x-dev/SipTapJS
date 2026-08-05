// models/EmployeeProfile.js
import mongoose from "mongoose";

const employeeProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,   // ← only this is required at creation
      unique: true,
    },
    employeeCode: {
      type: String,
      unique: true,
      sparse: true,     // ← allows multiple nulls on unique field
      trim: true,
      uppercase: true,
    },
    firstName: { type: String, trim: true, default: null },
    lastName: { type: String, trim: true, default: null },
    department: { type: String, trim: true, default: null },
    deskZone: { type: String, trim: true, default: null },
    profilePhotoUrl: { type: String, default: null },
  },
  {
    timestamps: true,
    collection: "employee_profiles",
  }
);

// delivery route query — zone + code
employeeProfileSchema.index({ deskZone: 1, employeeCode: 1 });

export default mongoose.model("EmployeeProfile", employeeProfileSchema);