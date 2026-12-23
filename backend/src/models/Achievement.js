import mongoose from "mongoose";

const achievementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    year: { type: String, default: "2026" },
    date: { type: String, default: "" },
    recipient: { type: String, default: "" },
    awardType: { type: String, default: "Recognition" },
    imageUrl: { type: String, default: "" },
    imagePublicId: { type: String, default: "" },
    link: { type: String, default: "" },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Achievement", achievementSchema);
