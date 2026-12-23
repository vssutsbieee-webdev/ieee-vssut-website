import { useEffect, useState } from "react";
import AchievementsSection from "../components/AchievementsSection.jsx";
import BranchOverview from "../components/BranchOverview.jsx";
import EventsSection from "../components/EventsSection.jsx";
import GalleryPreviewSection from "../components/GalleryPreviewSection.jsx";
import HeroSlider from "../components/HeroSlider.jsx";
import PageTicker from "../components/PageTicker.jsx";
import { apiRequest } from "../services/api.js";

export default function HomePage() {
  const [homeContent, setHomeContent] = useState(null);
  const [events, setEvents] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [achievements, setAchievements] = useState([]);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      apiRequest("/api/home"),
      apiRequest("/api/events"),
      apiRequest("/api/gallery"),
      apiRequest("/api/achievements"),
    ]).then(([homeRes, eventsRes, galleryRes, achRes]) => {
      if (!active) return;
      if (homeRes.status === "fulfilled" && homeRes.value?.data) {
        setHomeContent(homeRes.value.data);
      }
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
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="events-page home-page">
      <HeroSlider slides={homeContent?.slides || []} />
      <BranchOverview content={homeContent} />
      <EventsSection events={events} />
      <GalleryPreviewSection items={gallery} />
      <AchievementsSection items={achievements} />
      <PageTicker label="Innovation & Excellence" />
    </div>
  );
}
