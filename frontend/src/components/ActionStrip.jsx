import { Link } from "react-router-dom";
import { ArrowRightIcon, ArrowUpRightIcon } from "./Icons.jsx";

export default function ActionStrip({
  eyebrow,
  title,
  description,
  ctaLabel,
  to,
  href,
}) {
  return (
    <section className="action-strip">
      <div className="container action-strip__inner">
        <div className="action-strip__copy">
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <h2 className="action-strip__title">{title}</h2>
          <p className="action-strip__desc">{description}</p>
        </div>

        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="btn btn--primary"
          >
            {ctaLabel}
            <ArrowUpRightIcon size={15} />
          </a>
        ) : (
          <Link to={to} className="btn btn--primary">
            {ctaLabel}
            <ArrowRightIcon size={15} />
          </Link>
        )}
      </div>
    </section>
  );
}
