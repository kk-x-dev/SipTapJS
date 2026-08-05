import mongoose from "mongoose";

const adminProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID reference is required"],
      unique: true,
    },
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    contactNumber: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
    collection: "admin_profiles",
  }
);

const AdminProfile = mongoose.model("AdminProfile", adminProfileSchema);

export default AdminProfile;
