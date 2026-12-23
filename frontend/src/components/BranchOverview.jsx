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

export default function BranchOverview() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section id="about" className="section section--white overview" aria-labelledby="about-heading">
      <div className="container">
        <div className="overview__grid">
          <div className="overview__copy">
            <span className="eyebrow">ABOUT VSSUT SB</span>
            <h2 id="about-heading" className="section-heading overview__heading">
              Welcome to IEEE VSSUT
            </h2>
            <p className="overview__para">
              We bring students together to learn by doing, exchange ideas across
              disciplines, and take their first steps into the global IEEE
              community.
            </p>
            <p className="overview__para">
              Based in Burla, Odisha, our branch connects campus learning with
              hands-on projects, technical talks, and professional development.
            </p>
            <a
              href="https://www.vssut.ac.in"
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
              {!imgFailed ? (
                <img
                  src="/images/about-campus.jpg"
                  alt="Biju Patnaik E-Learning Center at Veer Surendra Sai University of Technology, Burla"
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
              Veer Surendra Sai University of Technology, Burla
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
