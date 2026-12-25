import mongoose from "mongoose";

const smtpAccountSchema = new mongoose.Schema(
  {
    label: { type: String, default: "", trim: true, maxlength: 80 },
    host: { type: String, default: "smtp.gmail.com", trim: true, maxlength: 140 },
    port: { type: Number, default: 587 },
    user: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
    pass: { type: String, required: true, trim: true, maxlength: 200 },
    enabled: { type: Boolean, default: true },
  },
  { _id: true }
);

const emailSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "default", unique: true },
    mode: {
      type: String,
      enum: ["off", "auto", "resend", "smtp"],
      default: "off",
    },
    mailFrom: { type: String, default: "", trim: true, maxlength: 200 },
    smtpAccounts: { type: [smtpAccountSchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model("EmailSettings", emailSettingsSchema);
