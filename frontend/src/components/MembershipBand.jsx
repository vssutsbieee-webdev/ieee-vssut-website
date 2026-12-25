import { useRef, useState } from "react";
import { ArrowUpRightIcon } from "./Icons.jsx";
import { useEditorialReveal, useSectionScrollVar } from "../utils/scrollMotion.js";

export default function MembershipBand() {
  const sectionRef = useRef(null);
  useSectionScrollVar(sectionRef, { startOffset: 0.95, endOffset: 0.42 });
  useEditorialReveal(sectionRef);
  const [flipped, setFlipped] = useState(false);

  return (
    <section
      id="membership"
      ref={sectionRef}
      className="membership editorial-reveal"
      aria-labelledby="membership-heading"
    >
      <div className="container membership__inner">
        <div className="membership__copy">
          <span className="eyebrow eyebrow--soft">IEEE MEMBERSHIP</span>
          <h2 id="membership-heading" className="membership__heading">
            Take the next step with IEEE
          </h2>
          <p className="membership__desc">
            Access professional resources, find peers in your field, and become
            part of a global engineering community.
          </p>
          <div style={{ marginTop: "1rem" }}>
            <a
              href="https://www.ieee.org/membership/join/index.html"
              target="_blank"
              rel="noreferrer"
              className="btn btn--white membership__cta"
            >
              Become an IEEE member
              <ArrowUpRightIcon size={15} />
            </a>
          </div>
        </div>

        <div className="membership-card-wrap">
          <div
            className={`membership-flip ${flipped ? "is-flipped" : ""}`}
            role="button"
            tabIndex={0}
            aria-pressed={flipped}
            aria-label="Membership benefits illustration card — click or press Enter to flip"
            onClick={() => setFlipped((prev) => !prev)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setFlipped((prev) => !prev);
              }
            }}
          >
            <div className="membership-flip__inner">
              <div className="membership-flip__face membership-flip__front">
                <span className="membership-flip__tag">
                  ILLUSTRATION · IEEE MEMBER PASS
                </span>
                <strong>IEEE Student Member</strong>
                <p>VSSUT Student Branch · Region 10</p>
                <span className="membership-flip__hint">
                  Click or press Enter to view benefits ↻
                </span>
              </div>

              <div className="membership-flip__face membership-flip__back">
                <span className="membership-flip__tag">
                  ILLUSTRATION · KEY BENEFITS
                </span>
                <ul className="membership-flip__list">
                  <li>IEEE Xplore &amp; Spectrum access</li>
                  <li>Global technical society discounts</li>
                  <li>Scholarships, travel grants &amp; mentorship</li>
                  <li>Branch leadership &amp; hackathon teams</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
