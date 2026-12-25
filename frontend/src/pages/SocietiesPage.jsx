import { useEffect, useState } from "react";
import {
  ArrowUpRightIcon,
  BriefcaseIcon,
  ChipIcon,
  UsersIcon,
} from "../components/Icons.jsx";
import PageBanner from "../components/PageBanner.jsx";
import PageTicker from "../components/PageTicker.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import { apiRequest } from "../services/api.js";

const DEFAULT_SOCIETY_LOGOS = {
  cass: "/images/societies/cass.png",
  cs: "/images/societies/cs.png",
  "sensors-council": "/images/societies/sensors-council.png",
  comsoc: "/images/societies/comsoc.png",
  ies: "/images/societies/ies.png",
  wie: "/images/societies/wie.png",
};

function getSocietyLogoState(chapter, theme) {
  const lightLogo = chapter.logo || DEFAULT_SOCIETY_LOGOS[chapter.slug] || "";
  const hasCustomDark = Boolean(theme === "dark" && chapter.logoDark);
  return {
    activeLogo: hasCustomDark ? chapter.logoDark : lightLogo,
    needsLightPlate: theme === "dark" && !hasCustomDark,
  };
}

const COMMUNITIES = [
  {
    kicker: "TECHNICAL COMMUNITIES",
    title: "Technical societies",
    description:
      "Go deeper in a discipline, from computing and robotics to power, communications, and electronics.",
    cta: "Explore societies",
    href: "https://www.ieee.org/membership-catalog/",
    Icon: ChipIcon,
  },
  {
    kicker: "INCLUSION & MENTORSHIP",
    title: "Women in Engineering",
    description:
      "Connect with a global community that supports and inspires women in engineering and technology.",
    cta: "Explore IEEE WIE",
    href: "https://wie.ieee.org/",
    Icon: UsersIcon,
  },
  {
    kicker: "CAREER DEVELOPMENT",
    title: "Young Professionals",
    description:
      "Connect with early-career engineers and explore mentorship and resources for life after graduation.",
    cta: "Explore IEEE YP",
    href: "https://yp.ieee.org/",
    Icon: BriefcaseIcon,
  },
];

