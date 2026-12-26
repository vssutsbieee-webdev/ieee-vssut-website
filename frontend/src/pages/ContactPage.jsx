import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  FacebookIcon,
  GlobeIcon,
  InstagramIcon,
  LinkedinIcon,
  MailIcon,
  PinIcon,
  XIcon,
} from "../components/Icons.jsx";
import PageBanner from "../components/PageBanner.jsx";
import PageTicker from "../components/PageTicker.jsx";
import ReachUsSection from "../components/ReachUsSection.jsx";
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
  const [msgForm, setMsgForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [msgBusy, setMsgBusy] = useState(false);
  const [msgStatus, setMsgStatus] = useState({ type: "", text: "" });

  const handleMessageSubmit = async (e) => {
    e.preventDefault();
    setMsgBusy(true);
    setMsgStatus({ type: "", text: "" });
    try {
      const res = await apiRequest("/api/contact/messages", {
        method: "POST",
        body: JSON.stringify(msgForm),
      });
      setMsgStatus({
        type: "success",
        text: res.message || "Your message has been sent!",
      });
      setMsgForm({ name: "", email: "", phone: "", subject: "", message: "" });
    } catch (err) {
      setMsgStatus({
        type: "error",
        text: err.message || "Unable to send message right now.",
      });
    } finally {
      setMsgBusy(false);
    }
  };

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
              <p className="overview__para contact-detail-line--icon">
                <MailIcon size={15} />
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
                {contact.socialLinks.map((soc) => {
                  const lower = String(soc.label || "").toLowerCase().trim();
                  const urlLower = String(soc.url || "").toLowerCase();
                  let icon = <GlobeIcon size={14} />;
                  if (lower.includes("insta") || urlLower.includes("instagram.com")) {
                    icon = <InstagramIcon size={14} />;
                  } else if (lower.includes("linked") || urlLower.includes("linkedin.com")) {
                    icon = <LinkedinIcon size={14} />;
                  } else if (lower.includes("facebook") || lower === "fb" || urlLower.includes("facebook.com") || urlLower.includes("fb.com")) {
                    icon = <FacebookIcon size={14} />;
                  } else if (lower === "x" || lower.includes("twitter") || urlLower.includes("x.com") || urlLower.includes("twitter.com")) {
                    icon = <XIcon size={13} />;
                  }
                  return (
                    <a
                      key={soc.label}
                      href={soc.url}
                      target="_blank"
                      rel="noreferrer"
                      className="ec-group-tag contact-social-pill"
                    >
                      {icon}
                      <span>{soc.label}</span>
                      <ArrowUpRightIcon size={13} />
                    </a>
                  );
                })}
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
                  loading="lazy"
                  onError={() => setImgFailed(true)}
                />
              ) : (
                <div className="media-placeholder">
                  <span className="media-placeholder__tag">CAMPUS</span>
                  <p className="media-placeholder__text">VSSUT Campus, Burla</p>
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
          <form className="panel-card auth-form" onSubmit={handleMessageSubmit}>
            <div>
              <span className="eyebrow">SEND A MESSAGE</span>
              <h2 className="panel-card__title">Contact Form</h2>
              <p className="section-subtitle">
                Have a question about IEEE VSSUT membership, collaborations, or
                upcoming events? Messages go straight to our branch inbox.
              </p>
            </div>

            {msgStatus.text && (
              <div
                className={`alert alert--${msgStatus.type}`}
                role={msgStatus.type === "error" ? "alert" : "status"}
              >
                {msgStatus.text}
              </div>
            )}

            <div className="editor-grid-2">
              <div className="form-field">
                <label htmlFor="contact-name">Your Name *</label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  placeholder="Full name"
                  value={msgForm.name}
                  onChange={(e) =>
                    setMsgForm({ ...msgForm, name: e.target.value })
                  }
                />
              </div>
              <div className="form-field">
                <label htmlFor="contact-email">Email Address *</label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={msgForm.email}
                  onChange={(e) =>
                    setMsgForm({ ...msgForm, email: e.target.value })
                  }
                />
              </div>
              <div className="form-field">
                <label htmlFor="contact-phone">Phone (optional)</label>
                <input
                  id="contact-phone"
                  type="tel"
                  placeholder="+91 XXXXX XXXXX"
                  value={msgForm.phone}
                  onChange={(e) =>
                    setMsgForm({ ...msgForm, phone: e.target.value })
                  }
                />
              </div>
              <div className="form-field">
                <label htmlFor="contact-subject">Subject *</label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  placeholder="Membership, event inquiry, collaboration…"
                  value={msgForm.subject}
                  onChange={(e) =>
                    setMsgForm({ ...msgForm, subject: e.target.value })
                  }
                />
              </div>
              <div className="form-field editor-span-2">
                <label htmlFor="contact-message">Message *</label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  minLength={10}
                  placeholder="Write your message (at least 10 characters)"
                  value={msgForm.message}
                  onChange={(e) =>
                    setMsgForm({ ...msgForm, message: e.target.value })
                  }
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                className="btn btn--primary"
                disabled={msgBusy}
              >
                {msgBusy ? "Sending…" : "Send Message"}
              </button>
            </div>
          </form>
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

      <ReachUsSection
        contact={contact}
        showContactLink={false}
        sectionId="reach-us-contact"
      />

      <PageTicker label="Contact & Location" />
    </div>
  );
}
