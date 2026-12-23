import { useState } from "react";
import ActionStrip from "../components/ActionStrip.jsx";
import PageBanner from "../components/PageBanner.jsx";
import {
  BRANCH_COUNSELLOR,
  CHAPTER_COMMITTEES,
  FACULTY_ADVISORS,
} from "../data/ecMembers.js";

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

export default function CommitteePage() {
  const [activeTab, setActiveTab] = useState("authorising");
  const [selectedChapterId, setSelectedChapterId] = useState("student-branch");

  const activeChapter =
    CHAPTER_COMMITTEES.find((c) => c.id === selectedChapterId) ||
    CHAPTER_COMMITTEES[0];

  return (
    <>
      <PageBanner
        eyebrow="EC MEMBERS · 2026-2027"
        title="Executive committee"
        description="Meet the Authorising Body and the Student Branch, Societies, and Affinity Group office bearers leading IEEE VSSUT Burla."
        cardLabel="ORGANIZATION"
        cardTitle="Authorising Body · SB · 5 Societies · 1 AG"
        cardText="CASS, Computer Society, Sensors Council, ComSoc, IES, and WIE Affinity Group."
      />

      {/* Main 2-Tab Switcher */}
      <div className="org-tabs-bar">
        <div
          className="container org-tabs-bar__inner"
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
            className={`org-tab-btn ${
              activeTab === "authorising" ? "org-tab-btn--active" : ""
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
            className={`org-tab-btn ${
              activeTab === "committees" ? "org-tab-btn--active" : ""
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
          className="section section--white org-section"
        >
          <div className="container">
            <div className="org-heading-wrap">
              <h2 className="org-heading">Authorising Body</h2>
              <span className="org-heading__line" aria-hidden="true" />
            </div>

            {/* Tier 1 — Branch Counsellor (Centered) */}
            <div className="org-tier-1">
              <article className="org-card org-card--lead">
                <ProfileAvatar
                  name={BRANCH_COUNSELLOR.name}
                  photo={BRANCH_COUNSELLOR.photo}
                  large
                />
                <h3 className="org-card__name org-card__name--lg">
                  {BRANCH_COUNSELLOR.name}
                </h3>
                <p className="org-card__role">{BRANCH_COUNSELLOR.role}</p>
              </article>
            </div>

            {/* Tier 2 — Faculty Advisors (4-Column Row) */}
            <div className="org-advisors-grid">
              {FACULTY_ADVISORS.map((advisor) => (
                <article key={advisor.id} className="org-card org-card--advisor">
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
          className="section section--white org-section"
        >
          <div className="container">
            <div className="org-heading-wrap">
              <h2 className="org-heading">
                Student Branch &amp; Other Chapters
              </h2>
              <span className="org-heading__line" aria-hidden="true" />
            </div>

            {/* Chapter / SB Switcher */}
            <div
              className="ec-filter-tabs ec-filter-tabs--centered"
              role="tablist"
              aria-label="Select Student Branch or chapter"
            >
              {CHAPTER_COMMITTEES.map((chapter) => (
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

            {/* Tier 1 — Branch Counsellor / Faculty Advisor (Centered) */}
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

            {/* Tier 2 — Framed Executive Committee Container(s) */}
            <div className="org-matrix-stack">
              {activeChapter.groups.map((group) => (
                <div key={group.title} className="org-matrix-frame">
                  <h3 className="org-matrix-frame__title">{group.title}</h3>
                  <div className="org-matrix-grid">
                    {group.members.map((member, index) => (
                      <article
                        key={`${activeChapter.id}-${group.title}-${index}-${member.name}`}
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
    </>
  );
}
