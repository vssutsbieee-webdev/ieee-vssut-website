import { useEffect, useState } from "react";
import AchievementsSection from "../components/AchievementsSection.jsx";
import BranchOverview from "../components/BranchOverview.jsx";
import CircuitDivider from "../components/CircuitDivider.jsx";
import DomainMarquee from "../components/DomainMarquee.jsx";
import EventsSection from "../components/EventsSection.jsx";
import GalleryPreviewSection from "../components/GalleryPreviewSection.jsx";
import HeroSlider from "../components/HeroSlider.jsx";
import IeeeJourneyDeck from "../components/IeeeJourneyDeck.jsx";
import NextEventCountdown from "../components/NextEventCountdown.jsx";
import PageTicker from "../components/PageTicker.jsx";
import ReachUsSection from "../components/ReachUsSection.jsx";
import SponsorsSection from "../components/SponsorsSection.jsx";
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
  const [festivals, setFestivals] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [sponsors, setSponsors] = useState([]);
  const [contact, setContact] = useState(null);
  const [societiesCount, setSocietiesCount] = useState(6);
  const [membersCount, setMembersCount] = useState(0);
  const [activeGround, setActiveGround] = useState("white");

  // Smoothly crossfade full-canvas ground color as sections enter viewport
  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll(".home-page--scroll-story > section[id]")
    );
    if (sections.length === 0 || !("IntersectionObserver" in window)) return undefined;

    const groundById = {
      home: "navy",
      about: "white",
      events: "ice",
      gallery: "white",
      achievements: "blue",
      sponsors: "white",
      "reach-us": "sky",
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target?.id && groundById[visible.target.id]) {
          setActiveGround(groundById[visible.target.id]);
        }
      },
      { threshold: [0.25, 0.5], rootMargin: "-15% 0px -15% 0px" }
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [homeLoading, events.length, gallery.length, achievements.length, sponsors.length]);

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
      apiRequest("/api/festivals"),
      apiRequest("/api/gallery"),
      apiRequest("/api/achievements"),
      apiRequest("/api/contact"),
      apiRequest("/api/societies"),
      apiRequest("/api/ec-members"),
      apiRequest("/api/sponsors"),
    ]).then(
      ([
        homeRes,
        eventsRes,
        festRes,
        galleryRes,
        achRes,
        contactRes,
        socRes,
        ecRes,
        sponsorsRes,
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
          festRes.status === "fulfilled" &&
          Array.isArray(festRes.value?.items)
        ) {
          setFestivals(festRes.value.items.filter((f) => f && f.visible !== false));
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
          sponsorsRes.status === "fulfilled" &&
          Array.isArray(sponsorsRes.value?.items)
        ) {
          setSponsors(sponsorsRes.value.items);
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
    <div
      className="events-page home-page home-page--scroll-story"
      data-active-ground={activeGround}
    >
      <HeroSlider slides={homeContent?.slides || []} loading={homeLoading} />
      <NextEventCountdown events={events} />
      <BranchOverview content={homeContent} />
      <DomainMarquee />
      <CircuitDivider />
      <EventsSection events={events} festivals={festivals} />
      <IeeeJourneyDeck />
      <CircuitDivider />
      <GalleryPreviewSection items={gallery} />
      <CircuitDivider />
      <AchievementsSection items={achievements} />
      <SponsorsSection items={sponsors} />
      <CircuitDivider />
      <ReachUsSection contact={contact} />
      <PageTicker label="Innovation & Excellence" />
    </div>
  );
}
