import mongoose from "mongoose";

const festivalSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, index: true },
    title: { type: String, required: true, trim: true },
    tagline: { type: String, default: "", trim: true },
    description: { type: String, default: "", trim: true },
    mode: {
      type: String,
      enum: ["Offline", "Online", "Hybrid"],
      default: "Hybrid",
    },
    startDate: { type: String, default: "", trim: true }, // YYYY-MM-DD (IST)
    endDate: { type: String, default: "", trim: true }, // YYYY-MM-DD (IST)
    expiryDate: { type: String, default: "", trim: true }, // YYYY-MM-DDTHH:mm or YYYY-MM-DD (IST)
    dateRange: { type: String, default: "", trim: true },
    venue: { type: String, default: "VSSUT Campus, Burla", trim: true },
    organizer: { type: String, default: "IEEE VSSUT Student Branch", trim: true },
    posterUrl: { type: String, default: "", trim: true },
    posterPublicId: { type: String, default: "", trim: true },
    registrationEnabled: { type: Boolean, default: true },
    visible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Festival", festivalSchema);
