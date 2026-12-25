import { useRef } from "react";
import { useEditorialReveal, useSectionScrollVar } from "../utils/scrollMotion.js";

function LogoGroup({ label, items }) {
  if (!items || items.length === 0) return null;

  return (
    <div className="sponsors-group">
      <h3 className="sponsors-group__label">{label}</h3>
      <div className="sponsors-row">
        {items.map((item) => {
          const content = (
            <div className="sponsor-logo-item" title={item.name}>
              {item.logo ? (
                <img
                  src={item.logo}
                  alt={item.name}
                  className="sponsor-logo-item__img"
                  loading="lazy"
                />
              ) : (
                <span className="sponsor-logo-item__text">{item.name}</span>
              )}
            </div>
          );

          if (item.website) {
            return (
              <a
                key={item._id || item.name}
                href={item.website}
                target="_blank"
                rel="noreferrer"
                className="sponsor-logo-link"
                aria-label={item.name}
              >
                {content}
              </a>
            );
          }

          return <div key={item._id || item.name}>{content}</div>;
        })}
      </div>
    </div>
  );
}

export default function SponsorsSection({ items = [] }) {
  const sectionRef = useRef(null);
  useSectionScrollVar(sectionRef, { startOffset: 0.94, endOffset: 0.35 });
  useEditorialReveal(sectionRef);
  const visibleItems = (items || []).filter((it) => it && it.visible !== false);
  if (visibleItems.length === 0) return null;

  const sponsors = visibleItems.filter((it) => it.type !== "collaborator");
  const collaborators = visibleItems.filter((it) => it.type === "collaborator");

  return (
    <section
      id="sponsors"
      ref={sectionRef}
      className="section section--white sponsors-section editorial-reveal"
      aria-labelledby="sponsors-heading"
    >
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">PARTNERSHIPS</span>
          <h2 id="sponsors-heading" className="section-heading">
            Sponsors &amp; Collaborators
          </h2>
        </div>

        <div className="sponsors-groups">
          <LogoGroup label="Sponsors" items={sponsors} />
          <LogoGroup label="Collaborators" items={collaborators} />
        </div>
      </div>
    </section>
  );
}
