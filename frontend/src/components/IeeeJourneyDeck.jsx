import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRightIcon } from "./Icons.jsx";
import { getPrefersReducedMotion } from "../utils/scrollMotion.js";

const DECK_CARDS = [
  {
    num: "01",
    kicker: "HANDS-ON LEARNING",
    title: "Technical Workshops & Bootcamps",
    desc: "From embedded systems and PCB design to AI, cloud, and full-stack engineering—learn directly from senior mentors and industry practitioners.",
    ctaLabel: "Explore Events",
    ctaTo: "/events",
    tone: "ice",
  },
  {
    num: "02",
    kicker: "CHAPTER COMMUNITIES",
    title: "Build with Specialist Societies",
    desc: "Collaborate inside IEEE Computer Society, Power & Energy, Robotics & Automation, Circuits & Systems, and Women in Engineering.",
    ctaLabel: "View Societies",
    ctaTo: "/societies",
    tone: "blue",
  },
  {
    num: "03",
    kicker: "GLOBAL RECOGNITION",
    title: "Research, Hackathons & Awards",
    desc: "Represent VSSUT Burla at national and international IEEE stages—from YESIST12 to IEEE Xplore publications and technical paper contests.",
    ctaLabel: "See Achievements",
    ctaTo: "/achievements",
    tone: "slate",
  },
  {
    num: "04",
    kicker: "YOUR NEXT STEP",
    title: "Lead the Student Branch",
    desc: "Organise flagship fests, mentor juniors, earn verified IEEE certificates, and connect with Region 10 engineers worldwide.",
    ctaLabel: "Join Our Team",
    ctaTo: "/join-team",
    tone: "navy",
    watermark: ["IEEE", "VSSUT", "BURLA"],
  },
];

/**
 * Stuket-inspired Pinned Split-Screen Stacked Card Deck:
 * - Desktop (>= 1024px): pins for 280vh while scroll cycles active card 0 -> 3.
 * - Mobile (< 1024px) & reduced-motion: renders as a clean vertical card stack.
 */
export default function IeeeJourneyDeck() {
  const stageRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof window === "undefined") return undefined;
    if (getPrefersReducedMotion()) return undefined;

    let rafId = 0;
    const update = () => {
      rafId = 0;
      if (window.innerWidth < 1024) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(0.9999, -rect.top / scrollable));
      const idx = Math.min(
        DECK_CARDS.length - 1,
        Math.floor(progress * DECK_CARDS.length)
      );
      setActiveIdx(idx);
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <section
      id="journey-deck"
      ref={stageRef}
      className="ieee-deck-stage"
      aria-labelledby="journey-deck-heading"
    >
      <div className="ieee-deck-sticky">
        <div className="container ieee-deck-grid">
          <div className="ieee-deck-left">
            <span className="eyebrow eyebrow--soft">THE IEEE VSSUT JOURNEY</span>
            <h2 id="journey-deck-heading" className="ieee-deck-heading">
              Learn. Build. Publish. Lead.
            </h2>
            <p className="ieee-deck-sub">
              Scroll through how students grow inside IEEE VSSUT Student Branch.
            </p>

            <ol className="ieee-deck-index" aria-label="Journey stages">
              {DECK_CARDS.map((card, idx) => (
                <li key={card.num}>
                  <button
                    type="button"
                    className={`ieee-deck-index__btn ${
                      idx === activeIdx ? "is-active" : ""
                    }`}
                    onClick={() => setActiveIdx(idx)}
                  >
                    <span className="ieee-deck-index__num">{card.num}</span>
                    <span className="ieee-deck-index__title">{card.title}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>

          <div className="ieee-deck" data-active={activeIdx}>
            {DECK_CARDS.map((card, idx) => {
              const state =
                idx === activeIdx
                  ? "active"
                  : idx < activeIdx
                  ? "passed"
                  : "upcoming";
              return (
                <article
                  key={card.num}
                  className={`ieee-deck-card ieee-deck-card--${card.tone} is-${state}`}
                  aria-hidden={idx !== activeIdx}
                >
                  {card.watermark && (
                    <div className="watermark-frame" aria-hidden="true">
                      {card.watermark.map((word, wIdx) => (
                        <span
                          key={word}
                          className={`watermark-frame__word ${
                            wIdx % 2 === 1 ? "is-hollow" : ""
                          }`}
                        >
                          {word}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="ieee-deck-card__top">
                    <span className="ieee-deck-card__kicker">{card.kicker}</span>
                    <span className="ieee-deck-card__num">{card.num} / 04</span>
                  </div>

                  <div className="ieee-deck-card__body">
                    <h3>{card.title}</h3>
                    <p>{card.desc}</p>
                  </div>

                  <div className="ieee-deck-card__foot">
                    <Link
                      to={card.ctaTo}
                      className={`btn ${
                        card.tone === "navy" ? "btn--white" : "btn--primary"
                      }`}
                      tabIndex={idx === activeIdx ? 0 : -1}
                    >
                      {card.ctaLabel}
                      <ArrowRightIcon size={15} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
