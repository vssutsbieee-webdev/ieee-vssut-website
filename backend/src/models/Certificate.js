import mongoose from "mongoose";

const certificateSchema = new mongoose.Schema(
  {
    certificateId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    registrationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "EventRegistration",
      default: null,
    },
    recipientName: { type: String, required: true, trim: true, maxlength: 140 },
    eventTitle: { type: String, required: true, trim: true, maxlength: 200 },
    role: {
      type: String,
      enum: ["Participant", "Winner", "Runner-Up", "Coordinator", "Speaker"],
      default: "Participant",
    },
    unlocked: { type: Boolean, default: true },
    issuedAt: { type: Date, default: Date.now },
    emailedAt: { type: Date, default: null },
    issuedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

certificateSchema.index({ eventId: 1, userId: 1 }, { unique: true });

export default mongoose.model("Certificate", certificateSchema);
