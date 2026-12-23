import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRightIcon, ArrowUpRightIcon, PinIcon } from "./Icons.jsx";

const QUICK_LINKS = [
  {
    number: "01",
    title: "Events & activities",
    description: "Find ways to learn by doing.",
    to: "/events",
  },
  {
    number: "02",
    title: "Societies & affinity groups",
    description: "Find a community around your interests.",
    to: "/societies",
  },
  {
    number: "03",
    title: "Executive committee",
    description: "See how the branch is organised.",
    to: "/ec-members",
  },
];

export default function BranchOverview({ content = null }) {
  const [imgFailed, setImgFailed] = useState(false);

  const eyebrow = content?.overviewEyebrow || "ABOUT VSSUT SB";
  const heading = content?.overviewHeading || "Welcome to IEEE VSSUT";
  const para1 =
    content?.overviewPara1 ||
    "We bring students together to learn by doing, exchange ideas across disciplines, and take their first steps into the global IEEE community.";
  const para2 =
    content?.overviewPara2 ||
    "Based in Burla, Odisha, our branch connects campus learning with hands-on projects, technical talks, and professional development.";
  const imageUrl = content?.overviewImageUrl || "/images/about-campus.jpg";
  const caption =
    content?.overviewCaption ||
    "Veer Surendra Sai University of Technology, Burla";
  const universityUrl = content?.universityUrl || "https://www.vssut.ac.in";

  return (
    <section
      id="about"
      className="section section--white overview"
      aria-labelledby="about-heading"
    >
      <div className="container">
        <div className="overview__grid">
          <div className="overview__copy">
            <span className="eyebrow">{eyebrow}</span>
            <h2 id="about-heading" className="section-heading overview__heading">
              {heading}
            </h2>
            <p className="overview__para">{para1}</p>
            <p className="overview__para">{para2}</p>
            <a
              href={universityUrl}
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
              {imageUrl && !imgFailed ? (
                <img
                  src={imageUrl}
                  alt={caption}
                  className="overview__img"
                  onError={() => setImgFailed(true)}
                />
              ) : (
                <div className="media-placeholder">
                  <span className="media-placeholder__tag">CAMPUS PHOTO</span>
                  <p className="media-placeholder__text">
                    Biju Patnaik E-Learning Center
                  </p>
                  <span className="media-placeholder__hint">
                    Add <code>public/images/about-campus.jpg</code>
                  </span>
                </div>
              )}
            </div>
            <figcaption className="overview__caption">
              <PinIcon size={13} />
              {caption}
            </figcaption>
          </figure>
        </div>

        <div className="quick-links" role="list">
          {QUICK_LINKS.map((item) => (
            <Link
              key={item.number}
              to={item.to}
              className="quick-links__item"
              role="listitem"
            >
              <span className="quick-links__num">{item.number}</span>
              <span className="quick-links__text">
                <strong>{item.title}</strong>
                <span>{item.description}</span>
              </span>
              <span className="quick-links__arrow" aria-hidden="true">
                <ArrowRightIcon size={16} />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
