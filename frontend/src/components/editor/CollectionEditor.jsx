import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest } from "../../services/api.js";
import {
  computeEventStatus,
  formatIstDateLabel,
  formatTime12h,
} from "../../utils/eventTiming.js";
import ImageField from "../ImageField.jsx";
import ImageUploadDialog from "../ImageUploadDialog.jsx";
import { CreatableMultiSelect, CreatableSelect } from "./CreatableField.jsx";
import CustomFieldsBuilder from "./CustomFieldsBuilder.jsx";
import EventRegistrationsModal from "./EventRegistrationsModal.jsx";

const SCHEMAS = {
  ec_members: {
    endpoint: "/api/ec-members",
    title: "EC Members",
    fields: [
      { key: "name", label: "Name", required: true },
      {
        key: "role",
        label: "Role / Post",
        type: "creatableSelect",
        required: true,
        options: [
          "Branch Counselor",
          "Faculty Advisor",
          "Chair",
          "Vice Chair",
          "Secretary",
          "Secretary (SC)",
          "Secretary (SA)",
          "Webmaster",
          "Treasurer",
          "Coordinator",
          "Assistant Coordinator",
          "Branch Coordinator",
          "Event Coordinator",
          "Technical Coordinator",
          "Graphic Designing Lead",
          "Content Writing Lead",
          "Video Editing Lead",
          "Public Speaking Lead",
          "Public Relations Lead",
          "Management Lead",
          "Research & Analysis Lead",
        ],
      },
      {
        key: "section",
        label: "Section",
        type: "select",
        options: ["authorising_body", "student_branch", "chapter", "coordinators"],
      },
      {
        key: "groupKey",
        label: "Group Key",
        type: "creatableSelect",
        required: true,
        options: [
          "student-branch",
          "cass",
          "cs",
          "sensors-council",
          "comsoc",
          "ies",
          "wie",
          "coordinators",
          "asst-coordinators",
          "faculty-advisors",
          "branch-counsellor",
        ],
      },
      {
        key: "subGroup",
        label: "Sub-group",
        type: "creatableSelect",
        allowEmpty: true,
        options: [
          "Core Office Bearers",
          "Team Leads",
          "Coordinators",
          "Assistant Coordinators",
          "IEEE CASS VSSUT Chapter · 2026-2027",
          "IEEE Computer Society VSSUT Chapter · 2026-2027",
          "IEEE Sensors Council VSSUT Chapter · 2026-2027",
          "IEEE ComSoc VSSUT Chapter · 2026-2027",
          "IEEE IES VSSUT Chapter · 2026-2027",
          "IEEE WIE VSSUT Chapter · 2026-2027",
        ],
      },
      {
        key: "chapterLabel",
        label: "Chapter Label",
        type: "creatableSelect",
        allowEmpty: true,
        options: [
          "Student Branch",
          "CASS",
          "CS",
          "Sensors Council",
          "ComSoc",
          "IES",
          "WIE AG",
          "IEEE VSSUT Student Branch",
          "IEEE VSSUT WIE AG",
          "IEEE VSSUT IES Student Chapter",
        ],
      },
      {
        key: "session",
        label: "Session Year",
        type: "creatableSelect",
        options: ["2026-2027", "2025-2026", "2027-2028", "2024-2025"],
      },
      { key: "photo", label: "Photo / DP", type: "image", publicIdKey: "photoPublicId" },
      { key: "linkedin", label: "LinkedIn URL" },
      { key: "email", label: "Email" },
      { key: "order", label: "Display Order", type: "number" },
    ],
    defaults: {
      name: "",
      role: "",
      section: "student_branch",
      groupKey: "student-branch",
      subGroup: "Core Office Bearers",
      chapterLabel: "Student Branch",
      session: "2026-2027",
      photo: "",
      photoPublicId: "",
      linkedin: "",
      email: "",
      order: 0,
    },
    summary: (item) => `${item.role} · ${item.groupKey} (${item.session || "2026-2027"})`,
  },
  events: {
    endpoint: "/api/events",
    title: "Events",
    fields: [
      { key: "slug", label: "URL Slug", required: true, placeholder: "ieee-day-2026" },
      { key: "title", label: "Event Title", required: true },
      {
        key: "status",
        label: "Fallback Status (auto-computed if Event Date is set)",
        type: "select",
        options: ["upcoming", "live", "past"],
      },
      { key: "eventDate", label: "Event Start Date (IST)", type: "date" },
      { key: "eventEndDate", label: "Event End Date (optional, IST)", type: "date" },
      { key: "startTime", label: "Start Time (IST)", type: "time" },
      { key: "endTime", label: "End Time (IST)", type: "time" },
      {
        key: "registrationDeadline",
        label: "Registration Closes At (IST)",
        type: "datetime-local",
      },
      {
        key: "mode",
        label: "Event Mode",
        type: "select",
        options: ["Offline", "Online", "Hybrid"],
      },
      {
        key: "festivalName",
        label: "Festival (Optional — group under a festival)",
        type: "creatableSelect",
        allowEmpty: true,
        optionsSource: "festivals",
      },
      {
        key: "registrationEnabled",
        label: "Enable Built-in Registration",
        type: "checkbox",
      },
      { key: "dateRange", label: "Date Range", placeholder: "12 Oct 2026" },
      { key: "displayDate", label: "Display Date", placeholder: "12 Oct 2026" },
      {
        key: "time",
        label: "Schedule / Time",
        type: "creatableSelect",
        allowEmpty: true,
        options: [
          "10:00 AM – 1:00 PM",
          "2:00 PM – 5:00 PM",
          "10:00 AM – 4:00 PM",
          "Full Day",
          "TBA",
          "Hands-on Lab Sessions",
          "Guest Lectures & Panels",
        ],
      },
      {
        key: "venue",
        label: "Venue",
        type: "creatableSelect",
        options: [
          "VSSUT Campus, Burla",
          "Biju Patnaik E-Learning Center, VSSUT",
          "VSSUT Auditorium, Burla",
          "Online (Google Meet / Zoom)",
          "Hybrid",
          "TBA",
        ],
      },
      {
        key: "managedBy",
        label: "Organised By",
        type: "creatableMulti",
        optionsSource: "societies",
        options: [
          "IEEE VSSUT Student Branch",
          "CASS",
          "CS",
          "Sensors Council",
          "ComSoc",
          "IES",
          "WIE AG",
        ],
      },
      { key: "poster", label: "Poster Image", type: "image", publicIdKey: "posterPublicId" },
      { key: "images", label: "Event Images (Slider / Gallery)", type: "images" },
      { key: "registrationUrl", label: "External Registration URL (optional fallback)" },
      {
        key: "meetingLink",
        label: "Private Meeting Link (Online Events — sent only by email)",
        placeholder: "https://meet.google.com/...",
      },
      {
        key: "coordinator",
        label: "Coordinator Info",
        type: "creatableSelect",
        allowEmpty: true,
        optionsSource: "ecMembers",
      },
      { key: "description", label: "Description", type: "textarea" },
      { key: "customFields", label: "Custom Registration Fields", type: "customFields" },
      { key: "order", label: "Display Order", type: "number" },
    ],
    defaults: {
      slug: "",
      title: "",
      status: "upcoming",
      eventDate: "",
      eventEndDate: "",
      startTime: "",
      endTime: "",
      registrationDeadline: "",
      mode: "Offline",
      festivalName: "",
      registrationEnabled: true,
      customFields: [],
      dateRange: "",
      displayDate: "",
      time: "",
      venue: "VSSUT Campus, Burla",
      managedBy: ["IEEE VSSUT Student Branch"],
      poster: "",
      posterPublicId: "",
      images: [],
      registrationUrl: "",
      meetingLink: "",
      coordinator: "",
      description: "",
      order: 0,
    },
    summary: (item) =>
      `${item.status.toUpperCase()} · ${item.mode || "Offline"} · ${item.dateRange || "TBA"}`,
  },
  festivals: {
    endpoint: "/api/festivals",
    title: "Festivals",
    fields: [
      { key: "slug", label: "Slug (URL ID)", required: true, placeholder: "samavesh-2026" },
      { key: "title", label: "Festival Title", required: true, placeholder: "IEEE Samavesh 2026" },
      { key: "tagline", label: "Tagline", placeholder: "Annual Tech & Innovation Festival" },
      {
        key: "mode",
        label: "Festival Mode",
        type: "select",
        options: ["Hybrid", "Offline", "Online"],
      },
      { key: "startDate", label: "Start Date (IST)", type: "date" },
      { key: "endDate", label: "End Date (IST)", type: "date" },
      {
        key: "expiryDate",
        label: "Festival Expiry / Registration Closes (IST)",
        type: "datetime-local",
      },
      { key: "dateRange", label: "Display Date Range", placeholder: "10–12 Oct 2026" },
      { key: "venue", label: "Venue", placeholder: "VSSUT Campus, Burla" },
      { key: "organizer", label: "Organizer", placeholder: "IEEE VSSUT Student Branch" },
      { key: "posterUrl", label: "Festival Poster / Banner", type: "image", publicIdKey: "posterPublicId" },
      { key: "registrationEnabled", label: "Enable Festival Registration", type: "checkbox" },
      { key: "visible", label: "Visible on Website", type: "checkbox" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "order", label: "Display Order", type: "number" },
    ],
    defaults: {
      slug: "",
      title: "",
      tagline: "",
      mode: "Hybrid",
      startDate: "",
      endDate: "",
      expiryDate: "",
      dateRange: "",
      venue: "VSSUT Campus, Burla",
      organizer: "IEEE VSSUT Student Branch",
      posterUrl: "",
      posterPublicId: "",
      registrationEnabled: true,
      visible: true,
      description: "",
      order: 0,
    },
    formatSub: (item) =>
      `${item.mode || "Hybrid"} · ${item.dateRange || item.startDate || "TBA"}${
        item.expiryDate ? ` · Expires ${item.expiryDate.slice(0, 10)}` : ""
      }`,
  },
  societies: {
    endpoint: "/api/societies",
    title: "Societies & Affinity Groups",
    fields: [
      { key: "slug", label: "Slug", required: true },
      {
        key: "code",
        label: "Code",
        type: "creatableSelect",
        required: true,
        options: ["CASS", "CS", "Sensors Council", "ComSoc", "IES", "WIE AG"],
      },
      { key: "name", label: "Full Name", required: true },
      {
        key: "type",
        label: "Type",
        type: "select",
        options: ["Society", "Council", "Affinity Group", "Community"],
      },
      {
        key: "facultyAdvisor",
        label: "Faculty Advisor",
        type: "creatableSelect",
        allowEmpty: true,
        optionsSource: "facultyMembers",
      },
      {
        key: "leads",
        label: "Leads",
        type: "creatableMulti",
        optionsSource: "ecMembers",
        options: [],
      },
      { key: "logo", label: "Logo Image (Light Mode)", type: "image", publicIdKey: "logoPublicId" },
      { key: "logoDark", label: "Logo Image (Dark Mode · optional)", type: "image", publicIdKey: "logoDarkPublicId" },
      { key: "link", label: "External Link" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "order", label: "Display Order", type: "number" },
    ],
    defaults: {
      slug: "",
      code: "",
      name: "",
      type: "Society",
      facultyAdvisor: "",
      leads: [],
      logo: "",
      logoPublicId: "",
      logoDark: "",
      logoDarkPublicId: "",
      link: "",
      description: "",
      order: 0,
    },
    summary: (item) => `${item.code} · ${item.type}`,
  },
  gallery: {
    endpoint: "/api/gallery",
    title: "Gallery Items",
    fields: [
      { key: "title", label: "Title", required: true },
      {
        key: "imageUrl",
        label: "Gallery Photo",
        type: "image",
        publicIdKey: "imagePublicId",
        required: true,
      },
      {
        key: "category",
        label: "Category",
        type: "creatableSelect",
        options: [
          "Events",
          "Campus",
          "Achievements",
          "Workshops",
          "Seminars",
          "Hackathons",
          "Competitions",
          "Team",
        ],
      },
      {
        key: "eventTag",
        label: "Event Tag",
        type: "creatableSelect",
        allowEmpty: true,
        optionsSource: "eventTitles",
        options: ["VSSUT Burla", "Annual Session"],
      },
      {
        key: "date",
        label: "Date / Year",
        type: "creatableSelect",
        options: ["2026", "2025", "2027", "2026-2027", "2025-2026"],
      },
      { key: "caption", label: "Caption", type: "textarea" },
      { key: "order", label: "Display Order", type: "number" },
    ],
    defaults: {
      title: "",
      imageUrl: "",
      imagePublicId: "",
      category: "Events",
      eventTag: "",
      date: "2026",
      caption: "",
      order: 0,
    },
    summary: (item) => `${item.category}${item.date ? ` · ${item.date}` : ""}`,
  },
  achievements: {
    endpoint: "/api/achievements",
    title: "Achievements",
    fields: [
      { key: "title", label: "Title", required: true },
      {
        key: "awardType",
        label: "Award / Milestone Type",
        type: "creatableSelect",
        options: [
          "Recognition",
          "International Representation",
          "National Award",
          "Regional Award",
          "Branch Milestone",
          "Technical Outreach",
          "Best Chapter Award",
          "Research Publication",
        ],
      },
      {
        key: "year",
        label: "Year",
        type: "creatableSelect",
        options: ["2026", "2025", "2027", "2026-2027", "2025-2026"],
      },
      {
        key: "recipient",
        label: "Recipient",
        type: "creatableSelect",
        allowEmpty: true,
        optionsSource: "ecMembers",
        options: [
          "IEEE VSSUT Student Branch",
          "IEEE VSSUT Student Branch Team",
          "Chapters & Student Leads",
        ],
      },
      { key: "imageUrl", label: "Award Image", type: "image", publicIdKey: "imagePublicId" },
      { key: "images", label: "Achievement Photos (Bulk / Gallery)", type: "images" },
      { key: "link", label: "Reference Link" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "order", label: "Display Order", type: "number" },
    ],
    defaults: {
      title: "",
      awardType: "Recognition",
      year: "2026",
      recipient: "",
      imageUrl: "",
      imagePublicId: "",
      images: [],
      link: "",
      description: "",
      order: 0,
    },
    summary: (item) => `${item.awardType || "Award"} · ${item.year || ""}`,
  },
  notices: {
    endpoint: "/api/notices",
    title: "Notices & Popups",
    fields: [
      { key: "title", label: "Notice Title", required: true, placeholder: "IEEE: TECH TANK" },
      { key: "subtitle", label: "Highlight Subtitle", placeholder: "Pitching Battle Concluded!" },
      {
        key: "active",
        label: "Show Popup on Website (Active)",
        type: "checkbox",
      },
      { key: "order", label: "Display Order", type: "number" },
      { key: "imageUrl", label: "Notice Photo / Poster", type: "image", publicIdKey: "imagePublicId" },
      {
        key: "eventName",
        label: "Event Name (optional info box)",
        type: "creatableSelect",
        allowEmpty: true,
        optionsSource: "eventTitles",
      },
      {
        key: "dateText",
        label: "Date (optional info box)",
        type: "creatableSelect",
        allowEmpty: true,
        options: ["2026", "2026-2027"],
      },
      {
        key: "location",
        label: "Location (optional info box)",
        type: "creatableSelect",
        allowEmpty: true,
        options: [
          "VSSUT Campus, Burla",
          "Biju Patnaik E-Learning Center, VSSUT",
          "VSSUT Auditorium, Burla",
          "Online",
        ],
      },
      {
        key: "ctaLabel",
        label: "Bottom Banner / Button Text",
        type: "creatableSelect",
        allowEmpty: true,
        options: [
          "Explore Events",
          "Register Now",
          "Learn More",
          "Thank you for participating & building the future!",
        ],
      },
      {
        key: "ctaLink",
        label: "Bottom Button Link (optional)",
        type: "creatableSelect",
        allowEmpty: true,
        options: ["/events", "/events?status=upcoming", "/events?status=live", "/contact", "/gallery"],
      },
      { key: "description", label: "Notice Message", type: "textarea" },
    ],
    defaults: {
      title: "",
      subtitle: "",
      active: true,
      order: 0,
      imageUrl: "",
      imagePublicId: "",
      eventName: "",
      dateText: "",
      location: "",
      ctaLabel: "",
      ctaLink: "",
      description: "",
    },
    summary: (item) =>
      `${item.active !== false ? "ACTIVE" : "HIDDEN"}${item.subtitle ? ` · ${item.subtitle}` : ""}`,
  },
};

