import { useEffect, useState } from "react";
import { apiRequest } from "../../services/api.js";
import ImageField from "../ImageField.jsx";
import { CreatableSelect } from "./CreatableField.jsx";

const EYEBROW_PRESETS = [
  "IEEE STUDENT BRANCH / VSSUT BURLA",
  "CAMPUS SPOTLIGHT",
  "UPCOMING EVENT",
  "LIVE EVENT",
  "SOCIETY UPDATE",
  "ACHIEVEMENT HIGHLIGHT",
];

const CAPTION_PRESETS = [
  "VSSUT CAMPUS, BURLA",
  "BIJU PATNAIK E-LEARNING CENTER",
  "SAMBALPUR, ODISHA",
  "IEEE VSSUT STUDENT BRANCH",
];

const CTA_LABEL_PRESETS = [
  "Explore the branch",
  "View Events",
  "Explore Gallery",
  "Meet the Committee",
  "Explore Societies",
  "Join IEEE",
  "Contact Us",
];

const CTA_LINK_PRESETS = [
  "/about",
  "/events",
  "/events?status=live",
  "/events?status=upcoming",
  "/ec-members",
  "/societies",
  "/gallery",
  "/contact",
  "#membership",
  "https://www.ieee.org/membership/join/index.html",
];

const MESSAGE_ROLE_PRESETS = [
  "Branch Counselor",
  "Faculty Advisor",
  "Chair",
  "Vice Chair",
  "Secretary",
  "Coordinator",
  "Assistant Coordinator",
];

const MESSAGE_ORG_PRESETS = [
  "IEEE VSSUT Student Branch",
  "IEEE VSSUT WIE AG",
  "IEEE VSSUT CASS",
  "IEEE VSSUT CS",
  "IEEE VSSUT Sensors Council",
  "IEEE VSSUT ComSoc",
  "IEEE VSSUT IES",
];
import ContactInboxPanel from "./ContactInboxPanel.jsx";

