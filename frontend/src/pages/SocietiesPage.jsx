import { useEffect, useState } from "react";
import ActionStrip from "../components/ActionStrip.jsx";
import {
  ArrowUpRightIcon,
  BriefcaseIcon,
  ChipIcon,
  UsersIcon,
} from "../components/Icons.jsx";
import PageBanner from "../components/PageBanner.jsx";
import PageTicker from "../components/PageTicker.jsx";
import { apiRequest } from "../services/api.js";

const COMMUNITIES = [
  {
    kicker: "TECHNICAL COMMUNITIES",
    title: "Technical societies",
    description:
      "Go deeper in a discipline, from computing and robotics to power, communications, and electronics.",
    cta: "Explore societies",
    href: "https://www.ieee.org/communities/societies/",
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

          <div className="chapters-block">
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
              <div className="chapters-grid">
                {chapters.map((chapter) => (
                  <article
                    key={chapter._id || chapter.code}
                    className="chapter-card"
                  >
                    {chapter.logo && (
                      <img
                        src={chapter.logo}
                        alt={chapter.name}
                        className="chapter-card__logo"
                        loading="lazy"
                      />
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
                ))}
              </div>
            ) : (
              <div className="events-empty">
                <div className="events-empty__card">
                  <h2>No Chapters Added Yet</h2>
                  <p>Chapters and affinity groups will appear here once added.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <ActionStrip
        eyebrow="IEEE MEMBERSHIP"
        title="Ready to join a chapter?"
        description="Become an IEEE student member to access technical societies, digital libraries, and global competitions."
        ctaLabel="Become an IEEE member"
        href="https://www.ieee.org/membership/join/index.html"
      />

      <PageTicker label="Societies & Affinity Groups" />
    </div>
  );
}
