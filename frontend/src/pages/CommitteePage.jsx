import ActionStrip from "../components/ActionStrip.jsx";
import PageBanner from "../components/PageBanner.jsx";

const COMMITTEE_ROLES = [
  {
    number: "01",
    role: "Branch Counsellor",
    responsibility:
      "Provides faculty guidance, institutional alignment, and continuity across academic years.",
  },
  {
    number: "02",
    role: "Chairperson",
    responsibility:
      "Leads branch direction, chairs committee meetings, and represents the student branch to IEEE.",
  },
  {
    number: "03",
    role: "Vice Chairperson",
    responsibility:
      "Coordinates annual programmes, chapter collaboration, and technical initiative planning.",
  },
  {
    number: "04",
    role: "Secretary & Treasurer",
    responsibility:
      "Maintains official records, member communication, event reporting, and branch finances.",
  },
];

const LEADERSHIP_NOTES = [
  {
    kicker: "FACULTY GUIDANCE",
    title: "Continuity & oversight",
    text: "The Branch Counsellor mentors student officers and ensures compliance with IEEE Student Branch guidelines and university policies.",
  },
  {
    kicker: "STUDENT OFFICERS",
    title: "Collaborative execution",
    text: "Student office-bearers work closely with chapter chairs and volunteers to plan workshops, seminars, and technical competitions.",
  },
];

export default function CommitteePage() {
  return (
    <>
      <PageBanner
        eyebrow="EC MEMBERS"
        title="Executive committee"
        description="Faculty guidance and student leadership working together to plan branch activities, support members, and coordinate with IEEE."
        cardLabel="GOVERNANCE"
        cardTitle="4 Core Office Roles"
        cardText="Individual member names and tenure details can be populated here from the backend or updated each academic session."
      />

      <section className="section section--white">
        <div className="container committee-page__grid">
          <div>
            <div className="section-head">
              <span className="eyebrow">BRANCH STRUCTURE</span>
              <h2 className="section-heading">Committee roles</h2>
              <p className="section-subtitle">
                Core responsibilities that keep IEEE VSSUT Student Branch
                running effectively throughout the year.
              </p>
            </div>

            <div className="committee-table" role="table" aria-label="Executive committee roles">
              {COMMITTEE_ROLES.map((item) => (
                <div key={item.number} className="committee-table__row committee-table__row--wide" role="row">
                  <span className="committee-table__num" role="cell">
                    {item.number}
                  </span>
                  <span className="committee-table__role" role="cell">
                    {item.role}
                  </span>
                  <span className="committee-table__resp" role="cell">
                    {item.responsibility}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <aside className="committee-page__aside">
            {LEADERSHIP_NOTES.map((note) => (
              <div key={note.title} className="info-card">
                <span className="card-kicker">{note.kicker}</span>
                <h3 className="info-card__title">{note.title}</h3>
                <p className="info-card__desc">{note.text}</p>
              </div>
            ))}
          </aside>
        </div>
      </section>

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
