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
  const [showAnnouncementForm, setShowAnnouncementForm] = useState(false);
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
    } catch (err) {
      setError(err.message || "Failed to load registrations.");
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    loadRegistrations();
  }, [loadRegistrations]);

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

  const handleIssueCertificates = async () => {
    setIssuingCerts(true);
    setError("");
    setNotice("");
    try {
      const res = await apiRequest(
        `/api/certificates/issue/${encodeURIComponent(eventId)}`,
        {
          method: "POST",
          body: { checkedInOnly: false },
        }
      );
      setNotice(res.message || "Certificates issued!");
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
    } catch (err) {
      setError(err.message || "Failed to post announcement.");
    } finally {
      setPostingAnn(false);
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
            disabled={issuingCerts || items.length === 0}
            onClick={handleIssueCertificates}
          >
            {issuingCerts ? "Issuing…" : "Issue Certificates"}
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

        {showAnnouncementForm && (
          <form
            className="editor-subcard"
            onSubmit={handlePostAnnouncement}
            style={{ display: "grid", gap: "0.65rem" }}
          >
            <input
              type="text"
              required
              placeholder="Announcement title…"
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
            />
            <textarea
              rows={3}
              required
              placeholder="Announcement message…"
              value={annMessage}
              onChange={(e) => setAnnMessage(e.target.value)}
            />
            <label className="admin-perm-check">
              <input
                type="checkbox"
                checked={annNotify}
                onChange={(e) => setAnnNotify(e.target.checked)}
              />
              <span>Email all registered participants</span>
            </label>
            <button
              type="submit"
              className="btn btn--primary btn--sm"
              disabled={postingAnn}
            >
              {postingAnn ? "Publishing…" : "Publish Announcement"}
            </button>
          </form>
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
