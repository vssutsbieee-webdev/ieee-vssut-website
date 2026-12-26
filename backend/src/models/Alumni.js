import mongoose from "mongoose";

const alumniSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    batch: { type: String, default: "", trim: true },
    role: { type: String, default: "", trim: true },
    currentPosition: { type: String, default: "", trim: true },
    company: { type: String, default: "", trim: true },
    linkedin: { type: String, default: "", trim: true },
    advice: { type: String, default: "", trim: true },
    photo: { type: String, default: "", trim: true },
    photoPublicId: { type: String, default: "", trim: true },
    order: { type: Number, default: 0 },
    visible: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("Alumni", alumniSchema);
