import { useState } from "react";
import ActionStrip from "../components/ActionStrip.jsx";
import { ArrowUpRightIcon, PinIcon } from "../components/Icons.jsx";
import PageBanner from "../components/PageBanner.jsx";

const PILLARS = [
  {
    number: "01",
    title: "Vision",
    description:
      "Foster a collaborative student engineering community rooted in curiosity, ethics, and real-world problem solving.",
  },
  {
    number: "02",
    title: "Mission",
    description:
      "Connect VSSUT students with practical workshops, research exposure, mentorship, and the global IEEE network.",
  },
  {
    number: "03",
    title: "Affiliation",
    description:
      "Student Branch at Veer Surendra Sai University of Technology (VSSUT), Burla, Sambalpur, Odisha.",
  },
];

export default function AboutPage() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <>
      <PageBanner
        eyebrow="ABOUT VSSUT SB"
        title="Welcome to IEEE VSSUT"
        description="A student-led technical community at Veer Surendra Sai University of Technology, Burla, connecting classroom fundamentals with practical engineering."
        cardLabel="AT A GLANCE"
        cardTitle="VSSUT, Burla · Odisha"
        cardText="Student-run IEEE Student Branch promoting hands-on learning, technical chapters, and professional development."
      />

      <section className="section section--white">
        <div className="container">
          <div className="overview__grid">
            <div className="overview__copy">
              <span className="eyebrow">WHO WE ARE</span>
              <h2 className="section-heading overview__heading">
                Engineering beyond the classroom
              </h2>
              <p className="overview__para">
                IEEE VSSUT Student Branch brings together students across
                disciplines to learn by building, exchange technical ideas, and
                take their first steps into the global IEEE professional
                community.
              </p>
              <p className="overview__para">
                Through workshops, guest lectures, student-led projects, and
                chapter activities, members gain practical experience while
                contributing to an active campus culture of innovation.
              </p>
              <a
                href="https://www.vssut.ac.in"
                target="_blank"
                rel="noreferrer"
                className="text-link overview__link"
              >
                Visit the university
                <ArrowUpRightIcon size={14} />
              </a>
            </div>

            <figure className="overview__media">
              <div className="overview__photo-frame">
                {!imgFailed ? (
                  <img
                    src="/images/about-campus.jpg"
                    alt="Biju Patnaik E-Learning Center at VSSUT Burla"
                    className="overview__img"
                    onError={() => setImgFailed(true)}
                  />
                ) : (
                  <div className="media-placeholder">
                    <span className="media-placeholder__tag">CAMPUS PHOTO</span>
                    <p className="media-placeholder__text">
                      Biju Patnaik E-Learning Center
                    </p>
                    <span className="media-placeholder__hint">
                      Add <code>public/images/about-campus.jpg</code>
                    </span>
                  </div>
                )}
              </div>
              <figcaption className="overview__caption">
                <PinIcon size={13} />
                Veer Surendra Sai University of Technology, Burla
              </figcaption>
            </figure>
          </div>

          <div className="quick-links" role="list">
            {PILLARS.map((item) => (
              <article key={item.number} className="pillar-card" role="listitem">
                <span className="quick-links__num">{item.number}</span>
                <h3 className="pillar-card__title">{item.title}</h3>
                <p className="pillar-card__desc">{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <ActionStrip
        eyebrow="GET INVOLVED"
        title="Find practical ways to get involved"
        description="Explore branch workshops, chapter activities, and technical events open to students across VSSUT."
        ctaLabel="Explore events"
        to="/events"
      />
    </>
  );
}
