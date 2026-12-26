import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../services/api.js";
import {
  ArrowUpIcon,
  ArrowUpRightIcon,
  FacebookIcon,
  InstagramIcon,
  LinkedinIcon,
  MailIcon,
  XIcon,
} from "./Icons.jsx";

const SITE_LINKS = [
  { label: "About the branch", to: "/about" },
  { label: "Executive committee", to: "/ec-members" },
  { label: "Events & activities", to: "/events" },
  { label: "Festivals", to: "/festivals" },
  { label: "Societies & affinity groups", to: "/societies" },
  { label: "Gallery", to: "/gallery" },
  { label: "Achievements", to: "/achievements" },
  { label: "Alumni corner", to: "/alumni" },
  { label: "Join the team", to: "/join-team" },
  { label: "Developers", to: "/developers" },
  { label: "Verify certificate", to: "/certificate" },
  { label: "Contact", to: "/contact" },
];

const IEEE_RESOURCES = [
  { label: "IEEE.org", href: "https://www.ieee.org" },
  { label: "IEEE Xplore", href: "https://ieeexplore.ieee.org" },
  {
    label: "IEEE Membership",
    href: "https://www.ieee.org/membership/index.html",
  },
  {
    label: "IEEE Privacy Policy",
    href: "https://www.ieee.org/security-privacy.html",
  },
];

function formatIstClock(date) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(date);
}

