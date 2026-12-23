import { Link } from "react-router-dom";
import { ArrowRightIcon } from "./Icons.jsx";

const COMMITTEE_ROLES = [
  {
    number: "01",
    role: "Branch Counsellor",
    responsibility: "Faculty guidance and continuity",
  },
  {
    number: "02",
    role: "Chairperson",
    responsibility: "Branch direction and representation",
  },
  {
    number: "03",
    role: "Vice Chairperson",
    responsibility: "Programme planning and coordination",
  },
  {
    number: "04",
    role: "Secretary & Treasurer",
    responsibility: "Records, communication, and finances",
  },
];

export default function CommitteeSection() {
  return (
    <section
      id="ec-members"
      className="section section--tint committee"
      aria-labelledby="committee-heading"
    >
      <div className="container committee__grid">
        <div className="committee__copy">
          <span className="eyebrow">EC MEMBERS</span>
          <h2 id="committee-heading" className="section-heading committee__heading">
            Executive committee
          </h2>
          <p className="committee__desc">
            The committee brings together faculty guidance and student
            leadership to plan branch activities, support members, and
            coordinate with IEEE.
          </p>
          <Link to="/contact" className="text-link committee__link">
            Contact the branch
            <ArrowRightIcon size={15} />
          </Link>
        </div>

        <div className="committee-table" role="table" aria-label="Executive committee roles">
          {COMMITTEE_ROLES.map((item) => (
            <div key={item.number} className="committee-table__row" role="row">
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
    </section>
  );
}
