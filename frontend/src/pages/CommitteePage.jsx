import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeftIcon, ArrowRightIcon } from "../components/Icons.jsx";
import PageBanner from "../components/PageBanner.jsx";
import PageTicker from "../components/PageTicker.jsx";
import { apiRequest } from "../services/api.js";
import { useReducedMotion } from "../utils/scrollMotion.js";

function getInitials(name) {
  if (!name) return "";
  return name
    .replace(/^(Prof\.|Dr\.|Mrs\.|Mr\.|Ms\.)\s+/i, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function ProfileAvatar({ name, photo, large = false }) {
  const [imgError, setImgError] = useState(false);
  const showImage = Boolean(photo) && !imgError;

  return (
    <div className={`org-avatar ${large ? "org-avatar--lg" : ""}`}>
      {showImage ? (
        <img
          src={photo}
          alt={name || "Member portrait"}
          className="org-avatar__img"
          loading="lazy"
          onError={() => setImgError(true)}
        />
      ) : (
        <span className="org-avatar__initials" aria-hidden="true">
          {getInitials(name)}
        </span>
      )}
    </div>
  );
}

const CHAPTER_META = [
  { id: "student-branch", label: "Student Branch", scopeLabel: "(At Student Branch)", accent: "#00629B" },
  { id: "cass", label: "CASS", scopeLabel: "(At CASS Chapter)", accent: "#00843D" },
  { id: "cs", label: "CS", scopeLabel: "(At CS Chapter)", accent: "#EA580C" },
  { id: "sensors-council", label: "Sensors Council", scopeLabel: "(At Sensors Council Chapter)", accent: "#009CA6" },
  { id: "comsoc", label: "ComSoc", scopeLabel: "(At ComSoc Chapter)", accent: "#0284C7" },
  { id: "ies", label: "IES", scopeLabel: "(At IES Chapter)", accent: "#C8102E" },
  { id: "wie", label: "WIE AG", scopeLabel: "(At WIE Affinity Group)", accent: "#7A2E8E" },
];

function MemberContactLinks({ linkedin, email }) {
  if (!linkedin && !email) return null;
  return (
    <div className="org-member-links">
      {linkedin && (
        <a
          href={linkedin}
          target="_blank"
          rel="noreferrer"
          className="org-member-link"
        >
          LinkedIn ↗
        </a>
      )}
      {email && (
        <a href={`mailto:${email}`} className="org-member-link">
          Email
        </a>
      )}
    </div>
  );
}

function ChapterOrbitStage({ members, chapterLabel, groupTitle }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [paused, setPaused] = useState(false);
  const [gridMode, setGridMode] = useState(false);
  const reducedMotion = useReducedMotion();
  const stageRef = useRef(null);
  const dragStateRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
    moved: false,
  });

  useEffect(() => {
    setActiveIdx(0);
    setDragOffset(0);
    setIsDragging(false);
  }, [chapterLabel, groupTitle, members.length]);

  useEffect(() => {
    if (paused || isDragging || gridMode || reducedMotion || members.length <= 1) {
      return undefined;
    }
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % members.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [paused, isDragging, gridMode, reducedMotion, members.length]);

  const goPrev = () =>
    setActiveIdx((prev) => (prev - 1 + members.length) % members.length);
  const goNext = () =>
    setActiveIdx((prev) => (prev + 1) % members.length);

  const getStepPx = () => {
    const width = stageRef.current?.clientWidth || 720;
    return Math.max(130, Math.min(230, width * 0.28));
  };

  const handlePointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === "mouse") return;
    if (e.target.closest("a, button")) return;
    const now = performance.now();
    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      lastX: e.clientX,
      lastTime: now,
      velocity: 0,
      moved: false,
    };
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unsupported
    }
  };

  const handlePointerMove = (e) => {
    const state = dragStateRef.current;
    if (!state.active) return;
    const dx = e.clientX - state.startX;
    if (Math.abs(dx) > 6) {
      state.moved = true;
    }
    const now = performance.now();
    const dt = Math.max(1, now - state.lastTime);
    state.velocity = (e.clientX - state.lastX) / dt;
    state.lastX = e.clientX;
    state.lastTime = now;

    const stepPx = getStepPx();
    setDragOffset(-dx / stepPx);
  };

  const finishDrag = (e) => {
    const state = dragStateRef.current;
    if (!state.active) return;
    state.active = false;
    try {
      if (state.pointerId !== null && e.currentTarget.hasPointerCapture?.(state.pointerId)) {
        e.currentTarget.releasePointerCapture(state.pointerId);
      }
    } catch {
      // Ignore release errors
    }

    const len = members.length;
    if (len > 0) {
      const momentumSteps = Math.abs(state.velocity) > 0.25 ? -state.velocity * 0.35 : 0;
      const deltaIdx = Math.round(dragOffset + momentumSteps);
      if (deltaIdx !== 0) {
        setActiveIdx((prev) => ((prev + deltaIdx) % len + len) % len);
      }
    }
    setDragOffset(0);
    setIsDragging(false);
  };

  if (!members || members.length === 0) return null;

  const len = members.length;
  const virtualIdx = activeIdx + dragOffset;
  const displayIdx = (((Math.round(virtualIdx) % len) + len) % len) + 1;

  return (
    <div className="org-matrix-frame">
      <div className="editor-section-head" style={{ marginBottom: "1rem" }}>
        <h3 className="org-matrix-frame__title" style={{ margin: 0 }}>
          {groupTitle}
        </h3>
        {members.length > 1 && (
          <button
            type="button"
            className="ec-filter-tab"
            onClick={() => setGridMode((p) => !p)}
          >
            {gridMode ? "3D Orbit View" : "Grid View"}
          </button>
        )}
      </div>

      {gridMode || members.length === 1 ? (
        <div className="org-matrix-grid">
          {members.map((member, index) => (
            <article
              key={`${chapterLabel}-${groupTitle}-${member.id || index}-${member.name}`}
              className="org-matrix-card"
            >
              <ProfileAvatar name={member.name} photo={member.photo} large />
              <h4 className="org-matrix-card__primary">{member.name}</h4>
              <p className="org-matrix-card__secondary">{member.role}</p>
              <MemberContactLinks
                linkedin={member.linkedin}
                email={member.email}
              />
            </article>
          ))}
        </div>
      ) : (
        <div
          className="org-orbit"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          aria-roledescription="carousel"
          aria-label={`${groupTitle} 3D office bearers`}
        >
          <div
            ref={stageRef}
            className={`org-orbit__stage ${isDragging ? "is-dragging" : ""}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
          >
            {members.map((member, idx) => {
              let offset = idx - virtualIdx;
              while (offset > len / 2) offset -= len;
              while (offset < -len / 2) offset += len;
              const abs = Math.abs(offset);
              const visible = abs <= 2.35;
              const isCenter = abs < 0.35;
              const theta = offset * (Math.PI / 4.8);
              const sinVal = Math.sin(theta);
              const cosVal = Math.cos(theta);
              const scale = Math.max(0.68, 1.08 - abs * 0.18);
              const opacity = visible
                ? Math.max(0, Math.min(1, 1 - abs * 0.32))
                : 0;
              const blurPx = abs <= 0.25 ? 0 : Math.min(2.4, (abs - 0.25) * 1.15);

              return (
                <article
                  key={`${chapterLabel}-${groupTitle}-${member.id || idx}-${member.name}`}
                  className={`org-matrix-card org-orbit__card ${
                    isCenter ? "is-center" : ""
                  }`}
                  style={{
                    "--orbit-offset": offset.toFixed(4),
                    "--orbit-abs": abs.toFixed(4),
                    "--orbit-sin": sinVal.toFixed(4),
                    "--orbit-cos": cosVal.toFixed(4),
                    "--orbit-scale": scale.toFixed(4),
                    "--orbit-blur": `${blurPx.toFixed(2)}px`,
                    opacity,
                    pointerEvents: visible ? "auto" : "none",
                    zIndex: Math.max(1, Math.round(50 - abs * 12)),
                  }}
                  onClick={() => {
                    if (dragStateRef.current.moved) {
                      dragStateRef.current.moved = false;
                      return;
                    }
                    if (!isCenter) setActiveIdx(idx);
                  }}
                >
                  <ProfileAvatar
                    name={member.name}
                    photo={member.photo}
                    large={isCenter}
                  />
                  <h4 className="org-matrix-card__primary">{member.name}</h4>
                  <p className="org-matrix-card__secondary">{member.role}</p>
                  <MemberContactLinks
                    linkedin={member.linkedin}
                    email={member.email}
                  />
                </article>
              );
            })}
          </div>

          <div className="org-orbit__controls">
            <button
              type="button"
              className="ec-filter-tab"
              onClick={goPrev}
              aria-label="Previous office bearer"
            >
              <ArrowLeftIcon size={15} />
            </button>
            <span className="org-orbit__counter">
              {displayIdx} / {members.length}
            </span>
            <button
              type="button"
              className="ec-filter-tab"
              onClick={goNext}
              aria-label="Next office bearer"
            >
              <ArrowRightIcon size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CommitteePage() {
  const [dbMembers, setDbMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState("authorising");
  const [selectedChapterId, setSelectedChapterId] = useState("student-branch");
  const [sessionFilter, setSessionFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const ids = [
      ["panel-authorising", "authorising"],
      ["panel-committees", "committees"],
      ["panel-coordinators", "coordinators"],
    ];
    if (!("IntersectionObserver" in window)) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const top = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        const match = ids.find(([elId]) => elId === top?.target?.id);
        if (match) setActiveSection(match[1]);
      },
      { threshold: [0.2, 0.45], rootMargin: "-18% 0px -45% 0px" }
    );
    ids.forEach(([elId]) => {
      const el = document.getElementById(elId);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [loading]);

  const jumpTo = (elId, key) => {
    setActiveSection(key);
    const el = document.getElementById(elId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  useEffect(() => {
    let active = true;
    apiRequest("/api/ec-members")
      .then((res) => {
        if (active && Array.isArray(res?.items)) {
          setDbMembers(res.items);
        }
      })
      .catch(() => {
        if (active) setDbMembers([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const sessions = useMemo(() => {
    const set = new Set();
    dbMembers.forEach((m) => {
      if (m.session) set.add(String(m.session).trim());
    });
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [dbMembers]);

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return dbMembers.filter((m) => {
      if (sessionFilter !== "all" && String(m.session || "").trim() !== sessionFilter) {
        return false;
      }
      if (!q) return true;
      const hay = [m.name, m.role, m.chapterLabel, m.subGroup, m.groupKey]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [dbMembers, sessionFilter, searchQuery]);

  const { branchCounsellor, facultyAdvisors, chapterCommittees, coordinatorGroups } = useMemo(() => {
    const bc =
      filteredMembers.find(
        (m) => m.section === "authorising_body" && m.groupKey === "branch-counsellor"
      ) || null;

    const advisors = filteredMembers
      .filter(
        (m) => m.section === "authorising_body" && m.groupKey === "faculty-advisors"
      )
      .map((m) => ({
        id: m._id,
        name: m.name,
        role: m.role,
        chapter: m.chapterLabel || "",
        photo: m.photo || "",
        linkedin: m.linkedin || "",
        email: m.email || "",
      }));

    const chapters = CHAPTER_META.map((meta) => {
      const membersForChapter = filteredMembers.filter(
        (m) =>
          m.groupKey === meta.id &&
          m.section !== "authorising_body" &&
          m.section !== "coordinators"
      );

      const isAdvisorRole = (role = "") =>
        /advisor|counsel/i.test(String(role));

      const facultyList = membersForChapter
        .filter((m) => isAdvisorRole(m.role))
        .map((m) => ({
          id: m._id,
          name: m.name,
          role: m.role,
          chapter: m.chapterLabel || meta.label,
          photo: m.photo || "",
          linkedin: m.linkedin || "",
          email: m.email || "",
        }));

      const groupMap = new Map();
      membersForChapter
        .filter((m) => !isAdvisorRole(m.role))
        .forEach((m) => {
          const gTitle = m.subGroup || `${meta.label} · 2026-2027`;
          if (!groupMap.has(gTitle)) groupMap.set(gTitle, []);
          groupMap.get(gTitle).push({
            id: m._id,
            name: m.name,
            role: m.role,
            photo: m.photo || "",
            linkedin: m.linkedin || "",
            email: m.email || "",
          });
        });

      const groups = Array.from(groupMap.entries()).map(([title, members]) => ({
        title,
        members,
      }));

      return { ...meta, facultyList, groups };
    });

    const coordMap = new Map();
    filteredMembers
      .filter(
        (m) =>
          m.section === "coordinators" ||
          m.groupKey === "coordinators" ||
          m.groupKey === "asst-coordinators"
      )
      .forEach((m) => {
        const gTitle =
          m.subGroup ||
          (m.groupKey === "asst-coordinators"
            ? "Assistant Coordinators"
            : "Coordinators");
        if (!coordMap.has(gTitle)) coordMap.set(gTitle, []);
        coordMap.get(gTitle).push({
          id: m._id,
          name: m.name,
          role: m.role,
          chapter: m.chapterLabel || "",
          photo: m.photo || "",
          linkedin: m.linkedin || "",
          email: m.email || "",
        });
      });

    const coordOrder = (title) => {
      const t = title.toLowerCase();
      if (t === "coordinators") return 0;
      if (t === "assistant coordinators") return 1;
      return 2;
    };

    const coordinators = Array.from(coordMap.entries())
      .map(([title, members]) => ({
        title,
        members,
      }))
      .sort((a, b) => coordOrder(a.title) - coordOrder(b.title));

    return {
      branchCounsellor: bc
        ? {
            ...bc,
            chapter: bc.chapterLabel || "IEEE VSSUT Student Branch",
          }
        : null,
      facultyAdvisors: advisors,
      chapterCommittees: chapters,
      coordinatorGroups: coordinators,
    };
  }, [filteredMembers]);

  const activeChapter =
    chapterCommittees.find((c) => c.id === selectedChapterId) ||
    chapterCommittees[0];

  return (
    <div className="events-page">
      <PageBanner
        eyebrow="EC MEMBERS · 2026-2027"
        title="Executive committee"
        description="Meet the Authorising Body and the Student Branch, Societies, and Affinity Group office bearers leading IEEE VSSUT Burla."
        cardLabel="ORGANIZATION"
        cardTitle="Authorising Body · SB · 5 Societies · 1 AG"
        cardText="CASS, Computer Society, Sensors Council, ComSoc, IES, and WIE Affinity Group."
      />

      {/* Unified Scroll Jump Bar + Search & Session Controls */}
      <div className="events-filter-bar org-tabs-bar">
        <div
          className="container events-filter-bar__inner org-tabs-bar__inner"
          role="navigation"
          aria-label="Committee sections"
        >
          <button
            type="button"
            onClick={() => jumpTo("panel-authorising", "authorising")}
            className={`events-filter-pill org-tab-btn ${
              activeSection === "authorising" ? "events-filter-pill--active org-tab-btn--active" : ""
            }`}
          >
            Authorising Body
          </button>
          <button
            type="button"
            onClick={() => jumpTo("panel-committees", "committees")}
            className={`events-filter-pill org-tab-btn ${
              activeSection === "committees" ? "events-filter-pill--active org-tab-btn--active" : ""
            }`}
          >
            Student Branch &amp; Other Chapters
          </button>
          <button
            type="button"
            onClick={() => jumpTo("panel-coordinators", "coordinators")}
            className={`events-filter-pill org-tab-btn ${
              activeSection === "coordinators" ? "events-filter-pill--active org-tab-btn--active" : ""
            }`}
          >
            Coordinators &amp; Asst. Coordinators
          </button>

          <div className="org-controls-bar">
            <input
              type="search"
              className="events-filter-select org-search-input"
              placeholder="Search name or role…"
              aria-label="Search EC members"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {sessions.length > 0 && (
              <select
                className="events-filter-select"
                aria-label="Filter by session year"
                value={sessionFilter}
                onChange={(e) => setSessionFilter(e.target.value)}
              >
                <option value="all">All Sessions</option>
                {sessions.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
      </div>

      {/* SECTION 1: Authorising Body */}
      <section
        id="panel-authorising"
        className="section section--transparent org-section"
      >
          <div className="container">
            <div className="org-heading-wrap">
              <h2 className="org-heading">Authorising Body</h2>
              <span className="org-heading__line" aria-hidden="true" />
            </div>

            {loading ? (
              <div className="events-empty">
                <div className="events-empty__card">
                  <p className="loading-text">Loading committee members…</p>
                </div>
              </div>
            ) : !branchCounsellor && facultyAdvisors.length === 0 ? (
              <div className="events-empty">
                <div className="events-empty__card">
                  <h2>No Members Added Yet</h2>
                  <p>Authorising body members will appear here once added.</p>
                </div>
              </div>
            ) : (
              <>
                {branchCounsellor && (
                  <div className="org-tier-1">
                    <article className="org-card org-card--lead">
                      <ProfileAvatar
                        name={branchCounsellor.name}
                        photo={branchCounsellor.photo}
                        large
                      />
                      <h3 className="org-card__name org-card__name--lg">
                        {branchCounsellor.name}
                      </h3>
                      <p className="org-card__role">{branchCounsellor.role}</p>
                    </article>
                  </div>
                )}

                {facultyAdvisors.length > 0 && (
                  <div className="org-advisors-grid">
                    {facultyAdvisors.map((advisor) => (
                      <article
                        key={advisor.id || advisor.name}
                        className="org-card org-card--advisor"
                      >
                        <ProfileAvatar name={advisor.name} photo={advisor.photo} />
                        <h3 className="org-card__name">{advisor.name}</h3>
                        <p className="org-card__role">{advisor.role}</p>
                        {advisor.chapter && (
                          <span className="org-card__chapter">{advisor.chapter}</span>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </section>

      {/* SECTION 2: Student Branch & Other Chapters */}
      <section
        id="panel-committees"
        className="section section--transparent org-section org-section--themed"
        style={{ "--chapter-accent": activeChapter?.accent || "#00629B" }}
      >
          <div className="container">
            <div className="org-heading-wrap">
              <h2 className="org-heading">
                Student Branch &amp; Other Chapters
              </h2>
              <span className="org-heading__line" aria-hidden="true" />
            </div>

            <div
              className="ec-filter-tabs ec-filter-tabs--centered"
              role="tablist"
              aria-label="Select Student Branch or chapter"
            >
              {chapterCommittees.map((chapter) => (
                <button
                  key={chapter.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedChapterId === chapter.id}
                  onClick={() => setSelectedChapterId(chapter.id)}
                  style={{ "--chapter-accent": chapter.accent }}
                  className={`ec-filter-tab ec-filter-tab--accent ${
                    selectedChapterId === chapter.id
                      ? "ec-filter-tab--active"
                      : ""
                  }`}
                >
                  {chapter.label}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="events-empty">
                <div className="events-empty__card">
                  <p className="loading-text">Loading committee members…</p>
                </div>
              </div>
            ) : (
              <>
                {activeChapter.facultyList?.length > 0 && (
                  <div
                    className={`org-tier-1 ${
                      activeChapter.facultyList.length > 1
                        ? "org-tier-1--multi"
                        : ""
                    }`}
                  >
                    {activeChapter.facultyList.map((fac, i) => (
                      <article
                        key={fac.id || `${fac.name}-${i}`}
                        className="org-card org-card--lead"
                      >
                        <ProfileAvatar
                          name={fac.name}
                          photo={fac.photo}
                          large
                        />
                        <h3 className="org-card__name org-card__name--lg">
                          {fac.role}
                        </h3>
                        <p className="org-card__scope">
                          {activeChapter.scopeLabel}
                        </p>
                        <p className="org-card__faculty-name">{fac.name}</p>
                      </article>
                    ))}
                  </div>
                )}

                {activeChapter.groups.length > 0 ? (
                  <div className="org-matrix-stack">
                    {activeChapter.groups.map((group) => (
                      <ChapterOrbitStage
                        key={`${activeChapter.id}-${group.title}`}
                        members={group.members}
                        chapterLabel={activeChapter.label}
                        groupTitle={group.title}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="events-empty">
                    <div className="events-empty__card">
                      <h2>No Members Added Yet</h2>
                      <p>Members for {activeChapter.label} will appear here once added.</p>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

      {/* SECTION 3: Coordinators & Asst. Coordinators */}
      <section
        id="panel-coordinators"
        className="section section--transparent org-section"
      >
          <div className="container">
            <div className="org-heading-wrap">
              <h2 className="org-heading">
                Coordinators &amp; Asst. Coordinators
              </h2>
              <span className="org-heading__line" aria-hidden="true" />
            </div>

            {loading ? (
              <div className="events-empty">
                <div className="events-empty__card">
                  <p className="loading-text">Loading coordinators…</p>
                </div>
              </div>
            ) : coordinatorGroups.length > 0 ? (
              <div className="org-matrix-stack">
                {coordinatorGroups.map((group) => (
                  <div key={group.title} className="org-matrix-frame">
                    <h3 className="org-matrix-frame__title">{group.title}</h3>
                    <div className="org-matrix-grid">
                      {group.members.map((member, index) => (
                        <article
                          key={`coord-${group.title}-${member.id || index}-${member.name}`}
                          className="org-matrix-card"
                        >
                          <ProfileAvatar
                            name={member.name}
                            photo={member.photo}
                          />
                          <h4 className="org-matrix-card__primary">
                            {member.name}
                          </h4>
                          <p className="org-matrix-card__secondary">
                            {member.role}
                          </p>
                          {member.chapter && (
                            <span className="org-card__chapter">
                              {member.chapter}
                            </span>
                          )}
                          <MemberContactLinks
                            linkedin={member.linkedin}
                            email={member.email}
                          />
                        </article>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="events-empty">
                <div className="events-empty__card">
                  <h2>No Coordinators Added Yet</h2>
                  <p>
                    Add Coordinators or Assistant Coordinators from the Editor
                    Panel → EC Members (Section: coordinators).
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

      <PageTicker label="Executive Committee" />
    </div>
  );
}
