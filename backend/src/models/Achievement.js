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
    images: {
      type: [
        new mongoose.Schema(
          {
            url: { type: String, required: true, trim: true },
            publicId: { type: String, default: "", trim: true },
            caption: { type: String, default: "", trim: true },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
    link: { type: String, default: "" },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Achievement", achievementSchema);
