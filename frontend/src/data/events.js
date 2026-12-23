/**
 * Events data for IEEE VSSUT Student Branch.
 *
 * Replace poster paths (drop images into `frontend/public/images/events/`)
 * and update/add events below — or wire this array to your Express + MongoDB
 * `/api/events` endpoint once the backend is populated.
 */

export const EVENT_STATUS_FILTERS = [
  { id: "all", label: "All" },
  { id: "upcoming", label: "Upcoming" },
  { id: "live", label: "Live" },
  { id: "past", label: "Past" },
];

export const EVENTS = [
  {
    id: "yesist12-2026",
    title: "VSSUT IEEE Society at Jakarta for YESIST12 2026",
    status: "past",
    dateRange: "2026",
    displayDate: "2026",
    time: "International Showcase",
    venue: "Jakarta, Indonesia",
    managedBy: ["IEEE VSSUT Student Branch"],
    poster: "/images/event-spotlight.jpg",
    theme: "navy",
    shortLabel: "CAMPUS SPOTLIGHT",
    description:
      "VSSUT students demonstrated their engineering work at the 2026 IEEE YESIST12 event in Jakarta, Indonesia, representing IEEE VSSUT Student Branch on an international stage.",
    registrationUrl: "",
    contact: "IEEE VSSUT Student Branch · Burla, Odisha",
  },
  {
    id: "technical-workshops",
    title: "Technical Workshops",
    status: "past",
    dateRange: "2025 — 2026 Session",
    displayDate: "2025–2026",
    time: "Hands-on Lab Sessions",
    venue: "VSSUT Campus, Burla",
    managedBy: ["IEEE VSSUT Student Branch", "CASS", "CS"],
    poster: "",
    theme: "blue",
    shortLabel: "WORKSHOP SERIES",
    description:
      "Practical, hands-on technical workshops introducing students to engineering tools, guided exercises, and small-group project builds. Add individual workshop posters and dates here.",
    registrationUrl: "",
    contact: "IEEE VSSUT Student Branch · Burla, Odisha",
  },
  {
    id: "talks-and-seminars",
    title: "Talks & Seminars",
    status: "past",
    dateRange: "2025 — 2026 Session",
    displayDate: "2025–2026",
    time: "Guest Lectures & Panels",
    venue: "VSSUT Campus, Burla",
    managedBy: ["IEEE VSSUT Student Branch", "ComSoc", "Sensors Council"],
    poster: "",
    theme: "slate",
    shortLabel: "SPEAKER SERIES",
    description:
      "Technical talks, research seminars, and career sessions featuring faculty, alumni, and industry professionals. Update with individual session posters and recordings.",
    registrationUrl: "",
    contact: "IEEE VSSUT Student Branch · Burla, Odisha",
  },
  {
    id: "projects-and-competitions",
    title: "Projects & Competitions",
    status: "past",
    dateRange: "2025 — 2026 Session",
    displayDate: "2025–2026",
    time: "Team Challenges",
    venue: "VSSUT Campus, Burla",
    managedBy: ["IEEE VSSUT Student Branch", "IES", "WIE AG"],
    poster: "",
    theme: "deep",
    shortLabel: "COMPETITIONS",
    description:
      "Collaborative engineering challenges, hackathons, and student project showcases where teams build, test, and present their solutions.",
    registrationUrl: "",
    contact: "IEEE VSSUT Student Branch · Burla, Odisha",
  },
];
