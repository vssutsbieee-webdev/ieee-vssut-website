import mongoose from "mongoose";

const societySchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, index: true },
    code: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ["Society", "Council", "Affinity Group", "Community"],
      default: "Society",
    },
    logo: { type: String, default: "" },
    logoPublicId: { type: String, default: "" },
    logoDark: { type: String, default: "" },
    logoDarkPublicId: { type: String, default: "" },
    description: { type: String, default: "" },
    facultyAdvisor: { type: String, default: "" },
    leads: { type: [String], default: [] },
    link: { type: String, default: "" },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Society", societySchema);
