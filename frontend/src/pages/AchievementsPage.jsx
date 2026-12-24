import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { ArrowUpRightIcon, TrophyIcon } from "../components/Icons.jsx";
import PageBanner from "../components/PageBanner.jsx";
import PageTicker from "../components/PageTicker.jsx";
import { apiRequest } from "../services/api.js";

function AchievementPostCard({ item, isHighlighted }) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(item.imageUrl) && !imgFailed;

  return (
    <article
      id={`achievement-${item._id}`}
      className={`achievement-card achievement-post ${
        isHighlighted ? "achievement-post--highlighted" : ""
      }`}
    >
      {showImage && (
        <div className="achievement-card__media">
          <img
            src={item.imageUrl}
            alt={item.title}
            className="achievement-card__img"
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        </div>
      )}

      <div className="achievement-card__body">
        <div className="achievement-card__top">
          <div className="icon-badge" aria-hidden="true">
            <TrophyIcon size={20} />
          </div>
          {item.year && (
            <span className="achievement-card__year">{item.year}</span>
          )}
        </div>
        <span className="card-kicker">{item.awardType || "Recognition"}</span>
        <h2 className="achievement-card__title">{item.title}</h2>
        {item.description && (
          <p className="achievement-card__desc">{item.description}</p>
        )}
        {item.recipient && (
          <p className="achievement-card__recipient">{item.recipient}</p>
        )}
        {item.link && (
          <a
            href={item.link}
            target="_blank"
            rel="noreferrer"
            className="text-link achievement-card__link"
          >
            Learn more
            <ArrowUpRightIcon size={14} />
          </a>
        )}
      </div>
    </article>
  );
}

export default function AchievementsPage() {
  const { id } = useParams();
  const { hash } = useLocation();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const targetId =
    id || (hash.startsWith("#achievement-") ? hash.slice("#achievement-".length) : "");

  useEffect(() => {
    let active = true;
    apiRequest("/api/achievements")
      .then((data) => {
        if (active && Array.isArray(data?.items)) {
          setItems(data.items);
        }
      })
      .catch(() => {
        if (active) setItems([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (loading || !targetId) return;
    const el = document.getElementById(`achievement-${targetId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [loading, targetId, items.length]);

  return (
    <div className="events-page achievements-page">
      <PageBanner
        eyebrow="AWARDS & MILESTONES"
        title="Achievements"
        subtitle="Recognitions, competition wins, and milestones earned by IEEE VSSUT Student Branch members."
      />

      <section className="section section--transparent">
        <div className="container">
          {loading ? (
            <div className="events-empty">
              <div className="events-empty__card">
                <p className="loading-text">Loading achievements…</p>
              </div>
            </div>
          ) : items.length > 0 ? (
            <div className="achievements-grid">
              {items.map((item) => (
                <AchievementPostCard
                  key={item._id || item.title}
                  item={item}
                  isHighlighted={Boolean(targetId) && item._id === targetId}
                />
              ))}
            </div>
          ) : (
            <div className="events-empty">
              <div className="events-empty__card">
                <h3>No achievements published yet</h3>
                <p>
                  Achievements and awards will appear here once added from the
                  Editor Panel.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      <PageTicker label="Awards & Milestones" />
    </div>
  );
}
