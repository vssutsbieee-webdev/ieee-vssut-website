import { useEffect, useState } from "react";
import ActionStrip from "../components/ActionStrip.jsx";
import { ArrowUpRightIcon, PinIcon } from "../components/Icons.jsx";
import PageBanner from "../components/PageBanner.jsx";
import PageTicker from "../components/PageTicker.jsx";
import { ALUMNI_SPOTLIGHT } from "../data/alumni.js";
import { apiRequest } from "../services/api.js";

const DEFAULT_ABOUT = {
  bannerEyebrow: "ABOUT VSSUT SB",
  bannerTitle: "Welcome to IEEE VSSUT",
  bannerDescription:
    "A student-led technical community at Veer Surendra Sai University of Technology, Burla, connecting classroom fundamentals with practical engineering.",
  cardLabel: "AT A GLANCE",
  cardTitle: "VSSUT, Burla · Odisha",
  cardText:
    "Student-run IEEE Student Branch promoting hands-on learning, technical chapters, and professional development.",
  sectionEyebrow: "WHO WE ARE",
  sectionHeading: "Engineering beyond the classroom",
  paragraphs: [
    "IEEE VSSUT Student Branch brings together students across disciplines to learn by building, exchange technical ideas, and take their first steps into the global IEEE professional community.",
    "Through workshops, guest lectures, student-led projects, and chapter activities, members gain practical experience while contributing to an active campus culture of innovation.",
  ],
  imageUrl: "/images/about-campus.jpg",
  imageCaption: "Veer Surendra Sai University of Technology, Burla",
  universityUrl: "https://www.vssut.ac.in",
  pillars: [
    {
      number: "01",
      title: "Vision",
      description:
        "Foster a collaborative student engineering community rooted in curiosity, ethics, and real-world problem solving.",
    },
    {
      number: "02",
      title: "Mission",
      description:
        "Connect VSSUT students with practical workshops, research exposure, mentorship, and the global IEEE network.",
    },
    {
      number: "03",
      title: "Affiliation",
      description:
        "Student Branch at Veer Surendra Sai University of Technology (VSSUT), Burla, Sambalpur, Odisha.",
    },
  ],
  stats: [],
  messages: [],
};

