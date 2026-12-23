import mongoose from "mongoose";

const ecMemberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    section: {
      type: String,
      enum: ["authorising_body", "student_branch", "chapter", "coordinators"],
      required: true,
    },
    groupKey: {
      type: String,
      required: true,
      trim: true,
      index: true,
      // e.g. "branch-counsellor", "faculty-advisors", "student-branch", "cass", "cs", "sensors-council", "comsoc", "ies", "wie"
    },
    subGroup: { type: String, default: "" }, // e.g. "Core Office Bearers", "Team Leads"
    chapterLabel: { type: String, default: "" },
    photo: { type: String, default: "" },
    photoPublicId: { type: String, default: "" },
    linkedin: { type: String, default: "" },
    email: { type: String, default: "" },
    session: { type: String, default: "2026-2027" },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("ECMember", ecMemberSchema);
