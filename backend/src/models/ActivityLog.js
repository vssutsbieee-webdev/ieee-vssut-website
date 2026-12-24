import mongoose from "mongoose";

const activityLogSchema = new mongoose.Schema(
  {
    actorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    actorEmail: { type: String, default: "", trim: true },
    actorRole: { type: String, default: "", trim: true },
    action: { type: String, required: true, trim: true, index: true },
    resourceType: { type: String, default: "", trim: true, index: true },
    resourceId: { type: String, default: "", trim: true },
    details: { type: mongoose.Schema.Types.Mixed, default: {} },
    ip: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

activityLogSchema.index({ createdAt: -1 });

export default mongoose.model("ActivityLog", activityLogSchema);
