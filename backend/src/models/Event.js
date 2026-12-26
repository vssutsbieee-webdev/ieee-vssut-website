import mongoose from "mongoose";

const customFieldSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ["text", "number", "email", "select", "checkbox", "url"],
      default: "text",
    },
    options: { type: [String], default: [] },
    required: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const certificateTemplateSchema = new mongoose.Schema(
  {
    templateUrl: { type: String, default: "", trim: true },
    nameX: { type: Number, default: 50 },
    nameY: { type: Number, default: 50 },
    fontSize: { type: Number, default: 36 },
    color: { type: String, default: "#0a2540", trim: true },
    roleX: { type: Number, default: 50 },
    roleY: { type: Number, default: 60 },
    showRole: { type: Boolean, default: false },
    idX: { type: Number, default: 50 },
    idY: { type: Number, default: 97 },
    idColor: { type: String, default: "#ffffff", trim: true },
    idFontSize: { type: Number, default: 12 },
    idBold: { type: Boolean, default: false },
    idItalic: { type: Boolean, default: false },
    nameBold: { type: Boolean, default: true },
    nameItalic: { type: Boolean, default: false },
    showId: { type: Boolean, default: true },
    qrX: { type: Number, default: 86 },
    qrY: { type: Number, default: 82 },
    qrSize: { type: Number, default: 96 },
    showQr: { type: Boolean, default: false },
    orgLabel: { type: String, default: "IEEE VSSUT STUDENT BRANCH", trim: true },
    certTitle: { type: String, default: "CERTIFICATE OF PARTICIPATION", trim: true },
    introLine: { type: String, default: "This certificate is proudly presented to", trim: true },
    bodyLine: { type: String, default: "for active participation as {role} in", trim: true },
    eventSubtitle: { type: String, default: "", trim: true },
    signatureLeft: { type: String, default: "", trim: true },
    signatureRight: { type: String, default: "", trim: true },
    signatureLeftImg: { type: String, default: "", trim: true },
    signatureRightImg: { type: String, default: "", trim: true },
    logoLeftUrl: { type: String, default: "", trim: true },
    logoRightUrl: { type: String, default: "", trim: true },
    borderStyle: { type: String, enum: ["double", "modern", "minimal"], default: "double" },
    titleFontSize: { type: Number, default: 34 },
    italicSubtitle: { type: Boolean, default: false },
    accentColor: { type: String, default: "#00629B", trim: true },
    fontFamily: { type: String, enum: ["helvetica", "times", "courier"], default: "helvetica" },
    elements: { type: [mongoose.Schema.Types.Mixed], default: [] },
  },
  { _id: false }
);

const eventSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, index: true },
    title: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["upcoming", "live", "past"],
      default: "upcoming",
    },
    eventDate: { type: String, default: "", trim: true }, // YYYY-MM-DD (IST)
    eventEndDate: { type: String, default: "", trim: true }, // optional YYYY-MM-DD (IST)
    startTime: { type: String, default: "", trim: true }, // HH:mm (24h IST)
    endTime: { type: String, default: "", trim: true }, // HH:mm (24h IST)
    registrationDeadline: { type: String, default: "", trim: true }, // YYYY-MM-DDTHH:mm (IST)
    mode: {
      type: String,
      enum: ["Online", "Offline", "Hybrid"],
      default: "Offline",
    },
    festivalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Festival",
      default: null,
    },
    festivalName: { type: String, default: "", trim: true },
    registrationEnabled: { type: Boolean, default: true },
    customFields: { type: [customFieldSchema], default: [] },
    certificateTemplate: {
      type: certificateTemplateSchema,
      default: () => ({}),
    },
    category: { type: String, default: "General" },
    dateRange: { type: String, default: "" },
    displayDate: { type: String, default: "" },
    time: { type: String, default: "" },
    venue: { type: String, default: "VSSUT Campus, Burla" },
    managedBy: { type: [String], default: ["IEEE VSSUT Student Branch"] },
    poster: { type: String, default: "" },
    posterPublicId: { type: String, default: "" },
    images: {
      type: [
        new mongoose.Schema(
          {
            url: { type: String, required: true, trim: true },
            publicId: { type: String, default: "", trim: true },
            caption: { type: String, default: "", trim: true },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
    theme: {
      type: String,
      enum: ["navy", "blue", "slate", "deep"],
      default: "navy",
    },
    shortLabel: { type: String, default: "IEEE VSSUT SB" },
    description: { type: String, default: "" },
    registrationUrl: { type: String, default: "" },
    // Private meeting link for Online events — excluded from public GET responses,
    // sent only inside confirmation emails to registered participants.
    meetingLink: { type: String, default: "", select: false },
    contact: { type: String, default: "IEEE VSSUT Student Branch · Burla, Odisha" },
    coordinator: { type: String, default: "" },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Event", eventSchema);
