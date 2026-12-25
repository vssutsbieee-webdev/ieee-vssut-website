import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRightIcon, ArrowUpRightIcon, PinIcon } from "./Icons.jsx";
import { useEditorialReveal, useSectionScrollVar } from "../utils/scrollMotion.js";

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
  const sectionRef = useRef(null);
  useSectionScrollVar(sectionRef, { startOffset: 0.92, endOffset: 0.28 });
  useEditorialReveal(sectionRef);

  const eyebrow = content?.overviewEyebrow || "";
  const heading = content?.overviewHeading || "";
  const para1 = content?.overviewPara1 || "";
  const para2 = content?.overviewPara2 || "";
  const imageUrl = content?.overviewImageUrl || "";
  const caption = content?.overviewCaption || "";
  const universityUrl = content?.universityUrl || "";

  if (!heading && !para1 && !para2 && !imageUrl) {
    return null;
  }

  return (
    <section
      id="about"
      ref={sectionRef}
      className="section section--white overview overview--scroll-3d editorial-reveal"
      aria-labelledby="about-heading"
    >
      <div className="container">
        <div className="overview__grid">
          <div className="overview__copy">
            {eyebrow && <span className="eyebrow">{eyebrow}</span>}
            {heading && (
              <h2 id="about-heading" className="section-heading overview__heading">
                {heading}
              </h2>
            )}
            {para1 && <p className="overview__para">{para1}</p>}
            {para2 && <p className="overview__para">{para2}</p>}
            {universityUrl && (
              <a
                href={universityUrl}
                target="_blank"
                rel="noreferrer"
                className="text-link overview__link"
              >
                Visit the university
                <ArrowUpRightIcon size={14} />
              </a>
            )}
          </div>

          {imageUrl && !imgFailed && (
            <figure className="overview__media">
              <div className="overview__photo-frame">
                <img
                  src={imageUrl}
                  alt={caption || heading || "IEEE VSSUT Student Branch"}
                  className="overview__img"
                  loading="lazy"
                  onError={() => setImgFailed(true)}
                />
              </div>
              {caption && (
                <figcaption className="overview__caption">
                  <PinIcon size={13} />
                  {caption}
                </figcaption>
              )}
            </figure>
          )}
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
