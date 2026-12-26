import mongoose from "mongoose";

const eventRegistrationSchema = new mongoose.Schema(
  {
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
    // Standard basic fields
    fullName: { type: String, required: true, trim: true, maxlength: 140 },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    organization: { type: String, required: true, trim: true, maxlength: 180 },
    branchDept: { type: String, default: "", trim: true, maxlength: 140 },
    yearOrDesignation: { type: String, default: "", trim: true, maxlength: 100 },
    rollNumber: { type: String, default: "", trim: true, maxlength: 60 },

    // Mode-specific fields
    eventMode: {
      type: String,
      enum: ["Online", "Offline", "Hybrid"],
      default: "Offline",
    },
    platformHandle: { type: String, default: "", trim: true, maxlength: 140 },
    sessionPreference: { type: String, default: "", trim: true, maxlength: 140 },
    attendanceConfirmed: { type: Boolean, default: false },
    idCardAcknowledged: { type: Boolean, default: false },
    logisticsNotes: { type: String, default: "", trim: true, maxlength: 400 },

    // Dynamic custom responses keyed by customField.id
    customResponses: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    // QR Pass & Check-in
    qrToken: { type: String, sparse: true, unique: true, index: true },
    checkedIn: { type: Boolean, default: false },
    checkedInAt: { type: Date, default: null },
    checkedInBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

// Prevent duplicate registration for same user & event
eventRegistrationSchema.index({ eventId: 1, userId: 1 }, { unique: true });

export default mongoose.model("EventRegistration", eventRegistrationSchema);