const PAGE_SIZE = 20;

const EC_CHAPTER_FILTERS = [
  { id: "all", label: "All" },
  {
    id: "authorising_body",
    label: "Authorising Body",
    defaults: {
      section: "authorising_body",
      groupKey: "faculty-advisors",
      subGroup: "",
      chapterLabel: "IEEE VSSUT Student Branch",
      role: "Faculty Advisor",
    },
  },
  {
    id: "student-branch",
    label: "Student Branch",
    defaults: {
      section: "student_branch",
      groupKey: "student-branch",
      subGroup: "Core Office Bearers",
      chapterLabel: "Student Branch",
    },
  },
  {
    id: "cass",
    label: "CASS",
    defaults: {
      section: "chapter",
      groupKey: "cass",
      subGroup: "IEEE CASS VSSUT Chapter · 2026-2027",
      chapterLabel: "CASS",
    },
  },
  {
    id: "cs",
    label: "CS",
    defaults: {
      section: "chapter",
      groupKey: "cs",
      subGroup: "IEEE Computer Society VSSUT Chapter · 2026-2027",
      chapterLabel: "CS",
    },
  },
  {
    id: "sensors-council",
    label: "Sensors Council",
    defaults: {
      section: "chapter",
      groupKey: "sensors-council",
      subGroup: "IEEE Sensors Council VSSUT Chapter · 2026-2027",
      chapterLabel: "Sensors Council",
    },
  },
  {
    id: "comsoc",
    label: "ComSoc",
    defaults: {
      section: "chapter",
      groupKey: "comsoc",
      subGroup: "IEEE ComSoc VSSUT Chapter · 2026-2027",
      chapterLabel: "ComSoc",
    },
  },
  {
    id: "ies",
    label: "IES",
    defaults: {
      section: "chapter",
      groupKey: "ies",
      subGroup: "IEEE IES VSSUT Chapter · 2026-2027",
      chapterLabel: "IES",
    },
  },
  {
    id: "wie",
    label: "WIE AG",
    defaults: {
      section: "chapter",
      groupKey: "wie",
      subGroup: "IEEE WIE VSSUT Chapter · 2026-2027",
      chapterLabel: "WIE AG",
    },
  },
  {
    id: "coordinators",
    label: "Coordinators",
    defaults: {
      section: "coordinators",
      groupKey: "coordinators",
      subGroup: "Coordinators",
      chapterLabel: "Student Branch",
      role: "Coordinator",
    },
  },
];