export default function SocietiesPage() {
  const [chapters, setChapters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedNode, setSelectedNode] = useState(null);
  const { theme } = useTheme();

  useEffect(() => {
    let active = true;
    apiRequest("/api/societies")
      .then((res) => {
        if (active && Array.isArray(res?.items)) {
          setChapters(res.items);
        }
      })
      .catch(() => {
        if (active) setChapters([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="events-page">
      <PageBanner
        eyebrow="SOCIETIES & AFFINITY GROUPS"
        title="Societies & affinity groups"
        description="Explore specialist IEEE societies, technical chapters, and affinity groups open to students at VSSUT Burla."
        cardLabel="NETWORK"
        cardTitle={`${chapters.length} Chapters & Affinity Groups`}
        cardText="CASS, Computer Society, Sensors Council, ComSoc, IES, and Women in Engineering (WIE AG)."
      />

      <section className="section section--transparent">
        <div className="container">
          <div className="chapters-block" style={{ marginTop: 0 }}>
            <div className="section-head">
              <span className="eyebrow">AT VSSUT BURLA</span>
              <h2 className="section-heading">Branch chapters &amp; AGs</h2>
            </div>
            {loading ? (
              <div className="events-empty">
                <div className="events-empty__card">
                  <p className="loading-text">Loading chapters…</p>
                </div>
              </div>
            ) : chapters.length > 0 ? (
              <>
                <div
                  className="society-constellation"
                  aria-label="Society constellation around IEEE VSSUT"
                >
                  <div className="society-constellation__stage">
                    <svg
                      className="society-constellation__lines"
                      viewBox="0 0 600 420"
                      aria-hidden="true"
                    >
                      {chapters.map((chapter, idx) => {
                        const angle = (idx / chapters.length) * Math.PI * 2 - Math.PI / 2;
                        const x = 300 + Math.cos(angle) * 192;
                        const y = 210 + Math.sin(angle) * 143;
                        const nx = -Math.sin(angle);
                        const ny = Math.cos(angle);
                        const dir = idx % 2 === 0 ? 1 : -1;
                        const bend = (28 + (idx % 3) * 10) * dir;
                        const c1x = 300 + Math.cos(angle) * 68 + nx * bend;
                        const c1y = 210 + Math.sin(angle) * 52 + ny * bend;
                        const c2x = 300 + Math.cos(angle) * 134 - nx * (bend * 0.75);
                        const c2y = 210 + Math.sin(angle) * 100 - ny * (bend * 0.75);
                        const d = `M 300 210 C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${x.toFixed(1)} ${y.toFixed(1)}`;
                        return (
                          <g key={chapter._id || chapter.code || idx}>
                            <path
                              d={d}
                              className="society-constellation__wire"
                            />
                            <path
                              d={d}
                              className="society-constellation__crawl"
                              style={{ animationDelay: `${idx * -0.45}s` }}
                            />
                          </g>
                        );
                      })}
                    </svg>

                    <div className="society-constellation__center">
                      <img
                        src="/images/ieee-vssut-logo.png"
                        alt="IEEE VSSUT Student Branch"
                        className="society-constellation__hub-logo"
                      />
                    </div>

                    {chapters.map((chapter, idx) => {
                      const angle = (idx / chapters.length) * Math.PI * 2 - Math.PI / 2;
                      const leftPct = 50 + Math.cos(angle) * 32;
                      const topPct = 50 + Math.sin(angle) * 34;
                      const isSelected = selectedNode?._id === chapter._id;
                      const { activeLogo, needsLightPlate } = getSocietyLogoState(
                        chapter,
                        theme
                      );
                      return (
                        <button
                          key={chapter._id || chapter.code || idx}
                          type="button"
                          style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                          aria-label={chapter.name || chapter.code}
                          title={chapter.name || chapter.code}
                          className={`society-constellation__node ${
                            activeLogo ? "is-logo-only" : ""
                          } ${needsLightPlate ? "is-light-plate" : ""} ${
                            isSelected ? "is-selected" : ""
                          }`}
                          onClick={() => setSelectedNode(chapter)}
                        >
                          {activeLogo ? (
                            <img
                              src={activeLogo}
                              alt={chapter.name || chapter.code}
                              className="society-constellation__logo"
                              loading="lazy"
                            />
                          ) : (
                            <strong>{chapter.code || chapter.name}</strong>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {selectedNode && (
                    <div className="society-constellation__detail">
                      <span className="card-kicker">{selectedNode.code}</span>
                      <strong>{selectedNode.name}</strong>
                      {selectedNode.description && (
                        <p>{selectedNode.description}</p>
                      )}
                    </div>
                  )}
                </div>

                <div className="chapters-grid">
                  {chapters.map((chapter) => {
                    const { activeLogo, needsLightPlate } = getSocietyLogoState(
                      chapter,
                      theme
                    );

                    return (
                      <article
                        key={chapter._id || chapter.code}
                        className="chapter-card"
                      >
                        {activeLogo && (
                          <div
                            className={`chapter-card__logo-wrap ${
                              needsLightPlate ? "is-light-plate" : ""
                            }`}
                          >
                            <img
                              src={activeLogo}
                              alt={chapter.name}
                              className="chapter-card__logo"
                              loading="lazy"
                            />
                          </div>
                        )}
                      <span className="card-kicker">
                        {chapter.code}
                        {chapter.type ? ` · ${chapter.type}` : ""}
                      </span>
                      <h3 className="chapter-card__title">{chapter.name}</h3>
                      {chapter.description && (
                        <p className="chapter-card__desc">{chapter.description}</p>
                      )}
                      {chapter.facultyAdvisor && (
                        <p className="chapter-card__meta">
                          Advisor: <strong>{chapter.facultyAdvisor}</strong>
                        </p>
                      )}
                      {chapter.link && (
                        <a
                          href={chapter.link}
                          target="_blank"
                          rel="noreferrer"
                          className="text-link"
                        >
                          Learn more
                          <ArrowUpRightIcon size={13} />
                        </a>
                      )}
                      </article>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="events-empty">
                <div className="events-empty__card">
                  <h2>No Chapters Added Yet</h2>
                  <p>Chapters and affinity groups will appear here once added.</p>
                </div>
              </div>
            )}
          </div>

          <div className="chapters-block">
            <div className="section-head">
              <span className="eyebrow">GLOBAL NETWORK</span>
              <h2 className="section-heading">Find your IEEE community</h2>
              <p className="section-subtitle">
                Connect with specialized technical domains and affinity groups
                across the wider IEEE ecosystem.
              </p>
            </div>

            <div className="societies__grid">
              {COMMUNITIES.map(({ kicker, title, description, cta, href, Icon }) => (
                <article key={title} className="community-card">
                  <div className="icon-badge community-card__icon" aria-hidden="true">
                    <Icon size={20} />
                  </div>
                  <span className="card-kicker">{kicker}</span>
                  <h3 className="community-card__title">{title}</h3>
                  <p className="community-card__desc">{description}</p>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-link community-card__link"
                  >
                    {cta}
                    <ArrowUpRightIcon size={14} />
                  </a>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <PageTicker label="Societies & Affinity Groups" />
    </div>
  );
}
