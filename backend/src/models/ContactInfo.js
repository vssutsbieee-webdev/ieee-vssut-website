import mongoose from "mongoose";

const socialLinkSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    url: { type: String, required: true },
  },
  { _id: false }
);

const contactInfoSchema = new mongoose.Schema(
  {
    key: { type: String, default: "main", unique: true },
    organizationName: { type: String, default: "IEEE VSSUT Student Branch" },
    addressLines: { type: [String], default: [] },
    emails: { type: [String], default: [] },
    phones: { type: [String], default: [] },
    universityContactUrl: {
      type: String,
      default: "https://www.vssut.ac.in/contact-us.php",
    },
    mapEmbedUrl: { type: String, default: "" },
    campusImageUrl: { type: String, default: "/images/about-campus.jpg" },
    campusImagePublicId: { type: String, default: "" },
    campusCaption: {
      type: String,
      default: "Veer Surendra Sai University of Technology, Burla, Odisha 768018",
    },
    socialLinks: { type: [socialLinkSchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model("ContactInfo", contactInfoSchema);
