import { useEffect, useState } from "react";
import OrbitCardStage from "../components/OrbitCardStage.jsx";
import PageBanner from "../components/PageBanner.jsx";
import PageTicker from "../components/PageTicker.jsx";
import { apiRequest } from "../services/api.js";

const DEFAULT_LEAD_DEVELOPERS = [
  {
    name: "Sabyasachi Sahoo",
    category: "lead",
    role: "Lead Developer",
    track: "Architecture & Full Stack",
  },
  {
    name: "Suvam Sabyasachi",
    category: "lead",
    role: "Lead Developer",
    track: "Architecture & Full Stack",
  },
];

const DEFAULT_JUNIOR_DEVELOPERS = [
  {
    name: "Durga Prasad Mahapatra",
    category: "junior",
    role: "Junior Developer",
    track: "Full Stack",
  },
  {
    name: "Ankur Dasgupta",
    category: "junior",
    role: "Junior Developer",
    track: "Full Stack",
  },
  {
    name: "Srinibash Padhy",
    category: "junior",
    role: "Junior Developer",
    track: "Frontend",
  },
  {
    name: "Om Bajarang Purohit",
    category: "junior",
    role: "Junior Developer",
    track: "Backend",
  },
  {
    name: "Bitu Biswas",
    category: "junior",
    role: "Junior Developer",
    track: "Cybersecurity",
  },
];

function getInitials(name = "") {
  return String(name)
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");
}

function DevAvatar({ name, photo, large = false }) {
  const [failed, setFailed] = useState(false);
  const showImg = Boolean(photo) && !failed;
  return (
    <div className={`org-avatar ${large ? "org-avatar--lg" : ""}`}>
      {showImg ? (
        <img
          src={photo}
          alt={name || "Developer portrait"}
          className="org-avatar__img"
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="org-avatar__initials" aria-hidden="true">
          {getInitials(name)}
        </span>
      )}
    </div>
  );
}

function DevLinks({ linkedin, github }) {
  if (!linkedin && !github) return null;
  return (
    <div className="org-member-links">
      {linkedin && (
        <a
          href={linkedin}
          target="_blank"
          rel="noreferrer"
          className="org-member-link"
        >
          LinkedIn ↗
        </a>
      )}
      {github && (
        <a
          href={github}
          target="_blank"
          rel="noreferrer"
          className="org-member-link"
        >
          GitHub ↗
        </a>
      )}
    </div>
  );
}

export default function DevelopersPage() {
  const [leadDevelopers, setLeadDevelopers] = useState(DEFAULT_LEAD_DEVELOPERS);
  const [juniorDevelopers, setJuniorDevelopers] = useState(
    DEFAULT_JUNIOR_DEVELOPERS
  );

  useEffect(() => {
    let active = true;
    apiRequest("/api/developers")
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.items) ? res.items : [];
        if (list.length === 0) return;
        const visible = list.filter((d) => d.visible !== false);
        setLeadDevelopers(visible.filter((d) => d.category === "lead"));
        setJuniorDevelopers(visible.filter((d) => d.category !== "lead"));
      })
      .catch(() => {
        // Keep default developers when API is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="events-page committee-page">
      <PageBanner
        eyebrow="WEB DEVELOPMENT TEAM"
        title="Meet the"
        accent="Developers"
        description="The student engineers who built, maintain, and secure the IEEE VSSUT Student Branch web platform."
        cardLabel="ENGINEERING"
        cardTitle="IEEE VSSUT Web Team"
        cardText={`${leadDevelopers.length} Lead Developers · ${juniorDevelopers.length} Junior Developers`}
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
            items={leadDevelopers}
            title="Core Leadership"
            ariaLabel="Lead developers 3D rotating showcase"
            prevLabel="Previous lead developer"
            nextLabel="Next lead developer"
            renderGridCard={(dev, idx) => (
              <article key={dev._id || dev.name || idx} className="org-matrix-card">
                <DevAvatar name={dev.name} photo={dev.photo} large />
                <h4 className="org-matrix-card__primary">{dev.name}</h4>
                <p className="org-matrix-card__secondary">{dev.role}</p>
                {dev.track && <span className="org-card__scope">{dev.track}</span>}
                <DevLinks linkedin={dev.linkedin} github={dev.github} />
              </article>
            )}
            renderOrbitCard={(dev, { isCenter }) => (
              <>
                <DevAvatar name={dev.name} photo={dev.photo} large={isCenter} />
                <h4 className="org-matrix-card__primary">{dev.name}</h4>
                <p className="org-matrix-card__secondary">{dev.role}</p>
                {dev.track && <span className="org-card__scope">{dev.track}</span>}
                <DevLinks linkedin={dev.linkedin} github={dev.github} />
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

          <OrbitCardStage
            items={juniorDevelopers}
            title="Contributors"
            ariaLabel="Junior developers 3D rotating showcase"
            prevLabel="Previous developer"
            nextLabel="Next developer"
            renderGridCard={(dev, idx) => (
              <article key={dev._id || dev.name || idx} className="org-matrix-card">
                <DevAvatar name={dev.name} photo={dev.photo} large />
                <h4 className="org-matrix-card__primary">{dev.name}</h4>
                <p className="org-matrix-card__secondary">{dev.role}</p>
                {dev.track && <span className="org-card__chapter">{dev.track}</span>}
                <DevLinks linkedin={dev.linkedin} github={dev.github} />
              </article>
            )}
            renderOrbitCard={(dev, { isCenter }) => (
              <>
                <DevAvatar name={dev.name} photo={dev.photo} large={isCenter} />
                <h4 className="org-matrix-card__primary">{dev.name}</h4>
                <p className="org-matrix-card__secondary">{dev.role}</p>
                {dev.track && <span className="org-card__chapter">{dev.track}</span>}
                <DevLinks linkedin={dev.linkedin} github={dev.github} />
              </>
            )}
          />
        </div>
      </section>

      <PageTicker label="Web Development Team" />
    </div>
  );
}
