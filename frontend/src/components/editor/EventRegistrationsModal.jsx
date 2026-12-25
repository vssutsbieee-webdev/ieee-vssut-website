import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { apiRequest, downloadCsvRequest } from "../../services/api.js";
import { CloseIcon } from "../Icons.jsx";

export default function EventRegistrationsModal({ event, onClose }) {
  const { isAdmin } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [exporting, setExporting] = useState(false);

  // Admin-only delete confirmation state
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);

  // QR Check-in, Certificates & Announcements state
  const [scanToken, setScanToken] = useState("");
  const [checkingIn, setCheckingIn] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannerNote, setScannerNote] = useState("");
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const scanTimerRef = useRef(null);
  const [issuingCerts, setIssuingCerts] = useState(false);
  const [showCertStudio, setShowCertStudio] = useState(false);
  const [savingTpl, setSavingTpl] = useState(false);
  const [certCheckedInOnly, setCertCheckedInOnly] = useState(false);
  const [certSendEmail, setCertSendEmail] = useState(false);
  const [certRole, setCertRole] = useState("Participant");
  const [certBatchLimit, setCertBatchLimit] = useState(90);
  const [tpl, setTpl] = useState({
    templateUrl: "",
    nameX: 50,
    nameY: 50,
    fontSize: 36,
    color: "#0a2540",
    showRole: false,
    roleX: 50,
    roleY: 60,
    showId: true,
    idX: 18,
    idY: 90,
    showQr: true,
    qrX: 86,
    qrY: 82,
    qrSize: 96,
    orgLabel: "IEEE VSSUT STUDENT BRANCH",
    certTitle: "CERTIFICATE OF PARTICIPATION",
    introLine: "This certificate is proudly presented to",
    bodyLine: "for active participation as {role} in",
    eventSubtitle: "",
    signatureLeft: "",
    signatureRight: "",
    accentColor: "#00629B",
    fontFamily: "helvetica",
  });
  const [showAnnouncementForm, setShowAnnouncementForm] = useState(false);
  const [announcements, setAnnouncements] = useState([]);
  const [annTitle, setAnnTitle] = useState("");
  const [annMessage, setAnnMessage] = useState("");
  const [annNotify, setAnnNotify] = useState(false);
  const [postingAnn, setPostingAnn] = useState(false);

  const eventId = event?._id || event?.slug;

  const loadRegistrations = useCallback(async () => {
    if (!eventId) return;
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest(`/api/events/${encodeURIComponent(eventId)}/registrations`);
      setData(res);
      if (res?.event?.certificateTemplate) {
        setTpl((prev) => ({ ...prev, ...res.event.certificateTemplate }));
      }
    } catch (err) {
      setError(err.message || "Failed to load registrations.");
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  const loadAnnouncements = useCallback(async () => {
    if (!eventId) return;
    try {
      const res = await apiRequest(`/api/announcements/event/${encodeURIComponent(eventId)}`);
      if (Array.isArray(res?.items)) setAnnouncements(res.items);
    } catch {
      // Ignore transient load error
    }
  }, [eventId]);

  useEffect(() => {
    loadRegistrations();
    loadAnnouncements();
  }, [loadRegistrations, loadAnnouncements]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const handleExportCsv = async () => {
    setExporting(true);
    setError("");
    setNotice("");
    try {
      const slug = (event.slug || event._id || "event").replace(/[^a-zA-Z0-9_-]/g, "_");
      const filename = await downloadCsvRequest(
        `/api/events/${encodeURIComponent(eventId)}/registrations/export`,
        `${slug}-registrations.csv`
      );
      setNotice(`Downloaded ${filename}.`);
    } catch (err) {
      setError(err.message || "CSV export failed.");
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteAll = async (e) => {
    e.preventDefault();
    setDeleting(true);
    setError("");
    setNotice("");
    try {
      const res = await apiRequest(
        `/api/events/${encodeURIComponent(eventId)}/registrations`,
        {
          method: "DELETE",
          body: JSON.stringify({ confirmText }),
        }
      );
      setNotice(
        `Deleted ${res.deletedCount} registration record(s). The event remains in your archive.`
      );
      setShowDeleteConfirm(false);
      setConfirmText("");
      await loadRegistrations();
    } catch (err) {
      setError(err.message || "Failed to delete registration data.");
    } finally {
      setDeleting(false);
    }
  };

  const stopScanner = useCallback(() => {
    if (scanTimerRef.current) {
      clearInterval(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setScannerOpen(false);
    setScannerNote("");
  }, []);

  useEffect(() => () => stopScanner(), [stopScanner]);

  const performCheckIn = useCallback(
    async (rawToken) => {
      const token = String(rawToken || "").trim();
      if (!token) return;
      setCheckingIn(true);
      setError("");
      setNotice("");
      try {
        const res = await apiRequest("/api/registrations/check-in", {
          method: "POST",
          body: { qrToken: token },
        });
        setNotice(
          res.alreadyCheckedIn
            ? `${res.registration?.fullName || "Participant"} was already checked in.`
            : `Checked in ${res.registration?.fullName || "Participant"}!`
        );
        setScanToken("");
        await loadRegistrations();
      } catch (err) {
        setError(err.message || "QR check-in failed.");
      } finally {
        setCheckingIn(false);
      }
    },
    [loadRegistrations]
  );

  const handleCheckIn = async (e) => {
    e.preventDefault();
    await performCheckIn(scanToken);
  };

  const handleToggleScanner = async () => {
    if (scannerOpen) {
      stopScanner();
      return;
    }
    setError("");
    setNotice("");
    setScannerNote("");

    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      setError(
        "Camera access requires HTTPS (or localhost). Open the site over https:// on mobile to scan QR codes."
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;
      setScannerOpen(true);

      // Attach stream after video element mounts
      requestAnimationFrame(async () => {
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        try {
          await video.play();
        } catch {
          // Some mobile browsers auto-start via autoPlay + playsInline
        }

        if ("BarcodeDetector" in window) {
          let detector;
          try {
            detector = new window.BarcodeDetector({ formats: ["qr_code"] });
          } catch {
            detector = new window.BarcodeDetector();
          }
          scanTimerRef.current = setInterval(async () => {
            if (!videoRef.current || videoRef.current.readyState < 2) return;
            try {
              const codes = await detector.detect(videoRef.current);
              const raw = codes?.[0]?.rawValue;
              if (raw) {
                stopScanner();
                setScanToken(raw);
                await performCheckIn(raw);
              }
            } catch {
              // Ignore transient frame decode errors
            }
          }, 250);
        } else {
          setScannerNote(
            "Live QR auto-detection is not supported in this browser. Use Chrome on Android or paste the token manually."
          );
        }
      });
    } catch (err) {
      stopScanner();
      if (err?.name === "NotAllowedError" || err?.name === "PermissionDeniedError") {
        setError("Camera permission was denied. Please allow camera access in your browser settings.");
      } else if (err?.name === "NotFoundError" || err?.name === "DevicesNotFoundError") {
        setError("No camera was found on this device.");
      } else {
        setError(err?.message || "Could not open camera for QR scanning.");
      }
    }
  };

  const handleSaveTemplate = async (e) => {
    e.preventDefault();
    setSavingTpl(true);
    setError("");
    setNotice("");
    try {
      await apiRequest(`/api/certificates/template/${encodeURIComponent(event._id || eventId)}`, {
        method: "PUT",
        body: tpl,
      });
      setNotice("Certificate template saved!");
      await loadRegistrations();
    } catch (err) {
      setError(err.message || "Failed to save certificate template.");
    } finally {
      setSavingTpl(false);
    }
  };

  const handleIssueCertificates = async () => {
    setIssuingCerts(true);
    setError("");
    setNotice("");
    try {
      const res = await apiRequest(
        `/api/certificates/issue/${encodeURIComponent(event._id || eventId)}`,
        {
          method: "POST",
          body: {
            checkedInOnly: certCheckedInOnly,
            role: certRole,
            sendEmailNow: certSendEmail,
            batchLimit: Number(certBatchLimit) || 90,
          },
        }
      );
      if (certSendEmail && res.emailConfigured === false) {
        setError(res.message);
      } else if (certSendEmail && res.emailError && (res.emailedCount || 0) === 0) {
        setError(`${res.message} (${res.emailError})`);
      } else {
        setNotice(res.message || "Certificates issued & unlocked in user accounts!");
      }
      await loadRegistrations();
    } catch (err) {
      setError(err.message || "Failed to issue certificates.");
    } finally {
      setIssuingCerts(false);
    }
  };

  const handlePostAnnouncement = async (e) => {
    e.preventDefault();
    setPostingAnn(true);
    setError("");
    setNotice("");
    try {
      await apiRequest(
        `/api/announcements/event/${encodeURIComponent(eventId)}`,
        {
          method: "POST",
          body: {
            title: annTitle,
            message: annMessage,
            notifyRegistered: annNotify,
          },
        }
      );
      setNotice("Announcement published!");
      setAnnTitle("");
      setAnnMessage("");
      setAnnNotify(false);
      setShowAnnouncementForm(false);
      await loadAnnouncements();
    } catch (err) {
      setError(err.message || "Failed to post announcement.");
    } finally {
      setPostingAnn(false);
    }
  };

  const handleDeleteAnnouncement = async (annId) => {
    setError("");
    setNotice("");
    try {
      await apiRequest(`/api/announcements/${encodeURIComponent(annId)}`, {
        method: "DELETE",
      });
      setNotice("Announcement deleted.");
      await loadAnnouncements();
    } catch (err) {
      setError(err.message || "Failed to delete announcement.");
    }
  };

  const customFields = data?.event?.customFields || event?.customFields || [];
  const items = data?.items || [];
  const mode = data?.event?.mode || event?.mode || "Offline";
  const confirmOk =
    confirmText.trim() === "DELETE" ||
    confirmText.trim().toLowerCase() === String(event?.title || "").trim().toLowerCase();

  return (
    <div
      className="upload-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Registrations for ${event?.title}`}
      onClick={onClose}
    >
      <div
        className="upload-modal reg-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="upload-modal__head">
          <div>
            <span className="card-kicker">
              EVENT REGISTRATIONS · {mode.toUpperCase()}
            </span>
            <h3>{event?.title}</h3>
            <p className="editor-list-count">
              Total Registrations: <strong>{data?.total ?? "…"}</strong>
            </p>
          </div>
          <button
            type="button"
            className="upload-modal__close"
            onClick={onClose}
            aria-label="Close registrations dialog"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        {error && (
          <div className="alert alert--error" role="alert">
            {error}
          </div>
        )}
        {notice && (
          <div className="alert alert--success" role="status">
            {notice}
          </div>
        )}

        <div className="reg-modal__toolbar">
          <button
            type="button"
            className="btn btn--primary"
            disabled={exporting || items.length === 0}
            onClick={handleExportCsv}
          >
            {exporting ? "Exporting…" : "Export to CSV"}
          </button>

          <button
            type="button"
            className="btn btn--secondary"
            disabled={items.length === 0}
            onClick={() => setShowCertStudio((prev) => !prev)}
          >
            {showCertStudio ? "Hide Certificate Studio" : "Certificates & Mail Merge"}
          </button>

          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => setShowAnnouncementForm((prev) => !prev)}
          >
            {showAnnouncementForm ? "Hide Announcement" : "Post Announcement"}
          </button>

          {isAdmin && (
            <button
              type="button"
              className="btn btn--danger"
              disabled={items.length === 0}
              onClick={() => setShowDeleteConfirm((prev) => !prev)}
            >
              Delete Registration Data
            </button>
          )}
        </div>

        <form onSubmit={handleCheckIn} className="event-team-form">
          <input
            type="text"
            className="event-team-form__input"
            placeholder="Scan or paste participant QR pass token…"
            value={scanToken}
            onChange={(e) => setScanToken(e.target.value)}
          />
          <button
            type="button"
            className="btn btn--primary btn--sm event-team-form__btn"
            onClick={handleToggleScanner}
          >
            {scannerOpen ? "Close Camera" : "Scan QR"}
          </button>
          <button
            type="submit"
            className="btn btn--secondary btn--sm event-team-form__btn"
            disabled={checkingIn}
          >
            {checkingIn ? "Checking in…" : "Check-In QR"}
          </button>
        </form>

        {scannerOpen && (
          <div className="qr-scanner-box">
            <video
              ref={videoRef}
              className="qr-scanner-box__video"
              playsInline
              muted
              autoPlay
            />
            <p className="qr-scanner-box__hint">
              {scannerNote || "Point your camera at the participant's QR pass…"}
            </p>
          </div>
        )}

        {showCertStudio && (
          <div className="editor-subcard" style={{ display: "grid", gap: "1rem" }}>
            <div className="editor-section-head">
              <div>
                <span className="card-kicker">INTEGRATED CERTIFICATE STUDIO</span>
                <h4 style={{ margin: "0.2rem 0 0" }}>
                  Template Design &amp; Phased Email Delivery
                </h4>
              </div>
            </div>

            <form onSubmit={handleSaveTemplate} style={{ display: "grid", gap: "0.85rem" }}>
              <div className="form-field">
                <label htmlFor="cert-tpl-url">
                  Template Image or Public Google Slides URL (leave blank for default IEEE VSSUT certificate)
                </label>
                <input
                  id="cert-tpl-url"
                  type="url"
                  placeholder="https://docs.google.com/presentation/d/... or PNG/JPG URL"
                  value={tpl.templateUrl}
                  onChange={(e) => setTpl((p) => ({ ...p, templateUrl: e.target.value }))}
                />
              </div>

              {!tpl.templateUrl && (
                <div className="editor-subcard" style={{ display: "grid", gap: "0.85rem" }}>
                  <div>
                    <span className="eyebrow">BUILT-IN CERTIFICATE WORD EDITOR</span>
                    <p className="section-subtitle" style={{ margin: 0 }}>
                      Customize every text line, font, color, and signature on the
                      built-in IEEE VSSUT certificate. Use <code>{"{role}"}</code>{" "}
                      where the participant&apos;s role should appear.
                    </p>
                  </div>

                  <div className="editor-grid-2">
                    <div className="form-field">
                      <label htmlFor="cert-org-label">Organization Header</label>
                      <input
                        id="cert-org-label"
                        type="text"
                        value={tpl.orgLabel ?? "IEEE VSSUT STUDENT BRANCH"}
                        onChange={(e) =>
                          setTpl((p) => ({ ...p, orgLabel: e.target.value }))
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="cert-title-text">Certificate Title</label>
                      <input
                        id="cert-title-text"
                        type="text"
                        value={tpl.certTitle ?? "CERTIFICATE OF PARTICIPATION"}
                        onChange={(e) =>
                          setTpl((p) => ({ ...p, certTitle: e.target.value }))
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="cert-intro-line">Presented-To Line</label>
                      <input
                        id="cert-intro-line"
                        type="text"
                        value={tpl.introLine ?? "This certificate is proudly presented to"}
                        onChange={(e) =>
                          setTpl((p) => ({ ...p, introLine: e.target.value }))
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="cert-body-line">Body Line (supports {"{role}"})</label>
                      <input
                        id="cert-body-line"
                        type="text"
                        value={tpl.bodyLine ?? "for active participation as {role} in"}
                        onChange={(e) =>
                          setTpl((p) => ({ ...p, bodyLine: e.target.value }))
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="cert-event-sub">Event Name Override (optional)</label>
                      <input
                        id="cert-event-sub"
                        type="text"
                        placeholder={event?.title || "Defaults to event title"}
                        value={tpl.eventSubtitle ?? ""}
                        onChange={(e) =>
                          setTpl((p) => ({ ...p, eventSubtitle: e.target.value }))
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="cert-font-family">Font Style</label>
                      <select
                        id="cert-font-family"
                        value={tpl.fontFamily || "helvetica"}
                        onChange={(e) =>
                          setTpl((p) => ({ ...p, fontFamily: e.target.value }))
                        }
                      >
                        <option value="helvetica">Clean Sans (Helvetica)</option>
                        <option value="times">Classic Serif (Times)</option>
                        <option value="courier">Monospace (Courier)</option>
                      </select>
                    </div>
                    <div className="form-field">
                      <label htmlFor="cert-sig-left">Signature Left (optional)</label>
                      <input
                        id="cert-sig-left"
                        type="text"
                        placeholder="e.g. Branch Counselor"
                        value={tpl.signatureLeft ?? ""}
                        onChange={(e) =>
                          setTpl((p) => ({ ...p, signatureLeft: e.target.value }))
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="cert-sig-right">Signature Right (optional)</label>
                      <input
                        id="cert-sig-right"
                        type="text"
                        placeholder="e.g. Chair, IEEE VSSUT SB"
                        value={tpl.signatureRight ?? ""}
                        onChange={(e) =>
                          setTpl((p) => ({ ...p, signatureRight: e.target.value }))
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="cert-word-color">Primary Text &amp; Border Color</label>
                      <input
                        id="cert-word-color"
                        type="color"
                        value={tpl.color || "#0a2540"}
                        onChange={(e) =>
                          setTpl((p) => ({ ...p, color: e.target.value }))
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="cert-accent-color">Accent Color</label>
                      <input
                        id="cert-accent-color"
                        type="color"
                        value={tpl.accentColor || "#00629B"}
                        onChange={(e) =>
                          setTpl((p) => ({ ...p, accentColor: e.target.value }))
                        }
                      />
                    </div>
                  </div>

                  {/* Live Word-Editor Certificate Preview */}
                  <div
                    style={{
                      background: "#fbfdff",
                      border: `3px solid ${tpl.color || "#0a2540"}`,
                      outline: `1px solid ${tpl.accentColor || "#00629B"}`,
                      outlineOffset: "-8px",
                      borderRadius: "6px",
                      padding: "24px 20px 18px",
                      textAlign: "center",
                      color: tpl.color || "#0a2540",
                      fontFamily:
                        tpl.fontFamily === "times"
                          ? "Georgia, 'Times New Roman', serif"
                          : tpl.fontFamily === "courier"
                          ? "'Courier New', monospace"
                          : "system-ui, -apple-system, sans-serif",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "11px",
                        fontWeight: 800,
                        letterSpacing: "0.08em",
                        color: tpl.accentColor || "#00629B",
                      }}
                    >
                      {tpl.orgLabel || "IEEE VSSUT STUDENT BRANCH"}
                    </div>
                    <div
                      style={{
                        fontSize: "20px",
                        fontWeight: 800,
                        marginTop: "6px",
                      }}
                    >
                      {tpl.certTitle || "CERTIFICATE OF PARTICIPATION"}
                    </div>
                    <div
                      style={{
                        fontSize: "11px",
                        color: "#526173",
                        marginTop: "10px",
                      }}
                    >
                      {tpl.introLine || "This certificate is proudly presented to"}
                    </div>
                    <div
                      style={{
                        fontSize: "22px",
                        fontWeight: 800,
                        marginTop: "8px",
                        paddingBottom: "6px",
                        borderBottom: `1.5px solid ${tpl.accentColor || "#00629B"}`,
                        display: "inline-block",
                        minWidth: "55%",
                      }}
                    >
                      SAMPLE PARTICIPANT NAME
                    </div>
                    <div
                      style={{
                        fontSize: "11px",
                        color: "#526173",
                        marginTop: "10px",
                      }}
                    >
                      {(tpl.bodyLine || "for active participation as {role} in").replace(
                        /\{role\}/gi,
                        certRole || "Participant"
                      )}
                    </div>
                    <div
                      style={{
                        fontSize: "15px",
                        fontWeight: 800,
                        color: tpl.accentColor || "#00629B",
                        marginTop: "4px",
                      }}
                    >
                      {tpl.eventSubtitle || event?.title || "IEEE VSSUT Event"}
                    </div>
                    {(tpl.signatureLeft || tpl.signatureRight) && (
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-around",
                          marginTop: "18px",
                          fontSize: "10px",
                          fontWeight: 600,
                        }}
                      >
                        {tpl.signatureLeft && (
                          <span
                            style={{
                              borderTop: "1px solid #64748b",
                              paddingTop: "4px",
                              minWidth: "110px",
                            }}
                          >
                            {tpl.signatureLeft}
                          </span>
                        )}
                        {tpl.signatureRight && (
                          <span
                            style={{
                              borderTop: "1px solid #64748b",
                              paddingTop: "4px",
                              minWidth: "110px",
                            }}
                          >
                            {tpl.signatureRight}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {tpl.templateUrl && (
                <>
                  <div className="editor-grid-2">
                    <div className="form-field">
                      <label htmlFor="cert-name-x">Name X ({tpl.nameX}%)</label>
                      <input
                        id="cert-name-x"
                        type="range"
                        min="5"
                        max="95"
                        value={tpl.nameX}
                        onChange={(e) => setTpl((p) => ({ ...p, nameX: Number(e.target.value) }))}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="cert-name-y">Name Y ({tpl.nameY}%)</label>
                      <input
                        id="cert-name-y"
                        type="range"
                        min="5"
                        max="95"
                        value={tpl.nameY}
                        onChange={(e) => setTpl((p) => ({ ...p, nameY: Number(e.target.value) }))}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="cert-font-size">Name Font Size ({tpl.fontSize}px)</label>
                      <input
                        id="cert-font-size"
                        type="range"
                        min="16"
                        max="72"
                        value={tpl.fontSize}
                        onChange={(e) => setTpl((p) => ({ ...p, fontSize: Number(e.target.value) }))}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="cert-color">Text Color</label>
                      <input
                        id="cert-color"
                        type="color"
                        value={tpl.color}
                        onChange={(e) => setTpl((p) => ({ ...p, color: e.target.value }))}
                        style={{ height: "40px", padding: "4px" }}
                      />
                    </div>
                  </div>

                  <div
                    style={{
                      position: "relative",
                      width: "100%",
                      maxWidth: "680px",
                      margin: "0 auto",
                      borderRadius: "8px",
                      overflow: "hidden",
                      border: "1px solid var(--color-border-strong)",
                    }}
                  >
                    <img
                      src={tpl.templateUrl}
                      alt="Certificate template preview"
                      style={{ width: "100%", display: "block" }}
                    />
                    <span
                      style={{
                        position: "absolute",
                        left: `${tpl.nameX}%`,
                        top: `${tpl.nameY}%`,
                        transform: "translate(-50%, -50%)",
                        color: tpl.color,
                        fontWeight: 700,
                        fontSize: "clamp(14px, 2.4vw, 26px)",
                        whiteSpace: "nowrap",
                        pointerEvents: "none",
                      }}
                    >
                      Sample Participant Name
                    </span>
                    {tpl.showId && (
                      <span
                        style={{
                          position: "absolute",
                          left: `${tpl.idX}%`,
                          top: `${tpl.idY}%`,
                          transform: "translate(-50%, -50%)",
                          color: tpl.color,
                          fontSize: "10px",
                          fontFamily: "monospace",
                          pointerEvents: "none",
                        }}
                      >
                        ID: IEEE-VSSUT-SAMPLE
                      </span>
                    )}
                    {tpl.showQr && (
                      <div
                        style={{
                          position: "absolute",
                          left: `${tpl.qrX}%`,
                          top: `${tpl.qrY}%`,
                          transform: "translate(-50%, -50%)",
                          width: "48px",
                          height: "48px",
                          background: "#fff",
                          border: "1px solid #0a2540",
                          display: "grid",
                          placeItems: "center",
                          fontSize: "10px",
                          fontWeight: 700,
                          color: "#0a2540",
                          pointerEvents: "none",
                        }}
                      >
                        QR
                      </div>
                    )}
                  </div>
                </>
              )}

              <div className="form-actions">
                <button type="submit" className="btn btn--secondary btn--sm" disabled={savingTpl}>
                  {savingTpl ? "Saving…" : "Save Template Settings"}
                </button>
              </div>
            </form>

            <div
              style={{
                borderTop: "1px solid var(--color-border)",
                paddingTop: "0.85rem",
                display: "grid",
                gap: "0.75rem",
              }}
            >
              <div className="editor-grid-2">
                <div className="form-field">
                  <label htmlFor="cert-role">Certificate Role</label>
                  <select
                    id="cert-role"
                    value={certRole}
                    onChange={(e) => setCertRole(e.target.value)}
                  >
                    <option value="Participant">Participant</option>
                    <option value="Winner">Winner</option>
                    <option value="Runner-Up">Runner-Up</option>
                    <option value="Coordinator">Coordinator</option>
                    <option value="Speaker">Speaker</option>
                  </select>
                </div>
                <div className="form-field">
                  <label htmlFor="cert-batch">Email Batch Limit (Resend free tier: ≤90/day)</label>
                  <input
                    id="cert-batch"
                    type="number"
                    min="1"
                    max="200"
                    value={certBatchLimit}
                    onChange={(e) => setCertBatchLimit(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                <label className="admin-perm-check">
                  <input
                    type="checkbox"
                    checked={certCheckedInOnly}
                    onChange={(e) => setCertCheckedInOnly(e.target.checked)}
                  />
                  <span>Checked-In Participants Only</span>
                </label>
                <label className="admin-perm-check">
                  <input
                    type="checkbox"
                    checked={certSendEmail}
                    onChange={(e) => setCertSendEmail(e.target.checked)}
                  />
                  <span>Attach PDF &amp; Email Next Batch</span>
                </label>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn--primary"
                  disabled={issuingCerts || items.length === 0}
                  onClick={handleIssueCertificates}
                >
                  {issuingCerts
                    ? "Generating & Sending…"
                    : certSendEmail
                    ? `Issue & Email Next ${certBatchLimit} Certificates`
                    : "Issue / Unlock Certificates on Website"}
                </button>
              </div>
            </div>
          </div>
        )}

        {showAnnouncementForm && (
          <div style={{ display: "grid", gap: "0.75rem" }}>
            <form
              className="editor-subcard"
              onSubmit={handlePostAnnouncement}
              style={{ display: "grid", gap: "0.75rem" }}
            >
              <div className="form-field">
                <label htmlFor="ann-title">Announcement Title</label>
                <input
                  id="ann-title"
                  type="text"
                  required
                  placeholder="Announcement title…"
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="ann-message">Message</label>
                <textarea
                  id="ann-message"
                  rows={3}
                  required
                  placeholder="Announcement message…"
                  value={annMessage}
                  onChange={(e) => setAnnMessage(e.target.value)}
                />
              </div>
              <label className="admin-perm-check">
                <input
                  type="checkbox"
                  checked={annNotify}
                  onChange={(e) => setAnnNotify(e.target.checked)}
                />
                <span>Email all registered participants (via Resend/SMTP)</span>
              </label>
              <button
                type="submit"
                className="btn btn--primary btn--sm"
                disabled={postingAnn}
              >
                {postingAnn ? "Publishing…" : "Publish Announcement"}
              </button>
            </form>

            {announcements.length > 0 && (
              <div className="editor-subcard" style={{ display: "grid", gap: "0.5rem" }}>
                <strong>Posted Announcements ({announcements.length})</strong>
                {announcements.map((a) => (
                  <div key={a._id} className="editor-item-row">
                    <div className="editor-item-row__info">
                      <strong>{a.title}</strong>
                      <span>{a.message}</span>
                    </div>
                    <div className="editor-item-row__actions">
                      <button
                        type="button"
                        className="btn-danger-link"
                        onClick={() => handleDeleteAnnouncement(a._id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {isAdmin && showDeleteConfirm && (
          <form className="cleanup-confirm-box" onSubmit={handleDeleteAll}>
            <p>
              <strong>Warning:</strong> This permanently deletes all{" "}
              <strong>{items.length}</strong> registration responses for{" "}
              <strong>{event?.title}</strong>. The event itself will stay in
              your archive.{" "}
              <em>We recommend exporting the CSV first.</em>
            </p>
            <div className="form-field">
              <label htmlFor="del-reg-confirm">
                Type <code>DELETE</code> or the exact event name (
                <code>{event?.title}</code>) to confirm:
              </label>
              <input
                id="del-reg-confirm"
                type="text"
                required
                placeholder="DELETE"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
              />
            </div>
            <div className="upload-modal__actions">
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setConfirmText("");
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn--danger"
                disabled={deleting || !confirmOk}
              >
                {deleting ? "Deleting…" : "Confirm Wipe Registrations"}
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <p className="loading-text">Loading registrations…</p>
        ) : items.length === 0 ? (
          <div className="panel-card">
            <p className="section-subtitle">
              No registrations submitted for this event yet.
            </p>
          </div>
        ) : (
          <div className="reg-table-wrap">
            <table className="reg-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Submitted</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>College / Org</th>
                  <th>Branch / Dept</th>
                  <th>Year / Desig.</th>
                  <th>Roll No.</th>
                  <th>Check-In</th>
                  <th>Certificate</th>
                  {mode === "Online" ? (
                    <>
                      <th>Handle</th>
                      <th>Session</th>
                    </>
                  ) : (
                    <>
                      <th>Attending</th>
                      <th>ID Card</th>
                      <th>Notes</th>
                    </>
                  )}
                  {customFields.map((cf) => (
                    <th key={cf.id}>{cf.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.map((reg, idx) => (
                  <tr key={reg._id}>
                    <td>{idx + 1}</td>
                    <td>
                      {reg.createdAt
                        ? new Date(reg.createdAt).toLocaleString()
                        : ""}
                    </td>
                    <td>{reg.fullName}</td>
                    <td>{reg.email}</td>
                    <td>{reg.phone}</td>
                    <td>{reg.organization}</td>
                    <td>{reg.branchDept || "—"}</td>
                    <td>{reg.yearOrDesignation || "—"}</td>
                    <td>{reg.rollNumber || "—"}</td>
                    <td>
                      <span
                        className={`inbox-status-pill ${
                          reg.checkedIn ? "inbox-status-pill--resolved" : ""
                        }`}
                      >
                        {reg.checkedIn ? "Checked In" : "Pending"}
                      </span>
                      {reg.checkedIn && reg.checkedInAt && (
                        <div style={{ fontSize: "11px", marginTop: "4px", opacity: 0.8 }}>
                          {new Date(reg.checkedInAt).toLocaleString()}
                        </div>
                      )}
                    </td>
                    <td>
                      <span
                        className={`inbox-status-pill ${
                          reg.certificateIssued ? "inbox-status-pill--resolved" : ""
                        }`}
                      >
                        {reg.certificateIssued ? "Issued" : "Not Issued"}
                      </span>
                      {reg.certificateIssued && reg.certificateId && (
                        <div style={{ fontSize: "11px", marginTop: "4px" }}>
                          <code>{reg.certificateId}</code>
                          {reg.certificateEmailedAt && (
                            <div style={{ color: "#059669", fontWeight: 600 }}>
                              Emailed {new Date(reg.certificateEmailedAt).toLocaleDateString()}
                            </div>
                          )}
                        </div>
                      )}
                    </td>
                    {mode === "Online" ? (
                      <>
                        <td>{reg.platformHandle || "—"}</td>
                        <td>{reg.sessionPreference || "—"}</td>
                      </>
                    ) : (
                      <>
                        <td>{reg.attendanceConfirmed ? "Yes" : "No"}</td>
                        <td>{reg.idCardAcknowledged ? "Yes" : "No"}</td>
                        <td>{reg.logisticsNotes || "—"}</td>
                      </>
                    )}
                    {customFields.map((cf) => {
                      const val = reg.customResponses?.[cf.id];
                      const display =
                        typeof val === "boolean"
                          ? val
                            ? "Yes"
                            : "No"
                          : val || "—";
                      return <td key={cf.id}>{display}</td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
