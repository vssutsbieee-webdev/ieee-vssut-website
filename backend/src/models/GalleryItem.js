import mongoose from "mongoose";

const galleryItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    imageUrl: { type: String, required: true, trim: true },
    imagePublicId: { type: String, default: "" },
    category: { type: String, default: "Events", trim: true },
    eventTag: { type: String, default: "", trim: true },
    date: { type: String, default: "" },
    caption: { type: String, default: "" },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("GalleryItem", galleryItemSchema);
