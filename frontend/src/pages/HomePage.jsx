import BranchOverview from "../components/BranchOverview.jsx";
import CommitteeSection from "../components/CommitteeSection.jsx";
import EventsSection from "../components/EventsSection.jsx";
import Hero from "../components/Hero.jsx";
import SocietiesSection from "../components/SocietiesSection.jsx";

export default function HomePage() {
  return (
    <>
      <Hero />
      <BranchOverview />
      <EventsSection />
      <SocietiesSection />
      <CommitteeSection />
    </>
  );
}
