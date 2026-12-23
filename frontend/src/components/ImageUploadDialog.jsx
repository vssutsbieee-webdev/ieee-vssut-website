import { useEffect, useRef, useState } from "react";
import { uploadImageRequest } from "../services/api.js";
import { CloseIcon, ImageIcon } from "./Icons.jsx";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export default function ImageUploadDialog({
  open,
  onClose,
  onSelect,
  section = "general",
  initialUrl = "",
  title = "Upload Image",
}) {
  const [tab, setTab] = useState("upload");
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [pasteUrl, setPasteUrl] = useState(initialUrl);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setTab("upload");
      setFile(null);
      setPreviewUrl("");
      setPasteUrl(initialUrl || "");
      setError("");
      setDragOver(false);
    }
  }, [open, initialUrl]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const validateAndStageFile = (selected) => {
    setError("");
    if (!selected) return;
    if (!ALLOWED_TYPES.includes(selected.type)) {
      setError("Only JPG, PNG, WebP, or GIF images are supported.");
      return;
    }
    if (selected.size > MAX_BYTES) {
      setError("Image must be 5 MB or smaller.");
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Please select an image file first.");
      return;
    }
    setUploading(true);
    setError("");
    try {
      const result = await uploadImageRequest(file, section);
      onSelect({ url: result.url, publicId: result.publicId });
      onClose();
    } catch (err) {
      setError(
        err.message ||
          "Upload failed. Make sure Cloudinary env variables are configured on the backend."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleUseUrl = (e) => {
    e.preventDefault();
    const clean = pasteUrl.trim();
    if (!clean) {
      setError("Enter a valid image URL.");
      return;
    }
    onSelect({ url: clean, publicId: "" });
    onClose();
  };

  return (
    <div
      className="upload-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div className="upload-modal" onClick={(e) => e.stopPropagation()}>
        <div className="upload-modal__head">
          <div>
            <span className="card-kicker">MEDIA STORAGE · {section.toUpperCase()}</span>
            <h3>{title}</h3>
          </div>
          <button
            type="button"
            className="upload-modal__close"
            onClick={onClose}
            aria-label="Close upload dialog"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="upload-modal__tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "upload"}
            onClick={() => {
              setTab("upload");
              setError("");
            }}
            className={`upload-modal__tab ${
              tab === "upload" ? "upload-modal__tab--active" : ""
            }`}
          >
            Upload to Cloudinary
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "url"}
            onClick={() => {
              setTab("url");
              setError("");
            }}
            className={`upload-modal__tab ${
              tab === "url" ? "upload-modal__tab--active" : ""
            }`}
          >
            Paste Image URL
          </button>
        </div>

        {error && (
          <div className="alert alert--error" role="alert">
            {error}
          </div>
        )}

        {tab === "upload" ? (
          <div className="upload-modal__body">
            <div
              className={`upload-dropzone ${
                dragOver ? "upload-dropzone--over" : ""
              }`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                validateAndStageFile(e.dataTransfer.files?.[0]);
              }}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="sr-only"
                onChange={(e) => validateAndStageFile(e.target.files?.[0])}
              />
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Selected preview"
                  className="upload-dropzone__preview"
                />
              ) : (
                <>
                  <ImageIcon size={28} />
                  <strong>Drag &amp; drop an image, or click to browse</strong>
                  <span>JPG, PNG, WebP, or GIF · Max 5 MB</span>
                </>
              )}
            </div>

            {file && (
              <p className="upload-modal__file-meta">
                Selected: <strong>{file.name}</strong> (
                {(file.size / 1024).toFixed(0)} KB)
              </p>
            )}

            <div className="upload-modal__actions">
              <button
                type="button"
                className="btn btn--secondary"
                onClick={onClose}
                disabled={uploading}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn--primary"
                onClick={handleUpload}
                disabled={uploading || !file}
              >
                {uploading ? "Uploading…" : "Upload & Use Image"}
              </button>
            </div>
          </div>
        ) : (
          <form className="upload-modal__body" onSubmit={handleUseUrl}>
            <div className="form-field">
              <label htmlFor="upload-paste-url">Image URL</label>
              <input
                id="upload-paste-url"
                type="text"
                placeholder="https://res.cloudinary.com/... or /images/..."
                value={pasteUrl}
                onChange={(e) => setPasteUrl(e.target.value)}
                autoFocus
              />
            </div>

            {pasteUrl.trim() && (
              <img
                src={pasteUrl.trim()}
                alt="URL preview"
                className="upload-dropzone__preview"
              />
            )}

            <div className="upload-modal__actions">
              <button
                type="button"
                className="btn btn--secondary"
                onClick={onClose}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn--primary">
                Use This URL
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
