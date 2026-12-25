import { useState } from "react";
import { apiRequest } from "../../services/api.js";

function ImportDefaultsPanel({ onImported }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const handleImport = async () => {
    setBusy(true);
    setMessage({ type: "", text: "" });
    try {
      const res = await apiRequest("/api/admin/import-defaults", {
        method: "POST",
      });
      const s = res?.summary || {};
      const ecText = s.ecMembersSkipped
        ? "EC Members skipped (already populated)"
        : `EC Members inserted: ${s.ecMembersInserted || 0}`;
      setMessage({
        type: "success",
        text: `Import complete — Home: ${s.home}, About: ${s.about}, Contact: ${s.contact}, Societies inserted: ${s.societiesInserted || 0} (${s.societiesExisting || 0} already existed), ${ecText}.`,
      });
      if (onImported) onImported();
    } catch (err) {
      setMessage({
        type: "error",
        text: err.message || "Failed to import default data.",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="panel-card">
      <div>
        <span className="eyebrow">SUPERADMIN · ONE-CLICK IMPORT</span>
        <h2 className="panel-card__title">Import Branch Data to MongoDB</h2>
        <p className="section-subtitle">
          Safely imports the real 2026–2027 EC Members, Societies &amp; AGs,
          Developers, and Home / About / Contact base content without
          overwriting existing live edits.
        </p>
      </div>

      {message.text && (
        <div
          className={`alert alert--${message.type}`}
          role={message.type === "error" ? "alert" : "status"}
        >
          {message.text}
        </div>
      )}

      <div>
        <button
          type="button"
          className="btn btn--primary"
          disabled={busy}
          onClick={handleImport}
        >
          {busy ? "Importing…" : "Import Default Data"}
        </button>
      </div>
    </div>
  );
}

function ArchiveCleanupPanel({ onDeleted }) {
  const [target, setTarget] = useState("gallery");
  const [filterValue, setFilterValue] = useState("");
  const [preview, setPreview] = useState(null);
  const [confirmPhrase, setConfirmPhrase] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const expectedPhrase = `DELETE ${target.toUpperCase()}`;

  const filterPlaceholder =
    target === "events"
      ? "e.g. past (blank = all)"
      : target === "ec_members"
      ? "e.g. 2025-2026 (session)"
      : target === "achievements"
      ? "e.g. 2025 (year)"
      : "e.g. 2025 (date text)";

  const handlePreview = async () => {
    setBusy(true);
    setMessage({ type: "", text: "" });
    try {
      const res = await apiRequest("/api/admin/cleanup", {
        method: "POST",
        body: JSON.stringify({ target, filterValue, dryRun: true }),
      });
      setPreview(res);
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage({ type: "", text: "" });
    try {
      const res = await apiRequest("/api/admin/cleanup", {
        method: "POST",
        body: JSON.stringify({
          target,
          filterValue,
          dryRun: false,
          confirmPhrase,
          confirmPassword,
        }),
      });
      setMessage({
        type: "success",
        text: `Deleted ${res.deletedRecords} MongoDB record(s) and ${res.deletedAssets} Cloudinary asset(s)${
          res.failedAssets > 0
            ? ` (${res.failedAssets} asset(s) already missing or skipped)`
            : ""
        }.`,
      });
      setPreview(null);
      setConfirmPhrase("");
      setConfirmPassword("");
      if (onDeleted) onDeleted();
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="panel-card cleanup-panel">
      <div>
        <span className="eyebrow">SUPERADMIN · DUAL CLEANUP</span>
        <h2 className="panel-card__title">
          Yearly Storage Cleanup (MongoDB + Cloudinary)
        </h2>
        <p className="section-subtitle">
          Preview how many records and Cloudinary images match an older year or
          session, then permanently delete both with password re-verification.
        </p>
      </div>

      {message.text && (
        <div
          className={`alert alert--${message.type}`}
          role={message.type === "error" ? "alert" : "status"}
        >
          {message.text}
        </div>
      )}

      <div className="editor-grid-2">
        <div className="form-field">
          <label htmlFor="cleanup-target">Target Collection</label>
          <select
            id="cleanup-target"
            value={target}
            onChange={(e) => {
              setTarget(e.target.value);
              setPreview(null);
              setConfirmPhrase("");
            }}
          >
            <option value="gallery">Gallery Items</option>
            <option value="events">Events</option>
            <option value="ec_members">EC Members</option>
            <option value="achievements">Achievements</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="cleanup-filter">Optional Filter</label>
          <input
            id="cleanup-filter"
            type="text"
            placeholder={filterPlaceholder}
            value={filterValue}
            onChange={(e) => {
              setFilterValue(e.target.value);
              setPreview(null);
            }}
          />
        </div>
      </div>

      <div>
        <button
          type="button"
          className="btn btn--secondary"
          disabled={busy}
          onClick={handlePreview}
        >
          {busy ? "Checking…" : "Preview Matching Data (Dry Run)"}
        </button>
      </div>

      {preview && (
        <form className="cleanup-confirm-box" onSubmit={handleDelete}>
          <p>
            <strong>Preview:</strong> Found{" "}
            <strong>{preview.matchingRecords}</strong> MongoDB record(s) and{" "}
            <strong>{preview.matchingCloudinaryAssets}</strong> linked
            Cloudinary image(s)
            {preview.filterValue ? ` matching "${preview.filterValue}"` : ""}.
          </p>

          {preview.matchingRecords > 0 && (
            <>
              <div className="editor-grid-2">
                <div className="form-field">
                  <label htmlFor="cleanup-phrase">
                    Type <code>{expectedPhrase}</code> to confirm
                  </label>
                  <input
                    id="cleanup-phrase"
                    type="text"
                    required
                    placeholder={expectedPhrase}
                    value={confirmPhrase}
                    onChange={(e) => setConfirmPhrase(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="cleanup-password">
                    Re-enter Superadmin Password
                  </label>
                  <input
                    id="cleanup-password"
                    type="password"
                    required
                    placeholder="Your current password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
              </div>
              <button
                type="submit"
                className="btn btn--danger"
                disabled={busy || confirmPhrase.trim() !== expectedPhrase}
              >
                {busy
                  ? "Deleting…"
                  : "Permanently Delete from MongoDB & Cloudinary"}
              </button>
            </>
          )}
        </form>
      )}
    </div>
  );
}

export default function SystemToolsPanel({ onRefresh }) {
  return (
    <div className="admin-stack">
      <ImportDefaultsPanel onImported={onRefresh} />
      <ArchiveCleanupPanel onDeleted={onRefresh} />
    </div>
  );
}
