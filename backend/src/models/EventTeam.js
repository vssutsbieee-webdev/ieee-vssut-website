import mongoose from "mongoose";

const teamMemberSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: { type: String, default: "", trim: true },
    email: { type: String, default: "", lowercase: true, trim: true },
    joinedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const eventTeamSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    leaderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    members: { type: [teamMemberSchema], default: [] },
    maxSize: { type: Number, default: 4, min: 1, max: 20 },
    inviteCode: { type: String, required: true, unique: true, index: true },
  },
  { timestamps: true }
);

eventTeamSchema.index({ eventId: 1, name: 1 }, { unique: true });

export default mongoose.model("EventTeam", eventTeamSchema);
