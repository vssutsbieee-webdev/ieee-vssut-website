export const PERMISSION_KEYS = [
  "home",
  "about",
  "ec_members",
  "events",
  "societies",
  "contact",
  "gallery",
  "achievements",
  "notices",
];

export const PERMISSION_LABELS = {
  home: "Home & Hero Slider",
  about: "About VSSUT SB",
  ec_members: "EC Members",
  events: "Events",
  societies: "Societies & Affinity Groups",
  contact: "Contact Details",
  gallery: "Gallery",
  achievements: "Achievements",
  notices: "Notices & Popups",
};

export const ROLES = ["superadmin", "admin", "editor", "member"];

export function buildEmptyPermissions() {
  return Object.fromEntries(PERMISSION_KEYS.map((key) => [key, false]));
}

export function buildFullPermissions() {
  return Object.fromEntries(PERMISSION_KEYS.map((key) => [key, true]));
}

export function hasAnyEditPermission(user) {
  if (!user) return false;
  if (user.role === "superadmin") return true;
  if (!user.permissions) return false;
  return PERMISSION_KEYS.some((key) => Boolean(user.permissions[key]));
}
