import { useEffect, useMemo, useState } from "react";
import ActionStrip from "../components/ActionStrip.jsx";
import PageBanner from "../components/PageBanner.jsx";
import PageTicker from "../components/PageTicker.jsx";
import {
  BRANCH_COUNSELLOR as FALLBACK_COUNSELLOR,
  CHAPTER_COMMITTEES as FALLBACK_CHAPTERS,
  FACULTY_ADVISORS as FALLBACK_ADVISORS,
} from "../data/ecMembers.js";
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
  const [dbMembers, setDbMembers] = useState(null);
  const [activeTab, setActiveTab] = useState("authorising");
  const [selectedChapterId, setSelectedChapterId] = useState("student-branch");

  useEffect(() => {
    let active = true;
    apiRequest("/api/ec-members")
      .then((res) => {
        if (active && Array.isArray(res?.items) && res.items.length > 0) {
          setDbMembers(res.items);
        }
      })
      .catch(() => {
        // Fallback to local ecMembers.js when backend is offline
      });
    return () => {
      active = false;
    };
  }, []);

  const { branchCounsellor, facultyAdvisors, chapterCommittees } = useMemo(() => {
    if (!dbMembers) {
      return {
        branchCounsellor: FALLBACK_COUNSELLOR,
        facultyAdvisors: FALLBACK_ADVISORS,
        chapterCommittees: FALLBACK_CHAPTERS,
      };
    }

    const bc =
      dbMembers.find(
        (m) => m.section === "authorising_body" && m.groupKey === "branch-counsellor"
      ) || FALLBACK_COUNSELLOR;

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
        (m) => m.groupKey === meta.id && m.section !== "authorising_body"
      );

      const fallbackMatch = FALLBACK_CHAPTERS.find((f) => f.id === meta.id);
      const faculty = fallbackMatch?.faculty || {
        name: bc.name,
        role: meta.id === "student-branch" ? "Branch Counselor" : "Faculty Advisor",
        photo: bc.photo || "",
      };

      const groupMap = new Map();
      membersForChapter.forEach((m) => {
        const gTitle = m.subGroup || `${meta.label} · 2026-2027`;
        if (!groupMap.has(gTitle)) groupMap.set(gTitle, []);
        groupMap.get(gTitle).push({
          id: m._id,
          name: m.name,
          role: m.role,
          photo: m.photo || "",
        });
      });

      const groups =
        groupMap.size > 0
          ? Array.from(groupMap.entries()).map(([title, members]) => ({
              title,
              members,
            }))
          : fallbackMatch?.groups || [];

      return { ...meta, faculty, groups };
    });

    return {
      branchCounsellor: {
        ...bc,
        chapter: bc.chapterLabel || "IEEE VSSUT Student Branch",
      },
      facultyAdvisors: advisors.length > 0 ? advisors : FALLBACK_ADVISORS,
      chapterCommittees: chapters,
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

            <div className="org-tier-1">
              <article className="org-card org-card--lead">
                <ProfileAvatar
                  name={activeChapter.faculty.name}
                  photo={activeChapter.faculty.photo}
                  large
                />
                <h3 className="org-card__name org-card__name--lg">
                  {activeChapter.faculty.role}
                </h3>
                <p className="org-card__scope">{activeChapter.scopeLabel}</p>
                <p className="org-card__faculty-name">
                  {activeChapter.faculty.name}
                </p>
              </article>
            </div>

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