export default function CollectionEditor({ sectionKey }) {
  const schema = SCHEMAS[sectionKey];
  const [items, setItems] = useState([]);
  const [ecChapterFilter, setEcChapterFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("list");
  const [editingId, setEditingId] = useState(null);
  const [registrationsEvent, setRegistrationsEvent] = useState(null);
  const [form, setForm] = useState(schema.defaults);
  const [bulkFieldKey, setBulkFieldKey] = useState(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });
  const [refOptions, setRefOptions] = useState({
    ecMembers: [],
    facultyMembers: [],
    societies: [],
    eventTitles: [],
    festivals: [],
  });

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      apiRequest("/api/ec-members"),
      apiRequest("/api/societies"),
      apiRequest("/api/events"),
      apiRequest("/api/festivals"),
    ]).then(([ecRes, socRes, evRes, festRes]) => {
      if (!active) return;
      const ecItems =
        ecRes.status === "fulfilled" && Array.isArray(ecRes.value?.items)
          ? ecRes.value.items
          : [];
      const socItems =
        socRes.status === "fulfilled" && Array.isArray(socRes.value?.items)
          ? socRes.value.items
          : [];
      const evItems =
        evRes.status === "fulfilled" && Array.isArray(evRes.value?.items)
          ? evRes.value.items
          : [];
      const festItems =
        festRes.status === "fulfilled" && Array.isArray(festRes.value?.items)
          ? festRes.value.items
          : [];

      setRefOptions({
        ecMembers: ecItems.map((m) => m.name).filter(Boolean),
        facultyMembers: ecItems
          .filter((m) => m.section === "authorising_body")
          .map((m) => m.name)
          .filter(Boolean),
        societies: socItems.map((s) => s.code).filter(Boolean),
        eventTitles: evItems.map((e) => e.title).filter(Boolean),
        festivals: festItems.map((f) => f.title).filter(Boolean),
      });
    });
    return () => {
      active = false;
    };
  }, [sectionKey]);

  const fieldOptionsMap = useMemo(() => {
    const map = {};
    schema.fields.forEach((f) => {
      if (f.type !== "creatableSelect" && f.type !== "creatableMulti") return;
      const existingVals = items.flatMap((it) => {
        const v = it[f.key];
        return Array.isArray(v) ? v : v ? [v] : [];
      });
      const sourceVals = f.optionsSource ? refOptions[f.optionsSource] || [] : [];
      map[f.key] = [...(f.options || []), ...sourceVals, ...existingVals];
    });
    return map;
  }, [schema.fields, items, refOptions]);

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest(schema.endpoint);
      setItems(res.items || []);
    } catch (err) {
      setFeedback({ type: "error", message: err.message });
    } finally {
      setLoading(false);
    }
  }, [schema.endpoint]);

  useEffect(() => {
    setEditingId(null);
    setEcChapterFilter("all");
    setSearchQuery("");
    setCurrentPage(1);
    setForm(schema.defaults);
    setFeedback({ type: "", message: "" });
    setViewMode("list");
    loadItems();
  }, [loadItems, schema.defaults]);

  const startEdit = (item) => {
    setEditingId(item._id);
    setViewMode("form");
    const next = { ...schema.defaults };
    schema.fields.forEach((f) => {
      if (f.type === "csv" || f.type === "creatableMulti") {
        next[f.key] = Array.isArray(item[f.key]) ? item[f.key] : [];
      } else if (f.type === "customFields" || f.type === "images") {
        next[f.key] = Array.isArray(item[f.key]) ? item[f.key] : [];
      } else {
        next[f.key] = item[f.key] ?? schema.defaults[f.key];
      }
      if (f.publicIdKey) {
        next[f.publicIdKey] = item[f.publicIdKey] || "";
      }
    });
    setForm(next);
    window.scrollTo({ top: 180, behavior: "smooth" });
  };

  const resetForm = () => {
    setEditingId(null);
    setViewMode("list");
    const activeFilterCfg =
      sectionKey === "ec_members"
        ? EC_CHAPTER_FILTERS.find((f) => f.id === ecChapterFilter)
        : null;
    setForm({
      ...schema.defaults,
      ...(activeFilterCfg?.defaults || {}),
    });
  };

  const handleEcChapterSelect = (filterId) => {
    setEcChapterFilter(filterId);
    setCurrentPage(1);
    if (!editingId) {
      const cfg = EC_CHAPTER_FILTERS.find((f) => f.id === filterId);
      setForm({
        ...schema.defaults,
        ...(cfg?.defaults || {}),
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: "", message: "" });

    const payload = { ...form };
    if (sectionKey === "events") {
      if (payload.eventDate) {
        payload.status = computeEventStatus(payload);
        const startLbl = formatIstDateLabel(payload.eventDate);
        const endLbl = payload.eventEndDate
          ? formatIstDateLabel(payload.eventEndDate)
          : "";
        if (!payload.displayDate) {
          payload.displayDate = startLbl;
        }
        if (!payload.dateRange) {
          payload.dateRange =
            endLbl && endLbl !== startLbl ? `${startLbl} — ${endLbl}` : startLbl;
        }
      }
      if (!payload.time && (payload.startTime || payload.endTime)) {
        const s = formatTime12h(payload.startTime);
        const eT = formatTime12h(payload.endTime);
        payload.time = s && eT ? `${s} – ${eT} IST` : `${s || eT} IST`;
      }
    }
    schema.fields.forEach((f) => {
      if (f.type === "images") {
        payload[f.key] = Array.isArray(payload[f.key])
          ? payload[f.key].filter((img) => img && String(img.url || "").trim())
          : [];
      }
      if (f.type === "csv" || f.type === "creatableMulti") {
        payload[f.key] = Array.isArray(payload[f.key])
          ? payload[f.key].map((s) => String(s || "").trim()).filter(Boolean)
          : String(payload[f.key] || "")
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean);
      } else if (f.type === "number") {
        payload[f.key] = Number(payload[f.key] || 0);
      }
    });

    try {
      if (editingId) {
        await apiRequest(`${schema.endpoint}/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setFeedback({ type: "success", message: "Record updated (old stored image cleaned up if replaced)." });
      } else {
        await apiRequest(schema.endpoint, {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setFeedback({ type: "success", message: "Record created." });
      }
      resetForm();
      await loadItems();
    } catch (err) {
      setFeedback({ type: "error", message: err.message || "Save failed." });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (
      !window.confirm(
        "Delete this record permanently from BOTH Database and Media Storage?"
      )
    ) {
      return;
    }
    setFeedback({ type: "", message: "" });
    try {
      const res = await apiRequest(`${schema.endpoint}/${id}`, {
        method: "DELETE",
      });
      setFeedback({
        type: "success",
        message: `Deleted from database${
          res.deletedAssets > 0
            ? ` and removed ${res.deletedAssets} image(s) from storage.`
            : "."
        }`,
      });
      if (editingId === id) resetForm();
      await loadItems();
    } catch (err) {
      setFeedback({ type: "error", message: err.message || "Delete failed." });
    }
  };

  const filteredItems = items.filter((item) => {
    if (sectionKey === "ec_members" && ecChapterFilter !== "all") {
      if (ecChapterFilter === "authorising_body") {
        if (item.section !== "authorising_body") return false;
      } else if (ecChapterFilter === "coordinators") {
        if (
          item.section !== "coordinators" &&
          item.groupKey !== "coordinators" &&
          item.groupKey !== "asst-coordinators"
        ) {
          return false;
        }
      } else {
        if (item.groupKey !== ecChapterFilter) return false;
      }
    }

    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    const haystack = [
      item.title,
      item.name,
      item.role,
      item.groupKey,
      item.chapterLabel,
      item.category,
      item.status,
      item.session,
      item.year,
      item.code,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const paginatedItems = filteredItems.slice(startIdx, startIdx + PAGE_SIZE);

  return (
    <div className="editor-stack">
      <div className="editor-section-head">
        <div className="studio-subtabs" role="tablist" aria-label={`${schema.title} workspace`}>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "list"}
            className={`events-filter-pill ${
              viewMode === "list" ? "events-filter-pill--active" : ""
            }`}
            onClick={() => setViewMode("list")}
          >
            All {schema.title} ({items.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "form"}
            className={`events-filter-pill ${
              viewMode === "form" ? "events-filter-pill--active" : ""
            }`}
            onClick={() => {
              if (viewMode !== "form") {
                setEditingId(null);
                setForm({ ...schema.defaults });
              }
              setViewMode("form");
            }}
          >
            {editingId ? `Editing ${schema.title}` : `+ Add New ${schema.title}`}
          </button>
        </div>
      </div>

      {feedback.message && (
        <div
          className={`alert alert--${feedback.type}`}
          role={feedback.type === "error" ? "alert" : "status"}
        >
          {feedback.message}
        </div>
      )}

      {viewMode === "form" && (
      <form className="panel-card auth-form editor-form-panel" onSubmit={handleSubmit}>
        <div className="editor-section-head">
          <h3>{editingId ? `Edit ${schema.title}` : `Add New ${schema.title}`}</h3>
          <button type="button" className="btn btn--secondary btn--sm" onClick={resetForm}>
            ← Back to List
          </button>
        </div>

        <div className="editor-grid-2">
          {schema.fields.map((field) => {
            if (field.type === "image") {
              return (
                <div key={field.key} className="editor-span-2">
                  <ImageField
                    id={`ed-${sectionKey}-${field.key}`}
                    label={field.label}
                    value={form[field.key] || ""}
                    publicId={form[field.publicIdKey] || ""}
                    section={sectionKey}
                    fieldKey={field.key}
                    required={field.required}
                    onChange={({ url, publicId }) =>
                      setForm({
                        ...form,
                        [field.key]: url,
                        [field.publicIdKey]: publicId,
                      })
                    }
                  />
                </div>
              );
            }

            if (field.type === "images") {
              const items = Array.isArray(form[field.key]) ? form[field.key] : [];
              return (
                <div key={field.key} className="editor-span-2">
                  <div className="form-field">
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "0.75rem",
                        marginBottom: "0.5rem",
                      }}
                    >
                      <label>{field.label}</label>
                      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                        <button
                          type="button"
                          className="btn btn--primary btn--sm"
                          onClick={() => setBulkFieldKey(field.key)}
                        >
                          Bulk Upload Photos
                        </button>
                        <button
                          type="button"
                          className="btn btn--secondary btn--sm"
                          onClick={() =>
                            setForm({
                              ...form,
                              [field.key]: [...items, { url: "", publicId: "", caption: "" }],
                            })
                          }
                        >
                          + Add Single
                        </button>
                      </div>
                    </div>
                    {items.length === 0 ? (
                      <p className="editor-empty" style={{ margin: 0 }}>
                        No additional photos yet. Click &ldquo;Bulk Upload Photos&rdquo; to add multiple images at once.
                      </p>
                    ) : (
                      <div style={{ display: "grid", gap: "1rem" }}>
                        {items.map((imgItem, idx) => (
                          <div
                            key={idx}
                            style={{
                              border: "1px solid var(--border-subtle, rgba(255,255,255,0.12))",
                              borderRadius: "10px",
                              padding: "0.85rem",
                              display: "grid",
                              gap: "0.65rem",
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "0.5rem",
                              }}
                            >
                              <strong style={{ fontSize: "0.85rem" }}>
                                Image #{idx + 1}
                              </strong>
                              <button
                                type="button"
                                className="btn btn--danger btn--sm"
                                onClick={() =>
                                  setForm({
                                    ...form,
                                    [field.key]: items.filter((_, i) => i !== idx),
                                  })
                                }
                              >
                                Remove
                              </button>
                            </div>
                            <ImageField
                              id={`ed-${sectionKey}-${field.key}-${idx}`}
                              label="Image"
                              value={imgItem?.url || ""}
                              publicId={imgItem?.publicId || ""}
                              section={sectionKey}
                              fieldKey={field.key}
                              onChange={({ url, publicId }) => {
                                const next = items.map((it, i) =>
                                  i === idx ? { ...it, url, publicId } : it
                                );
                                setForm({ ...form, [field.key]: next });
                              }}
                            />
                            <input
                              type="text"
                              placeholder="Optional caption..."
                              value={imgItem?.caption || ""}
                              onChange={(e) => {
                                const next = items.map((it, i) =>
                                  i === idx ? { ...it, caption: e.target.value } : it
                                );
                                setForm({ ...form, [field.key]: next });
                              }}
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            }

            if (field.type === "customFields") {
              return (
                <div key={field.key} className="editor-span-2">
                  <CustomFieldsBuilder
                    value={form[field.key] || []}
                    onChange={(nextFields) =>
                      setForm({ ...form, [field.key]: nextFields })
                    }
                  />
                </div>
              );
            }

            if (field.type === "checkbox") {
              return (
                <div key={field.key} className="form-field">
                  <label className="admin-perm-check">
                    <input
                      id={`ed-${sectionKey}-${field.key}`}
                      type="checkbox"
                      checked={Boolean(form[field.key])}
                      onChange={(e) =>
                        setForm({ ...form, [field.key]: e.target.checked })
                      }
                    />
                    <span>{field.label}</span>
                  </label>
                </div>
              );
            }

            const value =
              field.type === "csv" && Array.isArray(form[field.key])
                ? form[field.key].join(", ")
                : form[field.key] ?? "";

            return (
              <div
                key={field.key}
                className={`form-field ${
                  field.type === "textarea" ? "editor-span-2" : ""
                }`}
              >
                <label htmlFor={`ed-${sectionKey}-${field.key}`}>
                  {field.label}
                </label>
                {field.type === "select" ? (
                  <select
                    id={`ed-${sectionKey}-${field.key}`}
                    value={value}
                    onChange={(e) =>
                      setForm({ ...form, [field.key]: e.target.value })
                    }
                  >
                    {field.options.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : field.type === "creatableSelect" ? (
                  <CreatableSelect
                    id={`ed-${sectionKey}-${field.key}`}
                    value={value}
                    required={field.required}
                    allowEmpty={Boolean(field.allowEmpty)}
                    emptyLabel={`— Select ${field.label} —`}
                    options={fieldOptionsMap[field.key] || field.options || []}
                    placeholder={`Enter new ${field.label.toLowerCase()}…`}
                    addLabel={`+ Add new ${field.label.toLowerCase()}…`}
                    onChange={(nextVal) =>
                      setForm({ ...form, [field.key]: nextVal })
                    }
                  />
                ) : field.type === "creatableMulti" ? (
                  <CreatableMultiSelect
                    id={`ed-${sectionKey}-${field.key}`}
                    value={form[field.key] || []}
                    options={fieldOptionsMap[field.key] || field.options || []}
                    selectPrompt={`Select ${field.label.toLowerCase()}…`}
                    placeholder={`Enter new ${field.label.toLowerCase()}…`}
                    addLabel={`+ Add new ${field.label.toLowerCase()}…`}
                    onChange={(nextArr) =>
                      setForm({ ...form, [field.key]: nextArr })
                    }
                  />
                ) : field.type === "textarea" ? (
                  <textarea
                    id={`ed-${sectionKey}-${field.key}`}
                    rows={3}
                    value={value}
                    placeholder={field.placeholder || ""}
                    onChange={(e) =>
                      setForm({ ...form, [field.key]: e.target.value })
                    }
                  />
                ) : (
                  <input
                    id={`ed-${sectionKey}-${field.key}`}
                    type={
                      ["number", "date", "time", "datetime-local"].includes(
                        field.type
                      )
                        ? field.type
                        : "text"
                    }
                    required={field.required}
                    value={value}
                    placeholder={field.placeholder || ""}
                    onClick={(e) => {
                      if (
                        ["date", "time", "datetime-local"].includes(field.type)
                      ) {
                        try {
                          e.currentTarget.showPicker?.();
                        } catch {
                          // Ignore if browser restricts programmatic showPicker
                        }
                      }
                    }}
                    onChange={(e) => {
                      const nextVal = e.target.value;
                      const nextForm = { ...form, [field.key]: nextVal };
                      if (sectionKey === "events") {
                        if (
                          field.key === "eventDate" ||
                          field.key === "eventEndDate"
                        ) {
                          if (nextForm.eventDate) {
                            const startLbl = formatIstDateLabel(
                              nextForm.eventDate
                            );
                            const endLbl = nextForm.eventEndDate
                              ? formatIstDateLabel(nextForm.eventEndDate)
                              : "";
                            nextForm.displayDate = startLbl;
                            nextForm.dateRange =
                              endLbl && endLbl !== startLbl
                                ? `${startLbl} — ${endLbl}`
                                : startLbl;
                            nextForm.status = computeEventStatus(nextForm);
                          }
                        }
                        if (
                          field.key === "startTime" ||
                          field.key === "endTime"
                        ) {
                          const s = formatTime12h(nextForm.startTime);
                          const eT = formatTime12h(nextForm.endTime);
                          if (s || eT) {
                            nextForm.time =
                              s && eT ? `${s} – ${eT} IST` : `${s || eT} IST`;
                          }
                          if (nextForm.eventDate) {
                            nextForm.status = computeEventStatus(nextForm);
                          }
                        }
                      }
                      setForm(nextForm);
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>

        <button type="submit" className="btn btn--primary" disabled={saving}>
          {saving ? "Saving…" : editingId ? "Update Record" : "Add Record"}
        </button>
      </form>
      )}

      {viewMode === "list" && (
      <div className="panel-card editor-list-panel">
        <div className="editor-list-panel__head">
          <div>
            <h3>
              Existing {schema.title} ({items.length})
            </h3>
            {filteredItems.length > 0 && (
              <p className="editor-list-count">
                Showing {startIdx + 1}–{Math.min(startIdx + PAGE_SIZE, filteredItems.length)} of{" "}
                {filteredItems.length}
                {searchQuery.trim() || ecChapterFilter !== "all"
                  ? ` (filtered from ${items.length})`
                  : ""}
              </p>
            )}
          </div>
          {items.length > 5 && (
            <input
              type="search"
              className="editor-list-search"
              placeholder="Filter by name, role, group…"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              aria-label={`Filter ${schema.title}`}
            />
          )}
        </div>

        {sectionKey === "ec_members" && (
          <div
            className="ec-filter-tabs"
            role="tablist"
            aria-label="Filter EC members by chapter"
          >
            {EC_CHAPTER_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={ecChapterFilter === f.id}
                onClick={() => handleEcChapterSelect(f.id)}
                className={`ec-filter-tab ${
                  ecChapterFilter === f.id ? "ec-filter-tab--active" : ""
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <p className="loading-text">Loading records…</p>
        ) : items.length === 0 ? (
          <p className="section-subtitle">
            No records yet. Add one using the form above.
          </p>
        ) : filteredItems.length === 0 ? (
          <p className="section-subtitle">
            No matches for &ldquo;{searchQuery}&rdquo;.
          </p>
        ) : (
          <>
            <div className="editor-items-grid">
              {paginatedItems.map((item) => (
                <div
                  key={item._id}
                  className={`editor-item-row ${
                    editingId === item._id ? "editor-item-row--active" : ""
                  }`}
                >
                  <div className="editor-item-row__info">
                    <strong>{item.title || item.name}</strong>
                    <span>{schema.summary(item)}</span>
                  </div>
                  <div className="editor-item-row__actions">
                    {sectionKey === "events" && (
                      <button
                        type="button"
                        className="ec-filter-tab ec-filter-tab--active"
                        onClick={() => setRegistrationsEvent(item)}
                      >
                        Registrations
                      </button>
                    )}
                    <button
                      type="button"
                      className="ec-filter-tab"
                      onClick={() => startEdit(item)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn-danger-link"
                      onClick={() => handleDelete(item._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <nav
                className="editor-pagination"
                aria-label={`${schema.title} pagination`}
              >
                <button
                  type="button"
                  className="ec-filter-tab"
                  disabled={safePage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </button>

                <div className="editor-pagination__pages">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        aria-current={pageNum === safePage ? "page" : undefined}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`ec-filter-tab ${
                          pageNum === safePage ? "ec-filter-tab--active" : ""
                        }`}
                      >
                        {pageNum}
                      </button>
                    )
                  )}
                </div>

                <button
                  type="button"
                  className="ec-filter-tab"
                  disabled={safePage === totalPages}
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                >
                  Next
                </button>
              </nav>
            )}
          </>
        )}
      </div>
      )}

      {registrationsEvent && (
        <EventRegistrationsModal
          event={registrationsEvent}
          onClose={() => setRegistrationsEvent(null)}
        />
      )}
      <ImageUploadDialog
        open={Boolean(bulkFieldKey)}
        onClose={() => setBulkFieldKey(null)}
        initialTab="bulk"
        section={sectionKey}
        title="Bulk Upload Photos"
        onSelect={({ url, publicId }) => {
          if (!bulkFieldKey) return;
          setForm((prev) => ({
            ...prev,
            [bulkFieldKey]: [
              ...(Array.isArray(prev[bulkFieldKey]) ? prev[bulkFieldKey] : []),
              { url, publicId: publicId || "", caption: "" },
            ],
          }));
        }}
        onBulkSelect={(uploadedList) => {
          if (!bulkFieldKey || !Array.isArray(uploadedList)) return;
          setForm((prev) => ({
            ...prev,
            [bulkFieldKey]: [
              ...(Array.isArray(prev[bulkFieldKey]) ? prev[bulkFieldKey] : []),
              ...uploadedList.map((u) => ({
                url: u.url,
                publicId: u.publicId || "",
                caption: "",
              })),
            ],
          }));
        }}
      />
    </div>
  );
}
