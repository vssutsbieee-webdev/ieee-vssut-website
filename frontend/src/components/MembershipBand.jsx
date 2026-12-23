import { ArrowUpRightIcon } from "./Icons.jsx";

export default function MembershipBand() {
  return (
    <section id="membership" className="membership" aria-labelledby="membership-heading">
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
        </div>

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
    </section>
  );
}
