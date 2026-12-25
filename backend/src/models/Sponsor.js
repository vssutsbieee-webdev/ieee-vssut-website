import mongoose from "mongoose";

const sponsorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 140 },
    logo: { type: String, default: "" },
    logoPublicId: { type: String, default: "" },
    website: { type: String, default: "", trim: true, maxlength: 300 },
    type: {
      type: String,
      enum: ["sponsor", "collaborator"],
      default: "sponsor",
    },
    order: { type: Number, default: 0 },
    visible: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("Sponsor", sponsorSchema);
