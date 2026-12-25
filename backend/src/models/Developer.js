import mongoose from "mongoose";

const developerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 140 },
    category: {
      type: String,
      enum: ["lead", "junior"],
      default: "junior",
    },
    role: { type: String, default: "Junior Developer", trim: true, maxlength: 120 },
    track: { type: String, default: "", trim: true, maxlength: 120 },
    photo: { type: String, default: "" },
    photoPublicId: { type: String, default: "" },
    linkedin: { type: String, default: "", trim: true, maxlength: 300 },
    github: { type: String, default: "", trim: true, maxlength: 300 },
    order: { type: Number, default: 0 },
    visible: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("Developer", developerSchema);