function linesToArray(text) {
  return String(text || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

export default function SingletonEditor({ sectionKey }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const endpoint = `/api/${sectionKey}`;

  useEffect(() => {
    let active = true;
    setLoading(true);
    setFeedback({ type: "", message: "" });
    apiRequest(endpoint)
      .then((res) => {
        if (!active) return;
        setData(res.data || getDefaults(sectionKey));
      })
      .catch((err) => {
        if (!active) return;
        setFeedback({ type: "error", message: err.message });
        setData(getDefaults(sectionKey));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [endpoint, sectionKey]);

  const handleSave = async (payload) => {
    setSaving(true);
    setFeedback({ type: "", message: "" });
    try {
      const res = await apiRequest(endpoint, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      setData(res.data);
      setFeedback({ type: "success", message: "Saved successfully." });
    } catch (err) {
      setFeedback({ type: "error", message: err.message || "Save failed." });
    } finally {
      setSaving(false);
    }
  };

  if (loading || !data) {
    return <p className="loading-text">Loading {sectionKey} editor…</p>;
  }

  return (
    <div className="editor-stack">
      <div className="panel-card editor-card">
        {feedback.message && (
          <div
            className={`alert alert--${feedback.type}`}
            role={feedback.type === "error" ? "alert" : "status"}
          >
            {feedback.message}
          </div>
        )}

        {sectionKey === "home" && (
          <HomeForm data={data} setData={setData} onSave={handleSave} saving={saving} />
        )}
        {sectionKey === "about" && (
          <AboutForm data={data} setData={setData} onSave={handleSave} saving={saving} />
        )}
        {sectionKey === "contact" && (
          <ContactForm data={data} setData={setData} onSave={handleSave} saving={saving} />
        )}
      </div>

      {sectionKey === "contact" && <ContactInboxPanel />}
    </div>
  );
}

function getDefaults(sectionKey) {
  if (sectionKey === "home") {
    return {
      introHero: {
        enabled: true,
        pill: "IEEE STUDENT BRANCH · VSSUT BURLA",
        title: "Engineering tomorrow,",
        titleHighlight: "together",
        subtitle:
          "A student-led technical community at Veer Surendra Sai University of Technology connecting classroom theory with hands-on research, hackathons, and the global IEEE network.",
        primaryCtaLabel: "Explore Events",
        primaryCtaLink: "/events",
        secondaryCtaLabel: "Join IEEE",
        secondaryCtaLink: "https://www.ieee.org/membership/join/index.html",
        badgeCoord: "21.49°N, 83.90°E",
        badgeLabel: "VSSUT Burla · Region 10",
      },
      slides: [],
      overviewEyebrow: "ABOUT VSSUT SB",
      overviewHeading: "Welcome to IEEE VSSUT",
      overviewPara1: "",
      overviewPara2: "",
      overviewImageUrl: "/images/about-campus.jpg",
      overviewImagePublicId: "",
      overviewCaption: "",
      universityUrl: "https://www.vssut.ac.in",
    };
  }
  if (sectionKey === "about") {
    return {
      bannerEyebrow: "ABOUT VSSUT SB",
      bannerTitle: "Welcome to IEEE VSSUT",
      bannerDescription: "",
      sectionHeading: "Engineering beyond the classroom",
      paragraphs: [],
      imageUrl: "/images/about-campus.jpg",
      imagePublicId: "",
      imageCaption: "",
      universityUrl: "https://www.vssut.ac.in",
      pillars: [],
      stats: [],
      messages: [],
    };
  }
  return {
    organizationName: "IEEE VSSUT Student Branch",
    addressLines: [],
    emails: [],
    phones: [],
    universityContactUrl: "https://www.vssut.ac.in/contact-us.php",
    mapEmbedUrl: "",
    campusImageUrl: "/images/about-campus.jpg",
    campusImagePublicId: "",
    campusCaption: "",
    socialLinks: [],
  };
}

function HomeForm({ data, setData, onSave, saving }) {
  const slides = data.slides || [];
  const introHero = {
    enabled: true,
    pill: "IEEE STUDENT BRANCH · VSSUT BURLA",
    title: "Engineering tomorrow,",
    titleHighlight: "together",
    subtitle:
      "A student-led technical community at Veer Surendra Sai University of Technology connecting classroom theory with hands-on research, hackathons, and the global IEEE network.",
    primaryCtaLabel: "Explore Events",
    primaryCtaLink: "/events",
    secondaryCtaLabel: "Join IEEE",
    secondaryCtaLink: "https://www.ieee.org/membership/join/index.html",
    badgeCoord: "21.49°N, 83.90°E",
    badgeLabel: "VSSUT Burla · Region 10",
    ...(data.introHero || {}),
  };

  const updateIntroHero = (patch) => {
    setData({ ...data, introHero: { ...introHero, ...patch } });
  };

  const updateSlide = (idx, patch) => {
    const next = slides.map((s, i) => (i === idx ? { ...s, ...patch } : s));
    setData({ ...data, slides: next });
  };

  const addSlide = () => {
    setData({
      ...data,
      slides: [
        ...slides,
        {
          eyebrow: "IEEE STUDENT BRANCH / VSSUT BURLA",
          title: "New Slide Heading",
          subtitle: "",
          imageUrl: "",
          imagePublicId: "",
          caption: "VSSUT CAMPUS, BURLA",
          ctaLabel: "Explore",
          ctaLink: "/events",
          secondaryCtaLabel: "",
          secondaryCtaLink: "",
          order: slides.length + 1,
          active: true,
        },
      ],
    });
  };

  const removeSlide = (idx) => {
    setData({ ...data, slides: slides.filter((_, i) => i !== idx) });
  };

  return (
    <form
      className="auth-form"
      onSubmit={(e) => {
        e.preventDefault();
        onSave(data);
      }}
    >
      <div className="editor-subcard">
        <div className="editor-section-head">
          <div>
            <strong>Primary 3D Globe Slide (Slide 1)</strong>
            <p className="field-hint">
              Shown first in the hero slider before sliding to the banner slides below.
            </p>
          </div>
          <label className="admin-perm-check">
            <input
              type="checkbox"
              checked={introHero.enabled !== false}
              onChange={(e) => updateIntroHero({ enabled: e.target.checked })}
            />
            <span>Active</span>
          </label>
        </div>
        <div className="editor-grid-2">
          <div className="form-field editor-span-2">
            <label>Top Pill Text</label>
            <input
              value={introHero.pill || ""}
              onChange={(e) => updateIntroHero({ pill: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Headline</label>
            <input
              value={introHero.title || ""}
              onChange={(e) => updateIntroHero({ title: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Highlighted Word (blue)</label>
            <input
              value={introHero.titleHighlight || ""}
              onChange={(e) =>
                updateIntroHero({ titleHighlight: e.target.value })
              }
            />
          </div>
          <div className="form-field editor-span-2">
            <label>Subtitle</label>
            <textarea
              rows={2}
              value={introHero.subtitle || ""}
              onChange={(e) => updateIntroHero({ subtitle: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Primary Button Label</label>
            <CreatableSelect
              id="intro-primary-label"
              value={introHero.primaryCtaLabel || ""}
              options={CTA_LABEL_PRESETS}
              allowEmpty
              emptyLabel="— None —"
              placeholder="e.g. Explore Events"
              addLabel="+ Add new label…"
              onChange={(val) => updateIntroHero({ primaryCtaLabel: val })}
            />
          </div>
          <div className="form-field">
            <label>Primary Button Link</label>
            <CreatableSelect
              id="intro-primary-link"
              value={introHero.primaryCtaLink || ""}
              options={CTA_LINK_PRESETS}
              allowEmpty
              emptyLabel="— None —"
              placeholder="/events, #membership, or https://…"
              addLabel="+ Add new link…"
              onChange={(val) => updateIntroHero({ primaryCtaLink: val })}
            />
          </div>
          <div className="form-field">
            <label>Secondary Button Label</label>
            <CreatableSelect
              id="intro-secondary-label"
              value={introHero.secondaryCtaLabel || ""}
              options={CTA_LABEL_PRESETS}
              allowEmpty
              emptyLabel="— None —"
              placeholder="e.g. Join IEEE"
              addLabel="+ Add new label…"
              onChange={(val) => updateIntroHero({ secondaryCtaLabel: val })}
            />
          </div>
          <div className="form-field">
            <label>Secondary Button Link</label>
            <CreatableSelect
              id="intro-secondary-link"
              value={introHero.secondaryCtaLink || ""}
              options={CTA_LINK_PRESETS}
              allowEmpty
              emptyLabel="— None —"
              placeholder="/events, #membership, or https://…"
              addLabel="+ Add new link…"
              onChange={(val) => updateIntroHero({ secondaryCtaLink: val })}
            />
          </div>
          <div className="form-field">
            <label>Globe Badge Coordinates</label>
            <input
              value={introHero.badgeCoord || ""}
              onChange={(e) => updateIntroHero({ badgeCoord: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Globe Badge Label</label>
            <input
              value={introHero.badgeLabel || ""}
              onChange={(e) => updateIntroHero({ badgeLabel: e.target.value })}
            />
          </div>
        </div>
        <p className="field-hint">
          Link formats supported: internal routes (<code>/events</code>), page
          sections (<code>#membership</code>), or external URLs (
          <code>https://...</code>).
        </p>
      </div>

      <div className="editor-section-head">
        <h3>Additional Hero Banner Slides ({slides.length})</h3>
        <button type="button" className="btn btn--secondary" onClick={addSlide}>
          + Add Slide
        </button>
      </div>

      {slides.map((slide, idx) => (
        <div key={slide._id || idx} className="editor-subcard">
          <div className="editor-section-head">
            <strong>Slide {idx + 1}</strong>
            <div className="editor-item-row__actions">
              <label className="admin-perm-check">
                <input
                  type="checkbox"
                  checked={slide.active !== false}
                  onChange={(e) => updateSlide(idx, { active: e.target.checked })}
                />
                <span>Active</span>
              </label>
              <button
                type="button"
                className="btn-danger-link"
                onClick={() => removeSlide(idx)}
              >
                Delete
              </button>
            </div>
          </div>
          <div className="editor-grid-2">
            <div className="form-field">
              <label>Eyebrow</label>
              <CreatableSelect
                id={`slide-eyebrow-${idx}`}
                value={slide.eyebrow || ""}
                options={EYEBROW_PRESETS}
                allowEmpty
                emptyLabel="— Select eyebrow —"
                placeholder="Enter custom eyebrow…"
                addLabel="+ Add new eyebrow…"
                onChange={(val) => updateSlide(idx, { eyebrow: val })}
              />
            </div>
            <div className="form-field">
              <label>Title</label>
              <input
                required
                value={slide.title || ""}
                onChange={(e) => updateSlide(idx, { title: e.target.value })}
              />
            </div>
            <div className="form-field editor-span-2">
              <label>Subtitle</label>
              <textarea
                rows={2}
                value={slide.subtitle || ""}
                onChange={(e) => updateSlide(idx, { subtitle: e.target.value })}
              />
            </div>
            <div className="editor-span-2">
              <ImageField
                id={`slide-img-${idx}`}
                label={`Slide ${idx + 1} Banner Image`}
                value={slide.imageUrl || ""}
                publicId={slide.imagePublicId || ""}
                section="home"
                specKey="slider"
                onChange={({ url, publicId }) =>
                  updateSlide(idx, { imageUrl: url, imagePublicId: publicId })
                }
              />
            </div>
            <div className="form-field">
              <label>Caption Badge</label>
              <CreatableSelect
                id={`slide-caption-${idx}`}
                value={slide.caption || ""}
                options={CAPTION_PRESETS}
                allowEmpty
                emptyLabel="— Select caption —"
                placeholder="Enter custom caption…"
                addLabel="+ Add new caption…"
                onChange={(val) => updateSlide(idx, { caption: val })}
              />
            </div>
            <div className="form-field">
              <label>Primary CTA Label</label>
              <CreatableSelect
                id={`slide-cta-label-${idx}`}
                value={slide.ctaLabel || ""}
                options={CTA_LABEL_PRESETS}
                allowEmpty
                emptyLabel="— None —"
                placeholder="Enter button label…"
                addLabel="+ Add new label…"
                onChange={(val) => updateSlide(idx, { ctaLabel: val })}
              />
            </div>
            <div className="form-field">
              <label>Primary CTA Link</label>
              <CreatableSelect
                id={`slide-cta-link-${idx}`}
                value={slide.ctaLink || ""}
                options={CTA_LINK_PRESETS}
                allowEmpty
                emptyLabel="— None —"
                placeholder="e.g. /events or https://…"
                addLabel="+ Add new link…"
                onChange={(val) => updateSlide(idx, { ctaLink: val })}
              />
            </div>
            <div className="form-field">
              <label>Secondary CTA Label</label>
              <CreatableSelect
                id={`slide-sec-cta-label-${idx}`}
                value={slide.secondaryCtaLabel || ""}
                options={CTA_LABEL_PRESETS}
                allowEmpty
                emptyLabel="— None —"
                placeholder="Enter button label…"
                addLabel="+ Add new label…"
                onChange={(val) => updateSlide(idx, { secondaryCtaLabel: val })}
              />
            </div>
            <div className="form-field">
              <label>Secondary CTA Link</label>
              <CreatableSelect
                id={`slide-sec-cta-link-${idx}`}
                value={slide.secondaryCtaLink || ""}
                options={CTA_LINK_PRESETS}
                allowEmpty
                emptyLabel="— None —"
                placeholder="e.g. #membership or /gallery"
                addLabel="+ Add new link…"
                onChange={(val) => updateSlide(idx, { secondaryCtaLink: val })}
              />
            </div>
          </div>
        </div>
      ))}

      <h3 className="editor-subhead">Home Overview Section</h3>
      <div className="editor-grid-2">
        <div className="form-field">
          <label>Heading</label>
          <input
            value={data.overviewHeading || ""}
            onChange={(e) => setData({ ...data, overviewHeading: e.target.value })}
          />
        </div>
        <div className="editor-span-2">
          <ImageField
            id="home-overview-img"
            label="Overview Campus Image"
            value={data.overviewImageUrl || ""}
            publicId={data.overviewImagePublicId || ""}
            section="home"
            onChange={({ url, publicId }) =>
              setData({
                ...data,
                overviewImageUrl: url,
                overviewImagePublicId: publicId,
              })
            }
          />
        </div>
        <div className="form-field editor-span-2">
          <label>Paragraph 1</label>
          <textarea
            rows={2}
            value={data.overviewPara1 || ""}
            onChange={(e) => setData({ ...data, overviewPara1: e.target.value })}
          />
        </div>
        <div className="form-field editor-span-2">
          <label>Paragraph 2</label>
          <textarea
            rows={2}
            value={data.overviewPara2 || ""}
            onChange={(e) => setData({ ...data, overviewPara2: e.target.value })}
          />
        </div>
      </div>

      <button type="submit" className="btn btn--primary" disabled={saving}>
        {saving ? "Saving…" : "Save Home Content"}
      </button>
    </form>
  );
}

function AboutForm({ data, setData, onSave, saving }) {
  const [ecNames, setEcNames] = useState([]);
  const messages = data.messages || [];

  useEffect(() => {
    let active = true;
    apiRequest("/api/ec-members")
      .then((res) => {
        if (active && Array.isArray(res?.items)) {
          setEcNames(res.items.map((m) => m.name).filter(Boolean));
        }
      })
      .catch(() => {
        // Ignore if offline
      });
    return () => {
      active = false;
    };
  }, []);

  const updateMessage = (idx, patch) => {
    const next = messages.map((m, i) => (i === idx ? { ...m, ...patch } : m));
    setData({ ...data, messages: next });
  };

  const addMessage = () => {
    setData({
      ...data,
      messages: [
        ...messages,
        {
          name: "",
          role: "Branch Counselor",
          organization: "IEEE VSSUT Student Branch",
          photo: "",
          photoPublicId: "",
          message: "",
          order: messages.length + 1,
        },
      ],
    });
  };

  const removeMessage = (idx) => {
    setData({ ...data, messages: messages.filter((_, i) => i !== idx) });
  };

  return (
    <form
      className="auth-form"
      onSubmit={(e) => {
        e.preventDefault();
        onSave(data);
      }}
    >
      <h3>About Page Content</h3>
      <div className="editor-grid-2">
        <div className="form-field">
          <label>Banner Title</label>
          <input
            value={data.bannerTitle || ""}
            onChange={(e) => setData({ ...data, bannerTitle: e.target.value })}
          />
        </div>
        <div className="form-field">
          <label>Section Heading</label>
          <input
            value={data.sectionHeading || ""}
            onChange={(e) => setData({ ...data, sectionHeading: e.target.value })}
          />
        </div>
        <div className="form-field editor-span-2">
          <label>Banner Description</label>
          <textarea
            rows={2}
            value={data.bannerDescription || ""}
            onChange={(e) =>
              setData({ ...data, bannerDescription: e.target.value })
            }
          />
        </div>
        <div className="form-field editor-span-2">
          <label>Paragraphs (one per line)</label>
          <textarea
            rows={4}
            value={(data.paragraphs || []).join("\n")}
            onChange={(e) =>
              setData({ ...data, paragraphs: linesToArray(e.target.value) })
            }
          />
        </div>
        <div className="editor-span-2">
          <ImageField
            id="about-page-img"
            label="About Campus Image"
            value={data.imageUrl || ""}
            publicId={data.imagePublicId || ""}
            section="about"
            onChange={({ url, publicId }) =>
              setData({ ...data, imageUrl: url, imagePublicId: publicId })
            }
          />
        </div>
        <div className="form-field">
          <label>Image Caption</label>
          <input
            value={data.imageCaption || ""}
            onChange={(e) => setData({ ...data, imageCaption: e.target.value })}
          />
        </div>
      </div>

      <div className="editor-subhead">
        <div className="editor-section-head">
          <h3>Messages from Leadership ({messages.length})</h3>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={addMessage}
          >
            + Add Message
          </button>
        </div>
      </div>

      {messages.map((msg, idx) => (
        <div key={msg._id || idx} className="editor-subcard">
          <div className="editor-section-head">
            <strong>Message {idx + 1}</strong>
            <button
              type="button"
              className="btn-danger-link"
              onClick={() => removeMessage(idx)}
            >
              Delete
            </button>
          </div>
          <div className="editor-grid-2">
            <div className="form-field">
              <label htmlFor={`about-msg-name-${idx}`}>Name *</label>
              <CreatableSelect
                id={`about-msg-name-${idx}`}
                required
                value={msg.name || ""}
                options={ecNames}
                allowEmpty
                emptyLabel="— Select or add name —"
                placeholder="Enter name…"
                addLabel="+ Add new name…"
                onChange={(val) => updateMessage(idx, { name: val })}
              />
            </div>
            <div className="form-field">
              <label htmlFor={`about-msg-role-${idx}`}>Role / Designation</label>
              <CreatableSelect
                id={`about-msg-role-${idx}`}
                value={msg.role || ""}
                options={MESSAGE_ROLE_PRESETS}
                allowEmpty
                emptyLabel="— Select role —"
                placeholder="Enter role…"
                addLabel="+ Add new role…"
                onChange={(val) => updateMessage(idx, { role: val })}
              />
            </div>
            <div className="form-field editor-span-2">
              <label htmlFor={`about-msg-org-${idx}`}>Chapter / Unit</label>
              <CreatableSelect
                id={`about-msg-org-${idx}`}
                value={msg.organization || ""}
                options={MESSAGE_ORG_PRESETS}
                allowEmpty
                emptyLabel="— Select chapter / unit —"
                placeholder="Enter chapter or unit…"
                addLabel="+ Add new chapter / unit…"
                onChange={(val) => updateMessage(idx, { organization: val })}
              />
            </div>
            <div className="editor-span-2">
              <ImageField
                id={`about-msg-photo-${idx}`}
                label="Portrait Photo (optional)"
                value={msg.photo || ""}
                publicId={msg.photoPublicId || ""}
                section="about"
                specKey="avatar"
                onChange={({ url, publicId }) =>
                  updateMessage(idx, { photo: url, photoPublicId: publicId })
                }
              />
            </div>
            <div className="form-field editor-span-2">
              <label htmlFor={`about-msg-text-${idx}`}>Message *</label>
              <textarea
                id={`about-msg-text-${idx}`}
                rows={4}
                required
                placeholder="Write the message from the Counsellor, Advisor, or Chair…"
                value={msg.message || ""}
                onChange={(e) => updateMessage(idx, { message: e.target.value })}
              />
            </div>
          </div>
        </div>
      ))}

      <button type="submit" className="btn btn--primary" disabled={saving}>
        {saving ? "Saving…" : "Save About Content"}
      </button>
    </form>
  );
}

function ContactForm({ data, setData, onSave, saving }) {
  return (
    <form
      className="auth-form"
      onSubmit={(e) => {
        e.preventDefault();
        onSave(data);
      }}
    >
      <h3>Contact Details</h3>
      <div className="editor-grid-2">
        <div className="form-field">
          <label>Organization Name</label>
          <input
            value={data.organizationName || ""}
            onChange={(e) =>
              setData({ ...data, organizationName: e.target.value })
            }
          />
        </div>
        <div className="form-field">
          <label>University Contact URL</label>
          <input
            value={data.universityContactUrl || ""}
            onChange={(e) =>
              setData({ ...data, universityContactUrl: e.target.value })
            }
          />
        </div>
        <div className="form-field editor-span-2">
          <label>Address Lines (one per line)</label>
          <textarea
            rows={3}
            value={(data.addressLines || []).join("\n")}
            onChange={(e) =>
              setData({ ...data, addressLines: linesToArray(e.target.value) })
            }
          />
        </div>
        <div className="form-field">
          <label>Emails (one per line)</label>
          <textarea
            rows={2}
            value={(data.emails || []).join("\n")}
            onChange={(e) =>
              setData({ ...data, emails: linesToArray(e.target.value) })
            }
          />
        </div>
        <div className="form-field">
          <label>Phone Numbers (one per line)</label>
          <textarea
            rows={2}
            value={(data.phones || []).join("\n")}
            onChange={(e) =>
              setData({ ...data, phones: linesToArray(e.target.value) })
            }
          />
        </div>
        <div className="editor-span-2">
          <ImageField
            id="contact-campus-img"
            label="Campus Image"
            value={data.campusImageUrl || ""}
            publicId={data.campusImagePublicId || ""}
            section="contact"
            onChange={({ url, publicId }) =>
              setData({
                ...data,
                campusImageUrl: url,
                campusImagePublicId: publicId,
              })
            }
          />
        </div>
        <div className="form-field editor-span-2">
          <label>Google Maps Embed URL (optional iframe src)</label>
          <input
            value={data.mapEmbedUrl || ""}
            placeholder="https://www.google.com/maps/embed?..."
            onChange={(e) => setData({ ...data, mapEmbedUrl: e.target.value })}
          />
        </div>
      </div>

      <button type="submit" className="btn btn--primary" disabled={saving}>
        {saving ? "Saving…" : "Save Contact Info"}
      </button>
    </form>
  );
}
