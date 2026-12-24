import { useEffect, useState } from "react";
import AchievementsSection from "../components/AchievementsSection.jsx";
import BranchOverview from "../components/BranchOverview.jsx";
import EventsSection from "../components/EventsSection.jsx";
import GalleryPreviewSection from "../components/GalleryPreviewSection.jsx";
import HeroSlider from "../components/HeroSlider.jsx";
import PageTicker from "../components/PageTicker.jsx";
import ReachUsSection from "../components/ReachUsSection.jsx";
import { apiRequest } from "../services/api.js";

const HOME_CACHE_KEY = "ieee_vssut_home_cache";

function readCachedHome() {
  try {
    const raw = localStorage.getItem(HOME_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

export default function HomePage() {
  const [homeContent, setHomeContent] = useState(() => readCachedHome());
  const [homeLoading, setHomeLoading] = useState(() => !readCachedHome());
  const [events, setEvents] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [contact, setContact] = useState(null);
  const [societiesCount, setSocietiesCount] = useState(6);
  const [membersCount, setMembersCount] = useState(0);

  // Ensure opening/reloading the homepage always starts framed on the hero slider
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    if (!window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      apiRequest("/api/home"),
      apiRequest("/api/events"),
      apiRequest("/api/gallery"),
      apiRequest("/api/achievements"),
      apiRequest("/api/contact"),
      apiRequest("/api/societies"),
      apiRequest("/api/ec-members"),
    ]).then(
      ([
        homeRes,
        eventsRes,
        galleryRes,
        achRes,
        contactRes,
        socRes,
        ecRes,
      ]) => {
        if (!active) return;
        if (homeRes.status === "fulfilled" && homeRes.value?.data) {
          setHomeContent(homeRes.value.data);
          try {
            localStorage.setItem(
              HOME_CACHE_KEY,
              JSON.stringify(homeRes.value.data)
            );
          } catch {
            // Ignore storage quota errors
          }
        }
        setHomeLoading(false);
        if (
          eventsRes.status === "fulfilled" &&
          Array.isArray(eventsRes.value?.items)
        ) {
          setEvents(eventsRes.value.items);
        }
        if (
          galleryRes.status === "fulfilled" &&
          Array.isArray(galleryRes.value?.items)
        ) {
          setGallery(galleryRes.value.items);
        }
        if (
          achRes.status === "fulfilled" &&
          Array.isArray(achRes.value?.items)
        ) {
          setAchievements(achRes.value.items);
        }
        if (contactRes.status === "fulfilled" && contactRes.value?.data) {
          setContact(contactRes.value.data);
        }
        if (
          socRes.status === "fulfilled" &&
          Array.isArray(socRes.value?.items) &&
          socRes.value.items.length > 0
        ) {
          setSocietiesCount(socRes.value.items.length);
        }
        if (
          ecRes.status === "fulfilled" &&
          Array.isArray(ecRes.value?.items)
        ) {
          setMembersCount(ecRes.value.items.length);
        }
      }
    );
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="events-page home-page">
      <HeroSlider slides={homeContent?.slides || []} loading={homeLoading} />
      <BranchOverview content={homeContent} />
      <EventsSection events={events} />
      <GalleryPreviewSection items={gallery} />
      <AchievementsSection items={achievements} />
      <ReachUsSection contact={contact} />
      <PageTicker label="Innovation & Excellence" />
    </div>
  );
}
