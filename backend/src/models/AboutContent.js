import mongoose from "mongoose";

const pillarSchema = new mongoose.Schema(
  {
    number: { type: String, default: "01" },
    title: { type: String, required: true },
    description: { type: String, default: "" },
  },
  { _id: true }
);

const statSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    value: { type: String, required: true },
  },
  { _id: true }
);

const aboutContentSchema = new mongoose.Schema(
  {
    key: { type: String, default: "main", unique: true },
    bannerEyebrow: { type: String, default: "ABOUT VSSUT SB" },
    bannerTitle: { type: String, default: "Welcome to IEEE VSSUT" },
    bannerDescription: { type: String, default: "" },
    cardLabel: { type: String, default: "AT A GLANCE" },
    cardTitle: { type: String, default: "VSSUT, Burla · Odisha" },
    cardText: { type: String, default: "" },
    sectionEyebrow: { type: String, default: "WHO WE ARE" },
    sectionHeading: {
      type: String,
      default: "Engineering beyond the classroom",
    },
    paragraphs: { type: [String], default: [] },
    imageUrl: { type: String, default: "/images/about-campus.jpg" },
    imagePublicId: { type: String, default: "" },
    imageCaption: {
      type: String,
      default: "Veer Surendra Sai University of Technology, Burla",
    },
    universityUrl: { type: String, default: "https://www.vssut.ac.in" },
    pillars: { type: [pillarSchema], default: [] },
    stats: { type: [statSchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model("AboutContent", aboutContentSchema);
