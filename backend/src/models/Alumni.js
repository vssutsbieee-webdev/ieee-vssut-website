import mongoose from "mongoose";

const alumniSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, default: "", trim: true, lowercase: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    batch: { type: String, default: "", trim: true },
    role: { type: String, default: "", trim: true },
    currentPosition: { type: String, default: "", trim: true },
    company: { type: String, default: "", trim: true },
    linkedin: { type: String, default: "", trim: true },
    advice: { type: String, default: "", trim: true },
    photo: { type: String, default: "", trim: true },
    photoPublicId: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "approved",
      index: true,
    },
    verifiedAt: { type: Date, default: null },
    order: { type: Number, default: 0 },
    visible: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("Alumni", alumniSchema);
