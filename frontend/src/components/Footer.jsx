import { ArrowUpIcon, ArrowUpRightIcon } from "./Icons.jsx";

const SITE_LINKS = [
  { label: "About the branch", href: "#about" },
  { label: "Executive committee", href: "#ec-members" },
  { label: "Events & activities", href: "#events" },
  { label: "Societies & affinity groups", href: "#societies" },
];

const IEEE_RESOURCES = [
  { label: "IEEE.org", href: "https://www.ieee.org" },
  { label: "IEEE Xplore", href: "https://ieeexplore.ieee.org" },
  {
    label: "IEEE Membership",
    href: "https://www.ieee.org/membership/index.html",
  },
];

export default function Footer() {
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
                  <a href={link.href} className="site-footer__link">
                    {link.label}
                  </a>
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
          <p className="site-footer__copy">
            IEEE VSSUT Student Branch · Burla, Odisha
          </p>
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
    </footer>
  );
}
