import { useEffect, useState } from "react";
import AchievementsSection from "../components/AchievementsSection.jsx";
import BranchOverview from "../components/BranchOverview.jsx";
import EventsSection from "../components/EventsSection.jsx";
import GalleryPreviewSection from "../components/GalleryPreviewSection.jsx";
import HeroSlider from "../components/HeroSlider.jsx";
import PageTicker from "../components/PageTicker.jsx";
import { apiRequest } from "../services/api.js";

const FALLBACK_GALLERY = [
  {
    title: "VSSUT Campus — Siddhi Vihar Gate",
    imageUrl: "/images/hero-campus.jpg",
    category: "Campus",
    eventTag: "VSSUT Burla",
    date: "2026",
    caption: "Main entrance gate of Veer Surendra Sai University of Technology, Burla.",
  },
  {
    title: "Biju Patnaik E-Learning Center",
    imageUrl: "/images/about-campus.jpg",
    category: "Campus",
    eventTag: "Infrastructure",
    date: "2026",
    caption: "E-Learning Center at VSSUT Burla hosting workshops and seminars.",
  },
  {
    title: "YESIST12 2026 Spotlight",
    imageUrl: "/images/event-spotlight.jpg",
    category: "Achievements",
    eventTag: "YESIST12 2026",
    date: "2026",
    caption: "VSSUT IEEE Society representing the branch at Jakarta, Indonesia.",
  },
];

const FALLBACK_ACHIEVEMENTS = [
  {
    title: "YESIST12 2026 International Showcase",
    description:
      "VSSUT IEEE students presented their engineering projects at IEEE YESIST12 2026 in Jakarta, Indonesia.",
    year: "2026",
    recipient: "IEEE VSSUT Student Branch Team",
    awardType: "International Representation",
  },
  {
    title: "Active Multi-Society Student Branch",
    description:
      "Expanded to 5 technical societies & councils (CASS, CS, Sensors Council, ComSoc, IES) alongside the WIE Affinity Group.",
    year: "2026",
    recipient: "IEEE VSSUT SB",
    awardType: "Branch Milestone",
  },
  {
    title: "Annual Hands-On Technical Series",
    description:
      "Consistent campus-wide workshops, expert seminars, and collaborative student competitions throughout the academic session.",
    year: "2025-2026",
    recipient: "Chapters & Student Leads",
    awardType: "Technical Outreach",
  },
];

export default function HomePage() {
  const [homeContent, setHomeContent] = useState(null);
  const [gallery, setGallery] = useState(FALLBACK_GALLERY);
  const [achievements, setAchievements] = useState(FALLBACK_ACHIEVEMENTS);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      apiRequest("/api/home"),
      apiRequest("/api/gallery"),
      apiRequest("/api/achievements"),
    ]).then(([homeRes, galleryRes, achRes]) => {
      if (!active) return;
      if (homeRes.status === "fulfilled" && homeRes.value?.data) {
        setHomeContent(homeRes.value.data);
      }
      if (
        galleryRes.status === "fulfilled" &&
        Array.isArray(galleryRes.value?.items) &&
        galleryRes.value.items.length > 0
      ) {
        setGallery(galleryRes.value.items);
      }
      if (
        achRes.status === "fulfilled" &&
        Array.isArray(achRes.value?.items) &&
        achRes.value.items.length > 0
      ) {
        setAchievements(achRes.value.items);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="events-page home-page">
      <HeroSlider slides={homeContent?.slides || []} />
      <BranchOverview content={homeContent} />
      <EventsSection />
      <GalleryPreviewSection items={gallery} />
      <AchievementsSection items={achievements} />
      <PageTicker label="Innovation & Excellence" />
    </div>
  );
}
