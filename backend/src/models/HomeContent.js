import mongoose from "mongoose";

const heroSlideSchema = new mongoose.Schema(
  {
    eyebrow: { type: String, default: "IEEE STUDENT BRANCH / VSSUT BURLA" },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: "" },
    imageUrl: { type: String, default: "" },
    imagePublicId: { type: String, default: "" },
    imagePosition: { type: String, default: "center 22%" },
    mobileImagePosition: { type: String, default: "center 22%" },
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

const introHeroSchema = new mongoose.Schema(
  {
    enabled: { type: Boolean, default: true },
    pill: { type: String, default: "IEEE STUDENT BRANCH · VSSUT BURLA" },
    title: { type: String, default: "Engineering tomorrow," },
    titleHighlight: { type: String, default: "together" },
    subtitle: {
      type: String,
      default:
        "A student-led technical community at Veer Surendra Sai University of Technology connecting classroom theory with hands-on research, hackathons, and the global IEEE network.",
    },
    primaryCtaLabel: { type: String, default: "Explore Events" },
    primaryCtaLink: { type: String, default: "/events" },
    secondaryCtaLabel: { type: String, default: "Join IEEE" },
    secondaryCtaLink: {
      type: String,
      default: "https://www.ieee.org/membership/join/index.html",
    },
    badgeCoord: { type: String, default: "21.49°N, 83.90°E" },
    badgeLabel: { type: String, default: "VSSUT Burla · Region 10" },
  },
  { _id: false }
);

const homeContentSchema = new mongoose.Schema(
  {
    key: { type: String, default: "main", unique: true },
    introHero: { type: introHeroSchema, default: () => ({}) },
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
