import mongoose from "mongoose";

const heroSlideSchema = new mongoose.Schema(
  {
    eyebrow: { type: String, default: "IEEE STUDENT BRANCH / VSSUT BURLA" },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: "" },
    imageUrl: { type: String, default: "" },
    imagePublicId: { type: String, default: "" },
    caption: { type: String, default: "VSSUT CAMPUS, BURLA" },
    ctaLabel: { type: String, default: "Explore the branch" },
    ctaLink: { type: String, default: "/about" },
    secondaryCtaLabel: { type: String, default: "Join IEEE" },
    secondaryCtaLink: { type: String, default: "#membership" },
    order: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { _id: true }
);

const homeContentSchema = new mongoose.Schema(
  {
    key: { type: String, default: "main", unique: true },
    slides: { type: [heroSlideSchema], default: [] },
    overviewEyebrow: { type: String, default: "ABOUT VSSUT SB" },
    overviewHeading: { type: String, default: "Welcome to IEEE VSSUT" },
    overviewPara1: { type: String, default: "" },
    overviewPara2: { type: String, default: "" },
    overviewImageUrl: { type: String, default: "/images/about-campus.jpg" },
    overviewImagePublicId: { type: String, default: "" },
    overviewCaption: {
      type: String,
      default: "Veer Surendra Sai University of Technology, Burla",
    },
    universityUrl: { type: String, default: "https://www.vssut.ac.in" },
  },
  { timestamps: true }
);

export default mongoose.model("HomeContent", homeContentSchema);
