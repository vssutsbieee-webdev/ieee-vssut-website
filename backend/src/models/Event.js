import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, index: true },
    title: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["upcoming", "live", "past"],
      default: "upcoming",
    },
    category: { type: String, default: "General" },
    dateRange: { type: String, default: "" },
    displayDate: { type: String, default: "" },
    time: { type: String, default: "" },
    venue: { type: String, default: "VSSUT Campus, Burla" },
    managedBy: { type: [String], default: ["IEEE VSSUT Student Branch"] },
    poster: { type: String, default: "" },
    posterPublicId: { type: String, default: "" },
    theme: {
      type: String,
      enum: ["navy", "blue", "slate", "deep"],
      default: "navy",
    },
    shortLabel: { type: String, default: "IEEE VSSUT SB" },
    description: { type: String, default: "" },
    registrationUrl: { type: String, default: "" },
    contact: { type: String, default: "IEEE VSSUT Student Branch · Burla, Odisha" },
    coordinator: { type: String, default: "" },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Event", eventSchema);
