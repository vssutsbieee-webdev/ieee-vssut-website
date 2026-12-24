import mongoose from "mongoose";

const collegeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true, maxlength: 200 },
    code: { type: String, default: "", trim: true, maxlength: 40 },
    city: { type: String, default: "", trim: true, maxlength: 100 },
    state: { type: String, default: "", trim: true, maxlength: 100 },
    type: { type: String, default: "Engineering", trim: true, maxlength: 80 },
    verified: { type: Boolean, default: true },
  },
  { timestamps: true }
);

collegeSchema.index({ name: "text", city: "text", state: "text" });

export default mongoose.model("College", collegeSchema);