function getInitials(name) {
  if (!name) return "";
  return name
    .replace(/^(Prof\.|Dr\.|Mrs\.|Mr\.|Ms\.)\s+/i, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");
}

function LeaderAvatar({ name, photo }) {
  const [failed, setFailed] = useState(false);
  const showImg = Boolean(photo) && !failed;
  return (
    <div className="leader-msg-card__avatar">
      {showImg ? (
        <img
          src={photo}
          alt={name || "Leadership portrait"}
          className="leader-msg-card__img"
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="leader-msg-card__initials" aria-hidden="true">
          {getInitials(name)}
        </span>
      )}
    </div>
  );
}

export default function AboutPage() {
  const [about, setAbout] = useState(DEFAULT_ABOUT);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest("/api/about")
      .then((res) => {
        if (active && res?.data) {
          setAbout({ ...DEFAULT_ABOUT, ...res.data });
        }
      })
      .catch(() => {
        // Keep defaults when API is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="events-page">
      <PageBanner
        eyebrow={about.bannerEyebrow}
        title={about.bannerTitle}
        description={about.bannerDescription}
        cardLabel={about.cardLabel}
        cardTitle={about.cardTitle}
        cardText={about.cardText}
      />

      <section className="section section--transparent">
        <div className="container">
          <div className="overview__grid">
            <div className="overview__copy">
              <span className="eyebrow">{about.sectionEyebrow}</span>
              <h2 className="section-heading overview__heading">
                {about.sectionHeading}
              </h2>
              {(about.paragraphs || []).map((p, i) => (
                <p key={i} className="overview__para">
                  {p}
                </p>
              ))}
              <a
                href={about.universityUrl}
                target="_blank"
                rel="noreferrer"
                className="text-link overview__link"
              >
                Visit the university
                <ArrowUpRightIcon size={14} />
              </a>
            </div>

            <figure className="overview__media">
              <div className="overview__photo-frame">
                {about.imageUrl && !imgFailed ? (
                  <img
                    src={about.imageUrl}
                    alt={about.imageCaption}
                    className="overview__img"
                    loading="lazy"
                    onError={() => setImgFailed(true)}
                  />
                ) : (
                  <div className="media-placeholder">
                    <span className="media-placeholder__tag">CAMPUS</span>
                    <p className="media-placeholder__text">
                      VSSUT Campus, Burla
                    </p>
                  </div>
                )}
              </div>
              <figcaption className="overview__caption">
                <PinIcon size={13} />
                {about.imageCaption}
              </figcaption>
            </figure>
          </div>

          {Array.isArray(about.stats) && about.stats.length > 0 && (
            <div className="stats-strip">
              {about.stats.map((st, idx) => (
                <div key={st._id || idx} className="stat-box">
                  <strong>{st.value}</strong>
                  <span>{st.label}</span>
                </div>
              ))}
            </div>
          )}

          <div className="quick-links" role="list">
            {(about.pillars || []).map((item, idx) => (
              <article
                key={item._id || item.title || idx}
                className="pillar-card"
                role="listitem"
              >
                <span className="quick-links__num">
                  {item.number || String(idx + 1).padStart(2, "0")}
                </span>
                <h3 className="pillar-card__title">{item.title}</h3>
                <p className="pillar-card__desc">{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {Array.isArray(about.messages) && about.messages.length > 0 && (
        <section className="section section--transparent leader-messages">
          <div className="container">
            <div className="section-head">
              <span className="eyebrow">LEADERSHIP MESSAGES</span>
              <h2 className="section-heading">Words from our mentors &amp; leads</h2>
              <p className="section-subtitle">
                Perspectives from the Branch Counselor, Faculty Advisors, and
                student leaders guiding IEEE VSSUT Student Branch.
              </p>
            </div>

            <div className="leader-messages__grid">
              {about.messages.map((msg, idx) => (
                <article
                  key={msg._id || `${msg.name}-${idx}`}
                  className="leader-msg-card"
                >
                  <div className="leader-msg-card__head">
                    <LeaderAvatar name={msg.name} photo={msg.photo} />
                    <div className="leader-msg-card__meta">
                      {msg.role && (
                        <span className="leader-msg-card__role">{msg.role}</span>
                      )}
                      <h3 className="leader-msg-card__name">{msg.name}</h3>
                      {msg.organization && (
                        <p className="leader-msg-card__org">{msg.organization}</p>
                      )}
                    </div>
                  </div>
                  <blockquote className="leader-msg-card__quote">
                    {msg.message}
                  </blockquote>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {Array.isArray(ALUMNI_SPOTLIGHT) && ALUMNI_SPOTLIGHT.length > 0 && (
        <section className="section section--tint alumni-spotlight">
          <div className="container">
            <div className="section-head">
              <span className="eyebrow">ALUMNI SPOTLIGHT</span>
              <h2 className="section-heading">Where our alumni are now</h2>
            </div>
            <div className="leader-messages__grid">
              {ALUMNI_SPOTLIGHT.map((alumnus, idx) => (
                <article key={alumnus.name || idx} className="leader-msg-card">
                  <div className="leader-msg-card__head">
                    <LeaderAvatar name={alumnus.name} photo={alumnus.photo} />
                    <div className="leader-msg-card__meta">
                      {alumnus.batch && (
                        <span className="leader-msg-card__role">
                          Batch of {alumnus.batch}
                          {alumnus.role ? ` · ${alumnus.role}` : ""}
                        </span>
                      )}
                      <h3 className="leader-msg-card__name">{alumnus.name}</h3>
                      {alumnus.currentPosition && (
                        <p className="leader-msg-card__org">
                          {alumnus.currentPosition}
                        </p>
                      )}
                    </div>
                  </div>
                  {alumnus.advice && (
                    <blockquote className="leader-msg-card__quote">
                      {alumnus.advice}
                    </blockquote>
                  )}
                  {alumnus.linkedin && (
                    <a
                      href={alumnus.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="text-link"
                    >
                      LinkedIn Profile
                      <ArrowUpRightIcon size={14} />
                    </a>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <ActionStrip
        eyebrow="GET INVOLVED"
        title="Find practical ways to get involved"
        description="Explore branch workshops, chapter activities, and technical events open to students across VSSUT."
        ctaLabel="Explore events"
        to="/events"
      />

      <PageTicker label="About & Mission" />
    </div>
  );
}
