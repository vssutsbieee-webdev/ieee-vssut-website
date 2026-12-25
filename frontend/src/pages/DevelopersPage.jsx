import { useMemo, useState } from "react";
import OrbitCardStage from "../components/OrbitCardStage.jsx";
import PageBanner from "../components/PageBanner.jsx";
import PageTicker from "../components/PageTicker.jsx";

const LEAD_DEVELOPERS = [
  {
    name: "Sabyasachi Sahoo",
    role: "Lead Developer",
    specialty: "Architecture & Full Stack",
    initials: "SS",
  },
  {
    name: "Suvam Sabyasachi",
    role: "Lead Developer",
    specialty: "Architecture & Full Stack",
    initials: "SS",
  },
];

const JUNIOR_DEVELOPERS = [
  {
    name: "Durga Prasad Mahapatra",
    role: "Junior Developer",
    track: "Full Stack",
    initials: "DP",
  },
  {
    name: "Ankur Dasgupta",
    role: "Junior Developer",
    track: "Full Stack",
    initials: "AD",
  },
  {
    name: "Srinibash Padhy",
    role: "Junior Developer",
    track: "Frontend",
    initials: "SP",
  },
  {
    name: "Om Bajarang Purohit",
    role: "Junior Developer",
    track: "Backend",
    initials: "OB",
  },
  {
    name: "Bitu Biswas",
    role: "Junior Developer",
    track: "Cybersecurity",
    initials: "BB",
  },
];

const TRACK_FILTERS = [
  "All",
  "Full Stack",
  "Frontend",
  "Backend",
  "Cybersecurity",
];

export default function DevelopersPage() {
  const [activeTrack, setActiveTrack] = useState("All");

  const filteredJuniors = useMemo(() => {
    if (activeTrack === "All") return JUNIOR_DEVELOPERS;
    return JUNIOR_DEVELOPERS.filter((dev) => dev.track === activeTrack);
  }, [activeTrack]);

  return (
    <div className="events-page committee-page">
      <PageBanner
        eyebrow="WEB DEVELOPMENT TEAM"
        title="Meet the"
        accent="Developers"
        description="The student engineers who built, maintain, and secure the IEEE VSSUT Student Branch web platform."
        cardLabel="ENGINEERING"
        cardTitle="IEEE VSSUT Web Team"
        cardText={`${LEAD_DEVELOPERS.length} Lead Developers · ${JUNIOR_DEVELOPERS.length} Junior Developers`}
      />

      <section
        className="section section--white"
        aria-labelledby="lead-devs-heading"
      >
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">CORE LEADERSHIP</span>
            <h2 id="lead-devs-heading" className="section-heading">
              Lead Developers
            </h2>
            <p className="section-subtitle">
              Guiding system architecture, code quality, and platform releases.
            </p>
          </div>

          <OrbitCardStage
            items={LEAD_DEVELOPERS}
            title="Core Leadership"
            ariaLabel="Lead developers 3D rotating showcase"
            prevLabel="Previous lead developer"
            nextLabel="Next lead developer"
            renderGridCard={(dev) => (
              <article key={dev.name} className="org-matrix-card">
                <div className="org-avatar org-avatar--lg">
                  <span className="org-avatar__initials" aria-hidden="true">
                    {dev.initials}
                  </span>
                </div>
                <h4 className="org-matrix-card__primary">{dev.name}</h4>
                <p className="org-matrix-card__secondary">{dev.role}</p>
                <span className="org-card__scope">{dev.specialty}</span>
              </article>
            )}
            renderOrbitCard={(dev, { isCenter }) => (
              <>
                <div className={`org-avatar ${isCenter ? "org-avatar--lg" : ""}`}>
                  <span className="org-avatar__initials" aria-hidden="true">
                    {dev.initials}
                  </span>
                </div>
                <h4 className="org-matrix-card__primary">{dev.name}</h4>
                <p className="org-matrix-card__secondary">{dev.role}</p>
                <span className="org-card__scope">{dev.specialty}</span>
              </>
            )}
          />
        </div>
      </section>

      <section
        className="section section--tint"
        aria-labelledby="junior-devs-heading"
      >
        <div className="container">
          <div className="section-head section-head--row">
            <div>
              <span className="eyebrow">CONTRIBUTORS</span>
              <h2 id="junior-devs-heading" className="section-heading">
                Junior Developers
              </h2>
              <p className="section-subtitle">
                Building features across full stack, frontend, backend, and
                cybersecurity.
              </p>
            </div>
          </div>

          <div
            className="events-filter-bar"
            style={{ marginBottom: "28px" }}
            role="tablist"
            aria-label="Filter junior developers by track"
          >
            {TRACK_FILTERS.map((track) => (
              <button
                key={track}
                type="button"
                role="tab"
                aria-selected={activeTrack === track}
                className={`filter-tab ${
                  activeTrack === track ? "filter-tab--active" : ""
                }`}
                onClick={() => setActiveTrack(track)}
              >
                {track}
              </button>
            ))}
          </div>

          <OrbitCardStage
            items={filteredJuniors}
            title={activeTrack === "All" ? "All Contributors" : `${activeTrack} Contributors`}
            resetKey={activeTrack}
            ariaLabel="Junior developers 3D rotating showcase"
            prevLabel="Previous developer"
            nextLabel="Next developer"
            renderGridCard={(dev) => (
              <article key={dev.name} className="org-matrix-card">
                <div className="org-avatar org-avatar--lg">
                  <span className="org-avatar__initials" aria-hidden="true">
                    {dev.initials}
                  </span>
                </div>
                <h4 className="org-matrix-card__primary">{dev.name}</h4>
                <p className="org-matrix-card__secondary">{dev.role}</p>
                <span className="org-card__chapter">{dev.track}</span>
              </article>
            )}
            renderOrbitCard={(dev, { isCenter }) => (
              <>
                <div className={`org-avatar ${isCenter ? "org-avatar--lg" : ""}`}>
                  <span className="org-avatar__initials" aria-hidden="true">
                    {dev.initials}
                  </span>
                </div>
                <h4 className="org-matrix-card__primary">{dev.name}</h4>
                <p className="org-matrix-card__secondary">{dev.role}</p>
                <span className="org-card__chapter">{dev.track}</span>
              </>
            )}
          />
        </div>
      </section>

      <PageTicker label="Built by IEEE VSSUT Web Team" />
    </div>
  );
}
