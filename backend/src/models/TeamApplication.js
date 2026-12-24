import mongoose from "mongoose";

const teamApplicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    rollNumber: { type: String, default: "", trim: true, maxlength: 60 },
    branch: { type: String, default: "", trim: true, maxlength: 120 },
    year: { type: String, default: "", trim: true, maxlength: 40 },
    preferredTeam: { type: String, required: true, trim: true, maxlength: 100 },
    skills: { type: String, default: "", trim: true, maxlength: 500 },
    motivation: { type: String, default: "", trim: true, maxlength: 1500 },
    portfolioUrl: { type: String, default: "", trim: true, maxlength: 300 },
    status: {
      type: String,
      enum: ["pending", "shortlisted", "accepted", "rejected"],
      default: "pending",
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model("TeamApplication", teamApplicationSchema);
