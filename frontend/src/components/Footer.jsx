import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpIcon, ArrowUpRightIcon } from "./Icons.jsx";

const SITE_LINKS = [
  { label: "About the branch", to: "/about" },
  { label: "Executive committee", to: "/ec-members" },
  { label: "Events & activities", to: "/events" },
  { label: "Societies & affinity groups", to: "/societies" },
  { label: "Gallery", to: "/gallery" },
  { label: "Achievements", to: "/achievements" },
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

  useEffect(() => {
    const timer = setInterval(() => {
      setIstTime(formatIstClock(new Date()));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer id="contact" className="site-footer">
      <div className="container">
        <div className="site-footer__grid">
          <div className="site-footer__contact">
            <span className="eyebrow eyebrow--soft">CONTACT</span>
            <h2 className="site-footer__title">IEEE VSSUT Student Branch</h2>
            <address className="site-footer__address">
              Veer Surendra Sai University of Technology
              <br />
              Burla, Sambalpur, Odisha 768018, India
            </address>
            <a
              href="https://www.vssut.ac.in/contact-us.php"
              target="_blank"
              rel="noreferrer"
              className="site-footer__ext-link"
            >
              University contact
              <ArrowUpRightIcon size={14} />
            </a>
          </div>

          <div className="site-footer__col">
            <h3 className="site-footer__col-heading">ON THIS SITE</h3>
            <ul className="site-footer__list">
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
