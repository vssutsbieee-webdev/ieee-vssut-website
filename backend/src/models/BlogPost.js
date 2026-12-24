import mongoose from "mongoose";

const blogPostSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    category: {
      type: String,
      default: "Magazine",
      trim: true,
      maxlength: 80,
    },
    excerpt: { type: String, default: "", trim: true, maxlength: 500 },
    content: { type: String, default: "", trim: true },
    coverImage: { type: String, default: "" },
    coverImagePublicId: { type: String, default: "" },
    authorName: {
      type: String,
      default: "IEEE VSSUT Student Branch",
      trim: true,
      maxlength: 120,
    },
    published: { type: Boolean, default: true },
    publishedAt: { type: Date, default: Date.now },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("BlogPost", blogPostSchema);
