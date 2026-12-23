import { useEffect, useState } from "react";
import BranchOverview from "./components/BranchOverview.jsx";
import CommitteeSection from "./components/CommitteeSection.jsx";
import EventsSection from "./components/EventsSection.jsx";
import Footer from "./components/Footer.jsx";
import Header from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import MembershipBand from "./components/MembershipBand.jsx";
import SocietiesSection from "./components/SocietiesSection.jsx";
import "./App.css";

const SECTION_IDS = [
  "home",
  "about",
  "events",
  "societies",
  "ec-members",
  "contact",
];

function App() {
  const [activeSection, setActiveSection] = useState("home");

  useEffect(() => {
    const sections = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      Boolean
    );

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0.1, 0.35, 0.6],
      }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="page">
      <Header activeSection={activeSection} onNavigate={setActiveSection} />
      <main>
        <Hero />
        <BranchOverview />
        <EventsSection />
        <SocietiesSection />
        <CommitteeSection />
        <MembershipBand />
      </main>
      <Footer />
    </div>
  );
}

export default App;
