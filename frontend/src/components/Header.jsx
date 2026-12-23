import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ArrowUpRightIcon,
  CircuitPattern,
  CloseIcon,
  IeeeLogo,
  MenuIcon,
  SearchIcon,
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
  { to: "/", label: "HOME", end: true },
  { to: "/about", label: "ABOUT VSSUT SB" },
  { to: "/ec-members", label: "EC MEMBERS" },
  { to: "/events", label: "EVENTS" },
  { to: "/societies", label: "SOCIETIES & AFFINITY GROUPS" },
  { to: "/contact", label: "CONTACT" },
];

export default function Header() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;

    let targetPath = "/about";
    if (q.includes("event") || q.includes("workshop") || q.includes("yesist")) {
      targetPath = "/events";
    } else if (
      q.includes("societ") ||
      q.includes("wie") ||
      q.includes("women") ||
      q.includes("young") ||
      q.includes("cass") ||
      q.includes("comsoc") ||
      q.includes("sensor")
    ) {
      targetPath = "/societies";
    } else if (
      q.includes("ec") ||
      q.includes("committee") ||
      q.includes("chair") ||
      q.includes("counsellor")
    ) {
      targetPath = "/ec-members";
    } else if (q.includes("contact") || q.includes("address") || q.includes("burla")) {
      targetPath = "/contact";
    } else if (q.includes("home")) {
      targetPath = "/";
    }

    navigate(targetPath);
    setSearchOpen(false);
    setSearchQuery("");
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
          <Link
            to="/"
            className="masthead__brand"
            onClick={() => setMobileMenuOpen(false)}
          >
            <img
              src="/images/ieee-vssut-logo.png"
              alt="IEEE VSSUT Burla Student Branch"
              className="masthead__crest"
            />
            <div className="masthead__titles">
              <span className="masthead__title">IEEE VSSUT STUDENT BRANCH</span>
              <span className="masthead__subtitle">
                Veer Surendra Sai University of Technology · Burla, Odisha
              </span>
            </div>
          </Link>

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
                Search pages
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
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `primary-nav__link ${
                  isActive ? "primary-nav__link--active" : ""
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </header>
  );
}
