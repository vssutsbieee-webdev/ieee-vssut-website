export const IMAGE_SPECS = {
  slider: {
    key: "slider",
    label: "Hero Slider Banner",
    width: 1920,
    height: 740,
    ratioLabel: "2.6:1",
    aspect: 1920 / 740,
    note: "Wide landscape banner. Keep text and key subjects centered so they stay visible across desktop and mobile.",
    shape: "rect",
  },
  campus: {
    key: "campus",
    label: "Campus / Overview Photo",
    width: 1200,
    height: 800,
    ratioLabel: "3:2",
    aspect: 3 / 2,
    note: "Balanced landscape photo for overview, about, and contact frames.",
    shape: "rect",
  },
  event: {
    key: "event",
    label: "Event Poster",
    width: 900,
    height: 1125,
    ratioLabel: "4:5",
    aspect: 4 / 5,
    note: "Portrait poster suited for event cards and detail pages.",
    shape: "rect",
  },
  gallery: {
    key: "gallery",
    label: "Gallery Photo",
    width: 1200,
    height: 900,
    ratioLabel: "4:3",
    aspect: 4 / 3,
    note: "Standard 4:3 photo matching gallery tiles.",
    shape: "rect",
  },
  notice: {
    key: "notice",
    label: "Notice Poster",
    width: 900,
    height: 1100,
    ratioLabel: "9:11",
    aspect: 9 / 11,
    note: "Vertical image for the split-pane notice popup modal.",
    shape: "rect",
  },
  achievement: {
    key: "achievement",
    label: "Achievement Photo",
    width: 1200,
    height: 750,
    ratioLabel: "16:10",
    aspect: 16 / 10,
    note: "Landscape card image for award highlights.",
    shape: "rect",
  },
  avatar: {
    key: "avatar",
    label: "Portrait / Avatar",
    width: 600,
    height: 600,
    ratioLabel: "1:1",
    aspect: 1,
    note: "Square portrait shown inside circular frames. Keep the face centered.",
    shape: "circle",
  },
  logo: {
    key: "logo",
    label: "Society / Brand Logo",
    width: 600,
    height: 600,
    ratioLabel: "1:1",
    aspect: 1,
    note: "Square logo image (PNG with transparent background recommended).",
    shape: "rect",
    preservePng: true,
  },
  certificate: {
    key: "certificate",
    label: "Certificate Template",
    width: 2400,
    height: 1700,
    ratioLabel: "Original",
    aspect: 1000 / 707,
    note: "High-resolution certificate template (uploads original file without quality loss).",
    shape: "rect",
    preservePng: true,
    defaultSkipCrop: true,
  },
  general: {
    key: "general",
    label: "Image",
    width: 1200,
    height: 800,
    ratioLabel: "3:2",
    aspect: 3 / 2,
    note: "General landscape photo.",
    shape: "rect",
  },
};

export const ASPECT_PRESETS = [
  { id: "recommended", label: "Recommended" },
  { id: "16:9", label: "16:9", aspect: 16 / 9 },
  { id: "3:2", label: "3:2", aspect: 3 / 2 },
  { id: "4:3", label: "4:3", aspect: 4 / 3 },
  { id: "1:1", label: "1:1", aspect: 1 },
  { id: "4:5", label: "4:5", aspect: 4 / 5 },
  { id: "original", label: "Original" },
];

export function resolveImageSpec(specKey, section = "general", fieldKey = "") {
  if (specKey && IMAGE_SPECS[specKey]) {
    return IMAGE_SPECS[specKey];
  }
  const sec = String(section || "").toLowerCase();
  const key = String(fieldKey || "").toLowerCase();

  if (sec === "certificates" || key.includes("cert")) return IMAGE_SPECS.certificate;
  if (key.includes("logo")) return IMAGE_SPECS.logo;
  if (key.includes("avatar") || key.includes("photo") && sec === "ec_members") {
    return IMAGE_SPECS.avatar;
  }
  if (sec === "avatars" || sec === "ec_members") return IMAGE_SPECS.avatar;
  if (sec === "events" || key.includes("poster")) return IMAGE_SPECS.event;
  if (sec === "gallery") return IMAGE_SPECS.gallery;
  if (sec === "notices") return IMAGE_SPECS.notice;
  if (sec === "achievements") return IMAGE_SPECS.achievement;
  if (sec === "societies") return IMAGE_SPECS.logo;
  if (sec === "home" || sec === "about" || sec === "contact") {
    return IMAGE_SPECS.campus;
  }
  return IMAGE_SPECS.general;
}
