import { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import { apiRequest } from "../services/api.js";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CircuitPattern,
  CloseIcon,
  MenuIcon,
  MoonIcon,
  SearchIcon,
  SunIcon,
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
  { to: "/societies", label: "SOCIETIES & AGs" },
  { to: "/gallery", label: "GALLERY" },
  { to: "/achievements", label: "ACHIEVEMENTS" },
  { to: "/contact", label: "CONTACT" },
];

export default function Header() {
  const { user, isAdmin, canEditAny, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchIndex, setSearchIndex] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [navFrozen, setNavFrozen] = useState(false);
  const [peekFullHeader, setPeekFullHeader] = useState(false);
  const [headerHeight, setHeaderHeight] = useState(0);
  const headerRef = useRef(null);
  const lastScrollYRef = useRef(0);
  const lastScrollTimeRef = useRef(0);
  const peekTimerRef = useRef(null);
  const fetchedRef = useRef(false);
  const navigate = useNavigate();
  const location = useLocation();

  const closeMenu = () => setMobileMenuOpen(false);
  const closeSearch = () => {
    setSearchOpen(false);
    setSearchQuery("");
  };

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const measure = () => {
      if (headerRef.current && window.scrollY <= 120) {
        setHeaderHeight(headerRef.current.offsetHeight || 0);
      }
    };
    measure();
    window.addEventListener("resize", measure, { passive: true });
    return () => window.removeEventListener("resize", measure);
  }, []);

  useEffect(() => {
    lastScrollYRef.current = window.scrollY || 0;
    lastScrollTimeRef.current = performance.now();

    const clearPeekTimer = () => {
      if (peekTimerRef.current) {
        clearTimeout(peekTimerRef.current);
        peekTimerRef.current = null;
      }
    };

    const onScroll = () => {
      const y = window.scrollY || 0;
      const now = performance.now();
      const delta = y - lastScrollYRef.current;
      const dt = Math.max(8, now - lastScrollTimeRef.current);
      const upVelocity = delta < 0 ? -delta / dt : 0; // px per ms
      lastScrollYRef.current = y;
      lastScrollTimeRef.current = now;

      const threshold = Math.max(120, headerRef.current?.offsetHeight || 156);
      const frozen = y >= threshold;
      setNavFrozen(frozen);

      if (!frozen) {
        clearPeekTimer();
        setPeekFullHeader(false);
        return;
      }

      // Only reveal the full header briefly on a fast/speedy upward scroll
      if (delta < -42 || (delta < -14 && upVelocity > 1.35)) {
        setPeekFullHeader(true);
        clearPeekTimer();
        peekTimerRef.current = setTimeout(() => {
          setPeekFullHeader(false);
          peekTimerRef.current = null;
        }, 1600);
      } else if (delta > 6) {
        clearPeekTimer();
        setPeekFullHeader(false);
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearPeekTimer();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!searchOpen) return undefined;

    const onKeyDown = (e) => {
      if (e.key === "Escape") closeSearch();
    };
    window.addEventListener("keydown", onKeyDown);

    if (!fetchedRef.current) {
      fetchedRef.current = true;
      setSearchLoading(true);
      Promise.allSettled([
        apiRequest("/api/events"),
        apiRequest("/api/ec-members"),
        apiRequest("/api/societies"),
        apiRequest("/api/gallery"),
        apiRequest("/api/achievements"),
      ])
        .then(([eventsRes, ecRes, socRes, galRes, achRes]) => {
          const entries = [
            { id: "page-about", type: "Page", title: "About IEEE VSSUT Student Branch", subtitle: "Vision, mission, and branch overview", to: "/about" },
            { id: "page-events", type: "Page", title: "Events & Initiatives", subtitle: "Workshops, seminars, and competitions", to: "/events" },
            { id: "page-ec", type: "Page", title: "Executive Committee", subtitle: "Authorising body, SB, and chapter officers", to: "/ec-members" },
            { id: "page-societies", type: "Page", title: "Societies & Affinity Groups", subtitle: "CASS, CS, Sensors Council, ComSoc, IES, WIE AG", to: "/societies" },
            { id: "page-gallery", type: "Page", title: "Gallery", subtitle: "Campus and event photographs", to: "/gallery" },
            { id: "page-contact", type: "Page", title: "Contact", subtitle: "Address, email, and campus location", to: "/contact" },
          ];

          if (eventsRes.status === "fulfilled" && Array.isArray(eventsRes.value?.items)) {
            eventsRes.value.items.forEach((ev) => {
              const key = ev.slug || ev.id || ev._id;
              entries.push({
                id: `ev-${key}`,
                type: "Event",
                title: ev.title,
                subtitle: [ev.status?.toUpperCase(), ev.dateRange, ev.venue].filter(Boolean).join(" · "),
                searchText: `${ev.description || ""} ${(ev.managedBy || []).join(" ")}`,
                to: `/events/${key}`,
              });
            });
          }

          if (ecRes.status === "fulfilled" && Array.isArray(ecRes.value?.items)) {
            ecRes.value.items.forEach((m) => {
              entries.push({
                id: `ec-${m._id}`,
                type: "EC Member",
                title: m.name,
                subtitle: [m.role, m.chapterLabel].filter(Boolean).join(" · "),
                searchText: `${m.groupKey || ""} ${m.subGroup || ""}`,
                to: "/ec-members",
              });
            });
          }

          if (socRes.status === "fulfilled" && Array.isArray(socRes.value?.items)) {
            socRes.value.items.forEach((s) => {
              entries.push({
                id: `soc-${s._id || s.code}`,
                type: s.type || "Society",
                title: `${s.code} — ${s.name}`,
                subtitle: s.facultyAdvisor ? `Advisor: ${s.facultyAdvisor}` : s.description || "",
                searchText: `${s.description || ""} ${(s.leads || []).join(" ")}`,
                to: "/societies",
              });
            });
          }

          if (galRes.status === "fulfilled" && Array.isArray(galRes.value?.items)) {
            galRes.value.items.forEach((g) => {
              entries.push({
                id: `gal-${g._id || g.title}`,
                type: "Gallery",
                title: g.title,
                subtitle: [g.category, g.eventTag, g.date].filter(Boolean).join(" · "),
                searchText: g.caption || "",
                to: "/gallery",
              });
            });
          }

          if (achRes.status === "fulfilled" && Array.isArray(achRes.value?.items)) {
            achRes.value.items.forEach((a) => {
              entries.push({
                id: `ach-${a._id || a.title}`,
                type: "Achievement",
                title: a.title,
                subtitle: [a.awardType, a.year, a.recipient].filter(Boolean).join(" · "),
                searchText: a.description || "",
                to: "/#achievements",
              });
            });
          }

          setSearchIndex(entries);
        })
        .finally(() => {
          setSearchLoading(false);
        });
    }

    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchOpen]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q || !searchIndex) return [];
    const terms = q.split(/\s+/).filter(Boolean);
    return searchIndex
      .filter((item) => {
        const hay = `${item.title} ${item.subtitle || ""} ${item.type} ${item.searchText || ""}`.toLowerCase();
        return terms.every((t) => hay.includes(t));
      })
      .slice(0, 8);
  }, [searchQuery, searchIndex]);

  const handleLogout = async () => {
    closeMenu();
    await logout();
    navigate("/");
  };

  const handleResultNavigate = (to) => {
    closeSearch();
    if (to === "/#achievements") {
      navigate("/");
      setTimeout(() => {
        document.getElementById("achievements")?.scrollIntoView({ behavior: "smooth" });
      }, 120);
      return;
    }
    navigate(to);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchResults.length > 0) {
      handleResultNavigate(searchResults[0].to);
      return;
    }
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;
    if (q.includes("event") || q.includes("workshop")) handleResultNavigate("/events");
    else if (q.includes("gallery") || q.includes("photo")) handleResultNavigate("/gallery");
    else if (q.includes("societ") || q.includes("wie")) handleResultNavigate("/societies");
    else if (q.includes("ec") || q.includes("committee")) handleResultNavigate("/ec-members");
    else if (q.includes("contact")) handleResultNavigate("/contact");
    else handleResultNavigate("/about");
  };

  const showFullTop = !navFrozen || peekFullHeader || searchOpen || mobileMenuOpen;

  return (
    <div
      className="site-header-shell"
      style={headerHeight ? { minHeight: `${headerHeight}px` } : undefined}
    >
      <header
        ref={headerRef}
        className={`site-header ${navFrozen ? "site-header--frozen" : ""} ${
          showFullTop ? "site-header--full" : "site-header--nav-only"
        }`}
      >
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
          <Link to="/" className="masthead__brand" onClick={closeMenu}>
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
              className="masthead__theme-btn"
              onClick={toggleTheme}
              aria-label={
                theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
              }
              title={
                theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
              }
            >
              {theme === "dark" ? <SunIcon size={18} /> : <MoonIcon size={18} />}
            </button>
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
              aria-label="IEEE — Advancing Technology for Humanity"
            >
              <img
                src="/images/ieee-logo.png"
                alt="IEEE — Advancing Technology for Humanity"
                className="masthead__ieee-logo"
              />
            </a>
            <button
              type="button"
              className="masthead__menu-btn"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={
                mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
              }
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <CloseIcon size={22} /> : <MenuIcon size={22} />}
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="masthead__search-panel" role="search">
            <form
              className="container masthead__search-form"
              onSubmit={handleSearchSubmit}
            >
              <SearchIcon size={17} />
              <label htmlFor="site-search" className="sr-only">
                Search events, members, societies, gallery, and pages
              </label>
              <input
                id="site-search"
                type="search"
                placeholder="Search events, EC members, societies, gallery, achievements..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
                autoComplete="off"
              />
              <button type="submit" className="masthead__search-submit">
                Go
              </button>
            </form>

            {searchQuery.trim().length > 0 && (
              <div className="container masthead__search-results" aria-live="polite">
                {searchLoading ? (
                  <p className="search-results__empty">Searching…</p>
                ) : searchResults.length > 0 ? (
                  <ul className="search-results__list">
                    {searchResults.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          className="search-results__item"
                          onClick={() => handleResultNavigate(item.to)}
                        >
                          <span className="search-results__badge">{item.type}</span>
                          <span className="search-results__text">
                            <strong>{item.title}</strong>
                            {item.subtitle && <span>{item.subtitle}</span>}
                          </span>
                          <ArrowRightIcon size={14} />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="search-results__empty">
                    No matching results for &ldquo;{searchQuery.trim()}&rdquo;.
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 3. Primary Navigation + Auth Controls */}
      <nav
        aria-label="Primary navigation"
        className={`primary-nav ${mobileMenuOpen ? "primary-nav--open" : ""} ${
          navFrozen && !showFullTop ? "primary-nav--floating" : ""
        }`}
      >
        <div className="container primary-nav__bar">
          <div className="primary-nav__inner">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={closeMenu}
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

          <div className="primary-nav__auth">
            {!user ? (
              <>
                <NavLink
                  to="/login"
                  onClick={closeMenu}
                  className="nav-auth-link"
                >
                  Login
                </NavLink>
                <NavLink
                  to="/register"
                  onClick={closeMenu}
                  className="nav-auth-btn"
                >
                  Sign Up
                </NavLink>
              </>
            ) : (
              <>
                {canEditAny && (
                  <NavLink
                    to="/editor"
                    onClick={closeMenu}
                    className="nav-auth-link"
                  >
                    Editor Panel
                  </NavLink>
                )}
                {isAdmin && (
                  <NavLink
                    to="/admin"
                    onClick={closeMenu}
                    className="nav-auth-link nav-auth-link--admin"
                  >
                    Admin Panel
                  </NavLink>
                )}
                <NavLink
                  to="/profile"
                  onClick={closeMenu}
                  className="nav-auth-link"
                >
                  Profile
                </NavLink>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="nav-auth-logout"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
    </div>
  );
}
