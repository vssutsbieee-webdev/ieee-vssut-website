import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRightIcon, ArrowUpRightIcon, PinIcon } from "../components/Icons.jsx";
import PageBanner from "../components/PageBanner.jsx";

const CONTACT_CARDS = [
  {
    kicker: "CAMPUS ADDRESS",
    title: "Visit the campus",
    description:
      "Veer Surendra Sai University of Technology, Burla, Sambalpur, Odisha 768018, India.",
    linkLabel: "University contact",
    href: "https://www.vssut.ac.in/contact-us.php",
  },
  {
    kicker: "LEADERSHIP",
    title: "Executive committee",
    description:
      "Learn about the faculty counsellor and student officer roles guiding branch activities.",
    linkLabel: "View EC members",
    to: "/ec-members",
  },
  {
    kicker: "COMMUNITIES",
    title: "Societies & affinity groups",
    description:
      "Connect with CASS, CS, Sensors Council, ComSoc, IES, and WIE AG at VSSUT.",
    linkLabel: "Explore chapters",
    to: "/societies",
  },
];

export default function ContactPage() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <>
      <PageBanner
        eyebrow="CONTACT"
        title="Contact the branch"
        description="Reach IEEE VSSUT Student Branch for questions about membership, events, chapter collaborations, or university coordination."
        cardLabel="LOCATION"
        cardTitle="Burla, Sambalpur"
        cardText="Veer Surendra Sai University of Technology, Odisha 768018, India."
      />

      <section className="section section--white">
        <div className="container overview__grid">
          <div className="overview__copy">
            <span className="eyebrow">INSTITUTIONAL ADDRESS</span>
            <h2 className="section-heading overview__heading">
              IEEE VSSUT Student Branch
            </h2>
            <address className="contact-address">
              Veer Surendra Sai University of Technology
              <br />
              Siddhi Vihar, Burla
              <br />
              Sambalpur, Odisha 768018, India
            </address>
            <p className="overview__para">
              For official university directories and department contacts, visit
              the VSSUT contact portal below.
            </p>
            <a
              href="https://www.vssut.ac.in/contact-us.php"
              target="_blank"
              rel="noreferrer"
              className="text-link overview__link"
            >
              University contact
              <ArrowUpRightIcon size={14} />
            </a>
          </div>

          <figure className="overview__media">
            <div className="overview__photo-frame">
              {!imgFailed ? (
                <img
                  src="/images/about-campus.jpg"
                  alt="Veer Surendra Sai University of Technology campus in Burla"
                  className="overview__img"
                  onError={() => setImgFailed(true)}
                />
              ) : (
                <div className="media-placeholder">
                  <span className="media-placeholder__tag">CAMPUS PHOTO</span>
                  <p className="media-placeholder__text">
                    VSSUT Campus, Burla
                  </p>
                  <span className="media-placeholder__hint">
                    Add <code>public/images/about-campus.jpg</code>
                  </span>
                </div>
              )}
            </div>
            <figcaption className="overview__caption">
              <PinIcon size={13} />
              Veer Surendra Sai University of Technology, Burla, Odisha 768018
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="section section--tint">
        <div className="container">
          <div className="societies__grid">
            {CONTACT_CARDS.map((card) => (
              <article key={card.title} className="community-card">
                <span className="card-kicker">{card.kicker}</span>
                <h3 className="community-card__title">{card.title}</h3>
                <p className="community-card__desc">{card.description}</p>
                {card.href ? (
                  <a
                    href={card.href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-link community-card__link"
                  >
                    {card.linkLabel}
                    <ArrowUpRightIcon size={14} />
                  </a>
                ) : (
                  <Link to={card.to} className="text-link community-card__link">
                    {card.linkLabel}
                    <ArrowRightIcon size={14} />
                  </Link>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
