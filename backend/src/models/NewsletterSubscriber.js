import mongoose from "mongoose";

const newsletterSubscriberSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    name: { type: String, default: "", trim: true, maxlength: 120 },
    subscribed: { type: Boolean, default: true },
    unsubscribeToken: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    subscribedAt: { type: Date, default: Date.now },
    unsubscribedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model(
  "NewsletterSubscriber",
  newsletterSubscriberSchema
);
