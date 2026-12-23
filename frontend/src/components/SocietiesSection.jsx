import {
  ArrowUpRightIcon,
  BriefcaseIcon,
  ChipIcon,
  UsersIcon,
} from "./Icons.jsx";

const COMMUNITIES = [
  {
    kicker: "TECHNICAL COMMUNITIES",
    title: "Technical societies",
    description:
      "Go deeper in a discipline, from computing and robotics to power and electronics.",
    cta: "Explore societies",
    href: "https://www.ieee.org/communities/societies/",
    Icon: ChipIcon,
  },
  {
    kicker: "INCLUSION & MENTORSHIP",
    title: "Women in Engineering",
    description:
      "Connect with a global community that supports women in engineering and technology.",
    cta: "Explore IEEE WIE",
    href: "https://wie.ieee.org/",
    Icon: UsersIcon,
  },
  {
    kicker: "CAREER DEVELOPMENT",
    title: "Young Professionals",
    description:
      "Connect with early-career engineers and explore resources for life after graduation.",
    cta: "Explore IEEE YP",
    href: "https://yp.ieee.org/",
    Icon: BriefcaseIcon,
  },
];

export default function SocietiesSection() {
  return (
    <section
      id="societies"
      className="section section--white societies"
      aria-labelledby="societies-heading"
    >
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">SOCIETIES &amp; AFFINITY GROUPS</span>
          <h2 id="societies-heading" className="section-heading">
            Find your IEEE community
          </h2>
          <p className="section-subtitle">
            Explore the wider IEEE network through specialist societies and
            affinity groups.
          </p>
        </div>

        <div className="societies__grid">
          {COMMUNITIES.map(({ kicker, title, description, cta, href, Icon }) => (
            <article key={title} className="community-card">
              <div className="icon-badge community-card__icon" aria-hidden="true">
                <Icon size={20} />
              </div>
              <span className="card-kicker">{kicker}</span>
              <h3 className="community-card__title">{title}</h3>
              <p className="community-card__desc">{description}</p>
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className="text-link community-card__link"
              >
                {cta}
                <ArrowUpRightIcon size={14} />
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
