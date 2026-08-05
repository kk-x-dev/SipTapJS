// models/SellerProfile.js
import mongoose from "mongoose";

const sellerProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,   // ← only this is required at creation
      unique: true,
    },
    vendorName:     { type: String, trim: true, default: null },
    contactNumber:  { type: String, trim: true, default: null },
  },
  {
    timestamps: true,
    collection: "seller_profiles",
  }
);

export default mongoose.model("SellerProfile", sellerProfileSchema);