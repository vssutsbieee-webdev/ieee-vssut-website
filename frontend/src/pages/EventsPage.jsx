import ActionStrip from "../components/ActionStrip.jsx";
import { MicIcon, MonitorIcon, TrophyIcon } from "../components/Icons.jsx";
import PageBanner from "../components/PageBanner.jsx";

const ACTIVITY_FORMATS = [
  {
    title: "Technical workshops",
    description:
      "Get hands-on with engineering tools, practical exercises, and guided small-group lab sessions across domains.",
    Icon: MonitorIcon,
  },
  {
    title: "Talks & seminars",
    description:
      "Hear from faculty, alumni, researchers, and industry professionals about emerging technology and careers.",
    Icon: MicIcon,
  },
  {
    title: "Projects & competitions",
    description:
      "Collaborate with peers to prototype solutions, put ideas to the test, and represent VSSUT at regional and global events.",
    Icon: TrophyIcon,
  },
];

export default function EventsPage() {
  return (
    <>
      <PageBanner
        eyebrow="EVENTS & ACTIVITIES"
        title="Events & activities"
        description="Explore branch spotlights, technical workshops, seminars, and student competitions across the academic year."
        cardLabel="PROGRAMMES"
        cardTitle="Learn, build & connect"
        cardText="Upcoming event listings and registrations can be wired directly to the Express & MongoDB backend."
      />

      <section className="section section--white">
        <div className="container events__grid">
          <article className="spotlight-card spotlight-card--navy">
            <div className="spotlight-card__navy-body">
              <span className="eyebrow eyebrow--light">CAMPUS SPOTLIGHT</span>
              <h2 className="spotlight-card__navy-title">
                VSSUT IEEE Society at Jakarta for YESIST12 2026
              </h2>
              <p className="spotlight-card__navy-desc">
                VSSUT students demonstrated their engineering work at the 2026
                YESIST12 event in Indonesia, representing the branch on an
                international stage.
              </p>
              <div className="spotlight-card__meta">
                <span>International Event</span>
                <span aria-hidden="true">·</span>
                <span>Jakarta, Indonesia</span>
                <span aria-hidden="true">·</span>
                <span>2026</span>
              </div>
            </div>
          </article>

          <div className="events__stack">
            {ACTIVITY_FORMATS.map(({ title, description, Icon }) => (
              <article key={title} className="activity-card">
                <div className="icon-badge" aria-hidden="true">
                  <Icon size={20} />
                </div>
                <div className="activity-card__body">
                  <h3 className="activity-card__title">{title}</h3>
                  <p className="activity-card__desc">{description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <ActionStrip
        eyebrow="PROPOSE AN EVENT"
        title="Have an idea for a workshop or talk?"
        description="Share a topic, speaker suggestion, or collaboration proposal with the IEEE VSSUT executive committee."
        ctaLabel="Contact the branch"
        to="/contact"
      />
    </>
  );
}
