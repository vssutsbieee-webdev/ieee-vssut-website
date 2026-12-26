import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import CurvedGalleryCarousel from "../components/CurvedGalleryCarousel.jsx";
import { ArrowUpRightIcon, CloseIcon, TrophyIcon } from "../components/Icons.jsx";
import PageBanner from "../components/PageBanner.jsx";
import PageTicker from "../components/PageTicker.jsx";
import { apiRequest } from "../services/api.js";

function AchievementPostCard({ item, isHighlighted, onOpen }) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(item.imageUrl) && !imgFailed;

  return (
    <article
      id={`achievement-${item._id}`}
      className={`achievement-card achievement-post achievement-post--clickable ${
        isHighlighted ? "achievement-post--highlighted" : ""
      }`}
      onClick={() => onOpen(item)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(item);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`Open achievement: ${item.title}`}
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
        <div className="achievement-card__actions">
          <span className="text-link achievement-card__link">
            View full post
          </span>
          {item.link && (
            <a
              href={item.link}
              target="_blank"
              rel="noreferrer"
              className="text-link achievement-card__link"
              onClick={(e) => e.stopPropagation()}
            >
              Learn more
              <ArrowUpRightIcon size={14} />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export default function AchievementsPage() {
  const { id } = useParams();
  const { hash } = useLocation();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [modalImgFailed, setModalImgFailed] = useState(false);
  const [activeGalleryUrl, setActiveGalleryUrl] = useState("");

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
    if (loading || !targetId || items.length === 0) return;
    const match = items.find((item) => item._id === targetId);
    if (match) {
      setModalImgFailed(false);
      setActiveGalleryUrl("");
      setSelected(match);
    }
    const el = document.getElementById(`achievement-${targetId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [loading, targetId, items]);

  useEffect(() => {
    if (!selected) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setSelected(null);
        if (id) navigate("/achievements", { replace: true });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, id, navigate]);

  const openModal = (item) => {
    setModalImgFailed(false);
    setActiveGalleryUrl("");
    setSelected(item);
  };

  const closeModal = () => {
    setSelected(null);
    setActiveGalleryUrl("");
    if (id) navigate("/achievements", { replace: true });
  };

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
                  onOpen={openModal}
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

      {selected && (
        <div
          className="upload-modal-backdrop achievement-modal-backdrop"
          onClick={closeModal}
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
        >
          <div
            className="achievement-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="upload-modal__close achievement-modal__close"
              onClick={closeModal}
              aria-label="Close achievement details"
            >
              <CloseIcon size={18} />
            </button>

            {(activeGalleryUrl || selected.imageUrl) && !modalImgFailed && (
              <div className="achievement-modal__media">
                <img
                  src={activeGalleryUrl || selected.imageUrl}
                  alt={selected.title}
                  className="achievement-modal__img"
                  onError={() => setModalImgFailed(true)}
                />
              </div>
            )}

            <div className="achievement-modal__body">
              <div className="achievement-modal__meta">
                <span className="card-kicker">
                  {selected.awardType || "Recognition"}
                </span>
                {selected.year && (
                  <span className="achievement-card__year">{selected.year}</span>
                )}
              </div>
              <h2 className="achievement-modal__title">{selected.title}</h2>
              {selected.recipient && (
                <p className="achievement-modal__recipient">
                  <strong>Recipient:</strong> {selected.recipient}
                </p>
              )}
              {selected.description && (
                <p className="achievement-modal__desc">{selected.description}</p>
              )}
              {Array.isArray(selected.images) && selected.images.length > 0 && (
                <div className="achievement-modal__carousel-wrap">
                  <CurvedGalleryCarousel
                    items={selected.images
                      .filter((img) => img?.url)
                      .map((img, idx) => ({
                        _id: `${img.url}-${idx}`,
                        imageUrl: img.url,
                        title: img.caption || `${selected.title} · Photo ${idx + 1}`,
                        category: selected.awardType || "Achievement",
                        date: selected.year || "",
                      }))}
                    onOpenLightbox={(idx) => {
                      const chosen = selected.images.filter((i) => i?.url)[idx];
                      if (chosen?.url) {
                        setActiveGalleryUrl(chosen.url);
                        setModalImgFailed(false);
                      }
                    }}
                  />
                </div>
              )}
              {selected.link && (
                <a
                  href={selected.link}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn--primary btn--sm"
                >
                  Learn more
                  <ArrowUpRightIcon size={14} />
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      <PageTicker label="Awards & Milestones" />
    </div>
  );
}
