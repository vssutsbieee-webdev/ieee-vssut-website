import ActionStrip from "../components/ActionStrip.jsx";
import {
  ArrowUpRightIcon,
  BriefcaseIcon,
  ChipIcon,
  UsersIcon,
} from "../components/Icons.jsx";
import PageBanner from "../components/PageBanner.jsx";

const COMMUNITIES = [
  {
    kicker: "TECHNICAL COMMUNITIES",
    title: "Technical societies",
    description:
      "Go deeper in a discipline, from computing and robotics to power, communications, and electronics.",
    cta: "Explore societies",
    href: "https://www.ieee.org/communities/societies/",
    Icon: ChipIcon,
  },
  {
    kicker: "INCLUSION & MENTORSHIP",
    title: "Women in Engineering",
    description:
      "Connect with a global community that supports and inspires women in engineering and technology.",
    cta: "Explore IEEE WIE",
    href: "https://wie.ieee.org/",
    Icon: UsersIcon,
  },
  {
    kicker: "CAREER DEVELOPMENT",
    title: "Young Professionals",
    description:
      "Connect with early-career engineers and explore mentorship and resources for life after graduation.",
    cta: "Explore IEEE YP",
    href: "https://yp.ieee.org/",
    Icon: BriefcaseIcon,
  },
];

const CHAPTERS = [
  { code: "CASS", name: "Circuits and Systems Society" },
  { code: "CS", name: "Computer Society" },
  { code: "SENSORS", name: "Sensors Council" },
  { code: "COMSOC", name: "Communications Society" },
  { code: "IES", name: "Industrial Electronics Society" },
  { code: "WIE AG", name: "Women in Engineering Affinity Group" },
];

export default function SocietiesPage() {
  return (
    <>
      <PageBanner
        eyebrow="SOCIETIES & AFFINITY GROUPS"
        title="Societies & affinity groups"
        description="Explore specialist IEEE societies, technical chapters, and affinity groups open to students at VSSUT Burla."
        cardLabel="NETWORK"
        cardTitle="6 Chapters & Affinity Groups"
        cardText="CASS, Computer Society, Sensors Council, ComSoc, IES, and Women in Engineering (WIE AG)."
      />

      <section className="section section--white">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">GLOBAL NETWORK</span>
            <h2 className="section-heading">Find your IEEE community</h2>
            <p className="section-subtitle">
              Connect with specialized technical domains and affinity groups
              across the wider IEEE ecosystem.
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

          <div className="chapters-block">
            <div className="section-head">
              <span className="eyebrow">AT VSSUT BURLA</span>
              <h2 className="section-heading">Branch chapters &amp; AGs</h2>
            </div>
            <div className="chapters-grid">
              {CHAPTERS.map((chapter) => (
                <article key={chapter.code} className="chapter-card">
                  <span className="card-kicker">{chapter.code}</span>
                  <h3 className="chapter-card__title">{chapter.name}</h3>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <ActionStrip
        eyebrow="IEEE MEMBERSHIP"
        title="Ready to join a chapter?"
        description="Become an IEEE student member to access technical societies, digital libraries, and global competitions."
        ctaLabel="Become an IEEE member"
        href="https://www.ieee.org/membership/join/index.html"
      />
    </>
  );
}
