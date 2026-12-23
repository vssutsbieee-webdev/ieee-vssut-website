import { useEffect, useMemo, useState } from "react";
import ActionStrip from "../components/ActionStrip.jsx";
import PageBanner from "../components/PageBanner.jsx";
import PageTicker from "../components/PageTicker.jsx";
import { apiRequest } from "../services/api.js";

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
  { id: "student-branch", label: "Student Branch", scopeLabel: "(At Student Branch)" },
  { id: "cass", label: "CASS", scopeLabel: "(At CASS Chapter)" },
  { id: "cs", label: "CS", scopeLabel: "(At CS Chapter)" },
  { id: "sensors-council", label: "Sensors Council", scopeLabel: "(At Sensors Council Chapter)" },
  { id: "comsoc", label: "ComSoc", scopeLabel: "(At ComSoc Chapter)" },
  { id: "ies", label: "IES", scopeLabel: "(At IES Chapter)" },
  { id: "wie", label: "WIE AG", scopeLabel: "(At WIE Affinity Group)" },
];

export default function CommitteePage() {
  const [dbMembers, setDbMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("authorising");
  const [selectedChapterId, setSelectedChapterId] = useState("student-branch");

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

  const { branchCounsellor, facultyAdvisors, chapterCommittees, coordinatorGroups } = useMemo(() => {
    const bc =
      dbMembers.find(
        (m) => m.section === "authorising_body" && m.groupKey === "branch-counsellor"
      ) || null;

    const advisors = dbMembers
      .filter(
        (m) => m.section === "authorising_body" && m.groupKey === "faculty-advisors"
      )
      .map((m) => ({
        id: m._id,
        name: m.name,
        role: m.role,
        chapter: m.chapterLabel || "",
        photo: m.photo || "",
      }));

    const chapters = CHAPTER_META.map((meta) => {
      const membersForChapter = dbMembers.filter(
        (m) =>
          m.groupKey === meta.id &&
          m.section !== "authorising_body" &&
          m.section !== "coordinators"
      );

      const isAdvisorRole = (role = "") =>
        /advisor|counsel/i.test(String(role));

      const matchToken =
        meta.id === "student-branch"
          ? "student branch"
          : meta.label.toLowerCase();

      const matchingGlobalAdvisors = advisors.filter((a) => {
        const ch = (a.chapter || "").toLowerCase();
        return ch.includes(matchToken) || ch.includes(meta.id);
      });

      const chapterScopedAdvisors = membersForChapter
        .filter((m) => isAdvisorRole(m.role))
        .map((m) => ({
          id: m._id,
          name: m.name,
          role: m.role,
          chapter: m.chapterLabel || meta.label,
          photo: m.photo || "",
        }));

      const combinedAdvisors = [];
      const seenAdvisorKeys = new Set();
      for (const adv of [...matchingGlobalAdvisors, ...chapterScopedAdvisors]) {
        const key = `${(adv.name || "").toLowerCase()}::${(adv.role || "").toLowerCase()}`;
        if (!adv.name || seenAdvisorKeys.has(key)) continue;
        seenAdvisorKeys.add(key);
        combinedAdvisors.push(adv);
      }

      const facultyList =
        combinedAdvisors.length > 0
          ? combinedAdvisors
          : bc
          ? [
              {
                id: bc._id,
                name: bc.name,
                role:
                  meta.id === "student-branch"
                    ? "Branch Counselor"
                    : "Faculty Advisor",
                photo: bc.photo || "",
              },
            ]
          : [];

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
          });
        });

      const groups = Array.from(groupMap.entries()).map(([title, members]) => ({
        title,
        members,
      }));

      return { ...meta, facultyList, groups };
    });

    const coordMap = new Map();
    dbMembers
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
        });
      });

    const coordinators = Array.from(coordMap.entries()).map(([title, members]) => ({
      title,
      members,
    }));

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
  }, [dbMembers]);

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

      {/* Main 2-Tab Switcher */}
      <div className="events-filter-bar org-tabs-bar">
        <div
          className="container events-filter-bar__inner org-tabs-bar__inner"
          role="tablist"
          aria-label="Team views"
        >
          <button
            type="button"
            role="tab"
            id="tab-authorising"
            aria-selected={activeTab === "authorising"}
            aria-controls="panel-authorising"
            onClick={() => setActiveTab("authorising")}
            className={`events-filter-pill org-tab-btn ${
              activeTab === "authorising" ? "events-filter-pill--active org-tab-btn--active" : ""
            }`}
          >
            Authorising Body
          </button>
          <button
            type="button"
            role="tab"
            id="tab-committees"
            aria-selected={activeTab === "committees"}
            aria-controls="panel-committees"
            onClick={() => setActiveTab("committees")}
            className={`events-filter-pill org-tab-btn ${
              activeTab === "committees" ? "events-filter-pill--active org-tab-btn--active" : ""
            }`}
          >
            Student Branch &amp; Other Chapters
          </button>
          <button
            type="button"
            role="tab"
            id="tab-coordinators"
            aria-selected={activeTab === "coordinators"}
            aria-controls="panel-coordinators"
            onClick={() => setActiveTab("coordinators")}
            className={`events-filter-pill org-tab-btn ${
              activeTab === "coordinators" ? "events-filter-pill--active org-tab-btn--active" : ""
            }`}
          >
            Coordinators &amp; Asst. Coordinators
          </button>
        </div>
      </div>

      {/* TAB 1: Authorising Body */}
      {activeTab === "authorising" && (
        <section
          id="panel-authorising"
          role="tabpanel"
          aria-labelledby="tab-authorising"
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
      )}

      {/* TAB 2: Student Branch & Other Chapters */}
      {activeTab === "committees" && (
        <section
          id="panel-committees"
          role="tabpanel"
          aria-labelledby="tab-committees"
          className="section section--transparent org-section"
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
                  className={`ec-filter-tab ${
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
                      <div key={group.title} className="org-matrix-frame">
                        <h3 className="org-matrix-frame__title">{group.title}</h3>
                        <div className="org-matrix-grid">
                          {group.members.map((member, index) => (
                            <article
                              key={`${activeChapter.id}-${group.title}-${member.id || index}-${member.name}`}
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
                            </article>
                          ))}
                        </div>
                      </div>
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
      )}

      {/* TAB 3: Coordinators & Asst. Coordinators */}
      {activeTab === "coordinators" && (
        <section
          id="panel-coordinators"
          role="tabpanel"
          aria-labelledby="tab-coordinators"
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
      )}

      <ActionStrip
        eyebrow="REACH OUT"
        title="Questions for the committee?"
        description="Get in touch regarding membership, chapter coordination, sponsorship, or upcoming branch events."
        ctaLabel="Contact the branch"
        to="/contact"
      />

      <PageTicker label="Executive Committee" />
    </div>
  );
}
