import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRightIcon, ArrowUpRightIcon, PinIcon } from "../components/Icons.jsx";
import PageBanner from "../components/PageBanner.jsx";
import PageTicker from "../components/PageTicker.jsx";
import { apiRequest } from "../services/api.js";

const DEFAULT_CONTACT = {
  organizationName: "IEEE VSSUT Student Branch",
  addressLines: [
    "Veer Surendra Sai University of Technology",
    "Siddhi Vihar, Burla",
    "Sambalpur, Odisha 768018, India",
  ],
  emails: ["vssutsbieee@gmail.com"],
  phones: [],
  universityContactUrl: "https://www.vssut.ac.in/contact-us.php",
  mapEmbedUrl: "",
  campusImageUrl: "/images/about-campus.jpg",
  campusCaption:
    "Veer Surendra Sai University of Technology, Burla, Odisha 768018",
  socialLinks: [],
};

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
      "Learn about the faculty counselor and student officer roles guiding branch activities.",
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
  const [contact, setContact] = useState(DEFAULT_CONTACT);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest("/api/contact")
      .then((res) => {
        if (active && res?.data) {
          setContact({ ...DEFAULT_CONTACT, ...res.data });
        }
      })
      .catch(() => {
        // Keep defaults when API is offline
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="events-page">
      <PageBanner
        eyebrow="CONTACT"
        title="Contact the branch"
        description="Reach IEEE VSSUT Student Branch for questions about membership, events, chapter collaborations, or university coordination."
        cardLabel="LOCATION"
        cardTitle="Burla, Sambalpur"
        cardText="Veer Surendra Sai University of Technology, Odisha 768018, India."
      />

      <section className="section section--transparent">
        <div className="container overview__grid">
          <div className="overview__copy">
            <span className="eyebrow">INSTITUTIONAL ADDRESS</span>
            <h2 className="section-heading overview__heading">
              {contact.organizationName}
            </h2>
            <address className="contact-address">
              {(contact.addressLines || []).map((line, i) => (
                <span key={i}>
                  {line}
                  {i < contact.addressLines.length - 1 && <br />}
                </span>
              ))}
            </address>

            {Array.isArray(contact.emails) && contact.emails.length > 0 && (
              <p className="overview__para">
                <strong>Email:</strong>{" "}
                {contact.emails.map((email, idx) => (
                  <span key={email}>
                    {idx > 0 && ", "}
                    <a href={`mailto:${email}`} className="text-link">
                      {email}
                    </a>
                  </span>
                ))}
              </p>
            )}

            {Array.isArray(contact.phones) && contact.phones.length > 0 && (
              <p className="overview__para">
                <strong>Phone:</strong> {contact.phones.join(", ")}
              </p>
            )}

            {contact.socialLinks?.length > 0 && (
              <div className="contact-socials">
                {contact.socialLinks.map((soc) => (
                  <a
                    key={soc.label}
                    href={soc.url}
                    target="_blank"
                    rel="noreferrer"
                    className="ec-group-tag"
                  >
                    {soc.label} ↗
                  </a>
                ))}
              </div>
            )}

            <a
              href={contact.universityContactUrl}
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
              {contact.mapEmbedUrl ? (
                <iframe
                  title="VSSUT Campus Map"
                  src={contact.mapEmbedUrl}
                  className="contact-map"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              ) : contact.campusImageUrl && !imgFailed ? (
                <img
                  src={contact.campusImageUrl}
                  alt={contact.campusCaption}
                  className="overview__img"
                  onError={() => setImgFailed(true)}
                />
              ) : (
                <div className="media-placeholder">
                  <span className="media-placeholder__tag">CAMPUS PHOTO</span>
                  <p className="media-placeholder__text">VSSUT Campus, Burla</p>
                  <span className="media-placeholder__hint">
                    Add <code>public/images/about-campus.jpg</code>
                  </span>
                </div>
              )}
            </div>
            <figcaption className="overview__caption">
              <PinIcon size={13} />
              {contact.campusCaption}
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="section section--transparent">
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

      <PageTicker label="Contact & Location" />
    </div>
  );
}
