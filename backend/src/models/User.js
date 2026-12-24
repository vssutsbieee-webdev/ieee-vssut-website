import mongoose from "mongoose";
import { buildEmptyPermissions, ROLES } from "../constants/permissions.js";

const permissionsSchema = new mongoose.Schema(
  {
    home: { type: Boolean, default: false },
    about: { type: Boolean, default: false },
    ec_members: { type: Boolean, default: false },
    events: { type: Boolean, default: false },
    societies: { type: Boolean, default: false },
    contact: { type: Boolean, default: false },
    gallery: { type: Boolean, default: false },
    achievements: { type: Boolean, default: false },
    notices: { type: Boolean, default: false },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, select: false },
    googleId: { type: String, sparse: true, unique: true },
    authProvider: {
      type: String,
      enum: ["local", "google", "both"],
      default: "local",
    },
    avatar: { type: String, default: "" },
    avatarPublicId: { type: String, default: "" },
    ieeeMemberId: { type: String, default: "", trim: true },
    college: { type: String, default: "", trim: true, maxlength: 180 },
    secondaryEmail: {
      type: String,
      default: "",
      lowercase: true,
      trim: true,
    },
    secondaryEmailVerified: { type: Boolean, default: false },
    secondaryEmailToken: { type: String, default: "", select: false },
    secondaryEmailTokenExpires: { type: Date, default: null, select: false },
    bio: { type: String, default: "", maxlength: 400 },
    role: {
      type: String,
      enum: ROLES,
      default: "member",
    },
    permissions: {
      type: permissionsSchema,
      default: () => buildEmptyPermissions(),
    },
    allowedSocieties: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

userSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    avatar: this.avatar || "",
    avatarPublicId: this.avatarPublicId || "",
    ieeeMemberId: this.ieeeMemberId || "",
    college: this.college || "",
    secondaryEmail: this.secondaryEmail || "",
    secondaryEmailVerified: Boolean(this.secondaryEmailVerified),
    bio: this.bio || "",
    authProvider: this.authProvider,
    role: this.role,
    permissions: this.permissions || buildEmptyPermissions(),
    allowedSocieties: this.allowedSocieties || [],
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

export default mongoose.model("User", userSchema);
