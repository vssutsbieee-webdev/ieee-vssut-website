import { useState } from "react";
import {
  ArrowUpRightIcon,
  CircuitPattern,
  CloseIcon,
  IeeeLogo,
  MenuIcon,
  SearchIcon,
  VssutBranchCrest,
} from "./Icons.jsx";

const UTILITY_LINKS = [
  { label: "IEEE.org", href: "https://www.ieee.org" },
  { label: "IEEE Xplore Digital Library", href: "https://ieeexplore.ieee.org" },
  { label: "IEEE Standards", href: "https://standards.ieee.org" },
  { label: "IEEE Spectrum", href: "https://spectrum.ieee.org" },
  {
    label: "More Sites",
    href: "https://www.ieee.org/sitemap.html",
    external: true,
  },
];

const NAV_ITEMS = [
  { id: "home", label: "HOME", href: "#home" },
  { id: "about", label: "ABOUT VSSUT SB", href: "#about" },
  { id: "ec-members", label: "EC MEMBERS", href: "#ec-members" },
  { id: "events", label: "EVENTS", href: "#events" },
  { id: "societies", label: "SOCIETIES & AFFINITY GROUPS", href: "#societies" },
  { id: "contact", label: "CONTACT", href: "#contact" },
];

export default function Header({ activeSection = "home", onNavigate }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (id) => {
    setMobileMenuOpen(false);
    if (onNavigate) onNavigate(id);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;

    let targetId = "about";
    if (q.includes("event") || q.includes("workshop") || q.includes("yesist")) {
      targetId = "events";
    } else if (
      q.includes("societ") ||
      q.includes("wie") ||
      q.includes("women") ||
      q.includes("young") ||
      q.includes("community")
    ) {
      targetId = "societies";
    } else if (
      q.includes("ec") ||
      q.includes("committee") ||
      q.includes("chair") ||
      q.includes("counsellor")
    ) {
      targetId = "ec-members";
    } else if (q.includes("contact") || q.includes("address") || q.includes("burla")) {
      targetId = "contact";
    } else if (q.includes("member") || q.includes("join")) {
      targetId = "membership";
    }

    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
      setSearchOpen(false);
    }
  };

  return (
    <header className="site-header">
      {/* 1. IEEE Utility Bar */}
      <div className="utility-bar">
        <div className="container utility-bar__inner">
          <nav aria-label="IEEE network links" className="utility-nav">
            {UTILITY_LINKS.map((link, index) => (
              <span key={link.label} className="utility-nav__item">
                {index > 0 && (
                  <span className="utility-nav__sep" aria-hidden="true">
                    |
                  </span>
                )}
                <a
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="utility-nav__link"
                >
                  {link.label}
                  {link.external && <ArrowUpRightIcon size={11} />}
                </a>
              </span>
            ))}
          </nav>
        </div>
      </div>

      {/* 2. Institutional Masthead */}
      <div className="masthead">
        <CircuitPattern className="masthead__circuit" />
        <div className="container masthead__inner">
          <a href="#home" className="masthead__brand" onClick={() => handleNavClick("home")}>
            <VssutBranchCrest className="masthead__crest" />
            <div className="masthead__titles">
              <span className="masthead__title">IEEE VSSUT STUDENT BRANCH</span>
              <span className="masthead__subtitle">
                Veer Surendra Sai University of Technology · Burla, Odisha
              </span>
            </div>
          </a>

          <div className="masthead__right">
            <button
              type="button"
              className="masthead__search-btn"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label={searchOpen ? "Close search" : "Search site"}
              aria-expanded={searchOpen}
            >
              {searchOpen ? <CloseIcon size={19} /> : <SearchIcon size={19} />}
            </button>
            <span className="masthead__divider" aria-hidden="true" />
            <a
              href="https://www.ieee.org"
              target="_blank"
              rel="noreferrer"
              className="masthead__ieee-link"
              aria-label="IEEE.org"
            >
              <IeeeLogo className="masthead__ieee-logo" />
            </a>
            <button
              type="button"
              className="masthead__menu-btn"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <CloseIcon size={22} /> : <MenuIcon size={22} />}
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="masthead__search-panel">
            <form className="container masthead__search-form" onSubmit={handleSearchSubmit}>
              <SearchIcon size={17} />
              <label htmlFor="site-search" className="sr-only">
                Search sections
              </label>
              <input
                id="site-search"
                type="search"
                placeholder="Search events, societies, WIE, committee, contact..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
              <button type="submit" className="masthead__search-submit">
                Go
              </button>
            </form>
          </div>
        )}
      </div>

      {/* 3. Primary Navigation */}
      <nav
        aria-label="Primary navigation"
        className={`primary-nav ${mobileMenuOpen ? "primary-nav--open" : ""}`}
      >
        <div className="container primary-nav__inner">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={() => handleNavClick(item.id)}
                className={`primary-nav__link ${
                  isActive ? "primary-nav__link--active" : ""
                }`}
                aria-current={isActive ? "page" : undefined}
              >
                {item.label}
              </a>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