export default function Footer() {
  const [istTime, setIstTime] = useState(() => formatIstClock(new Date()));
  const [subEmail, setSubEmail] = useState("");
  const [subMsg, setSubMsg] = useState("");
  const [contact, setContact] = useState(null);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    setSubMsg("");
    try {
      await apiRequest("/api/newsletter/subscribe", {
        method: "POST",
        body: { email: subEmail },
      });
      setSubEmail("");
      setSubMsg("Subscribed!");
    } catch (err) {
      setSubMsg(err.message || "Subscription failed.");
    }
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setIstTime(formatIstClock(new Date()));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest("/api/contact")
      .then((res) => {
        const doc = res?.data || res?.contact;
        if (active && doc) {
          setContact(doc);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const socialLinks = Array.isArray(contact?.socialLinks)
    ? contact.socialLinks
    : [];
  const findSocialUrl = (matchers) =>
    socialLinks.find((s) => {
      const label = String(s?.label || "").toLowerCase().trim();
      const url = String(s?.url || "").toLowerCase();
      return matchers.some((m) => label === m || label.includes(m) || url.includes(m));
    })?.url || "";
  const instagramUrl = findSocialUrl(["insta", "instagram.com"]);
  const linkedinUrl = findSocialUrl(["linked", "linkedin.com"]);
  const facebookUrl = findSocialUrl(["facebook", "fb.com"]);
  const xUrl = findSocialUrl(["twitter", "x.com"]);
  const primaryEmail = contact?.emails?.[0] || "vssutsbieee@gmail.com";

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer id="contact" className="site-footer">
      <div className="container">
        <div className="site-footer__grid">
          <div className="site-footer__contact">
            <Link
              to="/"
              className="site-footer__brand"
              aria-label="IEEE VSSUT Student Branch Home"
            >
              <img
                src="/images/ieee-vssut-logo.png"
                alt="IEEE VSSUT Student Branch"
                className="site-footer__logo"
              />
            </Link>
            <span className="eyebrow eyebrow--soft">CONTACT</span>
            <h2 className="site-footer__title">IEEE VSSUT Student Branch</h2>
            <address className="site-footer__address">
              Veer Surendra Sai University of Technology
              <br />
              Burla, Sambalpur, Odisha 768018, India
            </address>
            <a
              href={contact?.universityContactUrl || "https://www.vssut.ac.in/contact-us.php"}
              target="_blank"
              rel="noreferrer"
              className="site-footer__ext-link"
            >
              University contact
              <ArrowUpRightIcon size={14} />
            </a>

            <div className="site-footer__socials" aria-label="Branch social and contact links">
              {instagramUrl ? (
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="site-footer__social-btn"
                  aria-label="IEEE VSSUT Instagram"
                  title="Instagram"
                >
                  <InstagramIcon size={17} />
                </a>
              ) : (
                <Link
                  to="/contact"
                  className="site-footer__social-btn"
                  aria-label="IEEE VSSUT Instagram (configure in Editor Panel)"
                  title="Instagram"
                >
                  <InstagramIcon size={17} />
                </Link>
              )}

              {linkedinUrl ? (
                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="site-footer__social-btn"
                  aria-label="IEEE VSSUT LinkedIn"
                  title="LinkedIn"
                >
                  <LinkedinIcon size={17} />
                </a>
              ) : (
                <Link
                  to="/contact"
                  className="site-footer__social-btn"
                  aria-label="IEEE VSSUT LinkedIn (configure in Editor Panel)"
                  title="LinkedIn"
                >
                  <LinkedinIcon size={17} />
                </Link>
              )}

              {facebookUrl ? (
                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="site-footer__social-btn"
                  aria-label="IEEE VSSUT Facebook"
                  title="Facebook"
                >
                  <FacebookIcon size={17} />
                </a>
              ) : (
                <Link
                  to="/contact"
                  className="site-footer__social-btn"
                  aria-label="IEEE VSSUT Facebook (configure in Editor Panel)"
                  title="Facebook"
                >
                  <FacebookIcon size={17} />
                </Link>
              )}

              {xUrl ? (
                <a
                  href={xUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="site-footer__social-btn"
                  aria-label="IEEE VSSUT X"
                  title="X"
                >
                  <XIcon size={16} />
                </a>
              ) : (
                <Link
                  to="/contact"
                  className="site-footer__social-btn"
                  aria-label="IEEE VSSUT X (configure in Editor Panel)"
                  title="X"
                >
                  <XIcon size={16} />
                </Link>
              )}

              <a
                href={`mailto:${primaryEmail}`}
                className="site-footer__social-btn"
                aria-label={`Email ${primaryEmail}`}
                title={primaryEmail}
              >
                <MailIcon size={17} />
              </a>
            </div>
          </div>

          <div className="site-footer__col">
            <h3 className="site-footer__col-heading">ON THIS SITE</h3>
            <ul className="site-footer__list site-footer__list--two-col">
              {SITE_LINKS.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="site-footer__link">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="site-footer__col">
            <h3 className="site-footer__col-heading">IEEE RESOURCES</h3>
            <ul className="site-footer__list">
              {IEEE_RESOURCES.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="site-footer__link"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="site-footer__bottom">
          <div className="site-footer__bottom-left">
            <form
              onSubmit={handleSubscribe}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                flexWrap: "wrap",
                marginBottom: "10px",
              }}
            >
              <input
                type="email"
                required
                aria-label="Newsletter email"
                placeholder="Subscribe for branch updates…"
                value={subEmail}
                onChange={(e) => setSubEmail(e.target.value)}
                style={{
                  padding: "6px 10px",
                  borderRadius: "4px",
                  border: "1px solid rgba(125, 211, 252, 0.25)",
                  background: "rgba(5, 20, 34, 0.65)",
                  color: "#f1f5f9",
                  fontSize: "12px",
                  minWidth: "220px",
                }}
              />
              <button type="submit" className="btn btn--primary btn--sm">
                Subscribe
              </button>
              {subMsg && (
                <span style={{ fontSize: "12px", color: "#7dd3fc" }}>
                  {subMsg}
                </span>
              )}
            </form>
            <p className="site-footer__copy">
              © 2026 IEEE – All rights reserved. · IEEE VSSUT Student Branch, Burla, Odisha
            </p>
            <nav aria-label="Legal and IEEE policy links" className="site-footer__legal">
              <Link to="/privacy-policy" className="site-footer__legal-link">
                Privacy Policy
              </Link>
              <span className="site-footer__legal-sep" aria-hidden="true">
                ·
              </span>
              <Link to="/terms-of-service" className="site-footer__legal-link">
                Terms of Service
              </Link>
              <span className="site-footer__legal-sep" aria-hidden="true">
                ·
              </span>
              <a
                href="https://www.ieee.org/about/corporate/governance/p9-26.html"
                target="_blank"
                rel="noreferrer"
                className="site-footer__legal-link"
              >
                Nondiscrimination Policy
              </a>
              <span className="site-footer__legal-sep" aria-hidden="true">
                ·
              </span>
              <a
                href="https://www.ieee.org/accessibility-statement.html"
                target="_blank"
                rel="noreferrer"
                className="site-footer__legal-link"
              >
                Accessibility
              </a>
              <span className="site-footer__legal-sep" aria-hidden="true">
                ·
              </span>
              <a
                href="https://www.ieee.org/security-privacy.html"
                target="_blank"
                rel="noreferrer"
                className="site-footer__legal-link"
              >
                IEEE Privacy
              </a>
            </nav>
          </div>

          <div className="site-footer__bottom-right">
            <div className="site-footer__clock" aria-label="Current Indian Standard Time">
              <span className="site-footer__clock-dot" aria-hidden="true" />
              <span>IST · {istTime}</span>
            </div>
            <button
              type="button"
              onClick={scrollToTop}
              className="site-footer__top-btn"
            >
              Back to top
              <ArrowUpIcon size={14} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
