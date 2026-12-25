import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { uploadImageRequest } from "../services/api.js";
import { ASPECT_PRESETS, IMAGE_SPECS } from "../utils/imageSpecs.js";
import { CloseIcon, ImageIcon } from "./Icons.jsx";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function getOutputDimensions(spec, aspect) {
  const safeAspect = aspect > 0 ? aspect : spec.aspect || 1;
  // Scale to fit nicely around the spec's recommended resolution without excessive file sizes
  const maxW = Math.max(spec.width || 1200, 600);
  const maxH = Math.max(spec.height || 800, 600);

  if (Math.abs(safeAspect - spec.aspect) < 0.02) {
    return { width: spec.width, height: spec.height };
  }
  if (safeAspect >= 1) {
    const width = Math.min(maxW, Math.round(maxH * safeAspect));
    return { width, height: Math.max(1, Math.round(width / safeAspect)) };
  }
  const height = Math.min(maxH, Math.round(maxW / safeAspect));
  return { width: Math.max(1, Math.round(height * safeAspect)), height };
}

function loadHtmlImage(src, { crossOrigin = true } = {}) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (crossOrigin && /^https?:/i.test(src)) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load image for editing."));
    img.src = src;
  });
}

export default function ImageUploadDialog({
  open,
  onClose,
  onSelect,
  section = "general",
  initialUrl = "",
  spec = IMAGE_SPECS.general,
  startInEdit = false,
  title = "Upload Image",
}) {
  const activeSpec = spec || IMAGE_SPECS.general;

  const [tab, setTab] = useState("upload");
  const [dragOver, setDragOver] = useState(false);
  const [rawFile, setRawFile] = useState(null);
  const [sourceUrl, setSourceUrl] = useState("");
  const [isObjectUrl, setIsObjectUrl] = useState(false);
  const [pasteUrl, setPasteUrl] = useState(initialUrl);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  // Crop / Edit state
  const [editing, setEditing] = useState(false);
  const [imgMeta, setImgMeta] = useState({ width: 0, height: 0 });
  const [aspectId, setAspectId] = useState("recommended");
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [rotation, setRotation] = useState(0);
  const [flipX, setFlipX] = useState(false);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [skipCrop, setSkipCrop] = useState(Boolean(activeSpec.defaultSkipCrop));

  const fileInputRef = useRef(null);
  const frameRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });
  const [frameSize, setFrameSize] = useState({ width: 480, height: 240 });

  const resetAdjustments = useCallback(() => {
    setAspectId("recommended");
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setRotation(0);
    setFlipX(false);
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setSkipCrop(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    setTab("upload");
    setDragOver(false);
    setRawFile(null);
    setPasteUrl(initialUrl || "");
    setError("");
    resetAdjustments();

    if (startInEdit && initialUrl) {
      setSourceUrl(initialUrl);
      setIsObjectUrl(false);
      setEditing(true);
    } else {
      setSourceUrl("");
      setIsObjectUrl(false);
      setEditing(false);
    }
  }, [open, initialUrl, startInEdit, resetAdjustments]);

  useEffect(() => {
    return () => {
      if (isObjectUrl && sourceUrl) {
        URL.revokeObjectURL(sourceUrl);
      }
    };
  }, [isObjectUrl, sourceUrl]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !editing || !sourceUrl) return undefined;
    let active = true;
    loadHtmlImage(sourceUrl, { crossOrigin: !isObjectUrl })
      .then((img) => {
        if (!active) return;
        setImgMeta({
          width: img.naturalWidth || 0,
          height: img.naturalHeight || 0,
        });
      })
      .catch(() => {
        if (!active) return;
        setImgMeta({ width: 0, height: 0 });
        setError(
          "Could not load this image for cropping (external host may block CORS). You can still upload a local file or paste the URL directly."
        );
      });
    return () => {
      active = false;
    };
  }, [open, editing, sourceUrl, isObjectUrl]);

  const currentAspect = useMemo(() => {
    if (aspectId === "original" && imgMeta.width > 0 && imgMeta.height > 0) {
      const rotated = Math.abs(rotation % 180) === 90;
      return rotated ? imgMeta.height / imgMeta.width : imgMeta.width / imgMeta.height;
    }
    const found = ASPECT_PRESETS.find((p) => p.id === aspectId);
    if (found?.aspect) return found.aspect;
    return activeSpec.aspect || 3 / 2;
  }, [aspectId, imgMeta.width, imgMeta.height, rotation, activeSpec.aspect]);

  const outputDims = useMemo(
    () => getOutputDimensions(activeSpec, currentAspect),
    [activeSpec, currentAspect]
  );

  // Measure the crop frame container
  useEffect(() => {
    if (!editing || !frameRef.current) return undefined;
    const measure = () => {
      if (!frameRef.current) return;
      const r = frameRef.current.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        setFrameSize({ width: r.width, height: r.height });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(frameRef.current);
    return () => ro.disconnect();
  }, [editing, currentAspect]);

  // Compute rendered image scale inside the crop frame so it always covers the frame cleanly
  const cropLayout = useMemo(() => {
    const fw = frameSize.width || 400;
    const fh = frameSize.height || 200;
    if (!imgMeta.width || !imgMeta.height) {
      return { drawW: fw, drawH: fh, maxPanX: 0, maxPanY: 0 };
    }
    const isRotated = Math.abs(rotation % 180) === 90;
    const effW = isRotated ? imgMeta.height : imgMeta.width;
    const effH = isRotated ? imgMeta.width : imgMeta.height;
    const coverScale = Math.max(fw / effW, fh / effH) * zoom;
    const drawW = effW * coverScale;
    const drawH = effH * coverScale;
    // Note: in DOM we draw the unrotated image centered, then rotate by `rotation`
    const unrotW = imgMeta.width * coverScale;
    const unrotH = imgMeta.height * coverScale;
    return {
      drawW,
      drawH,
      unrotW,
      unrotH,
      coverScale,
      maxPanX: Math.max(0, (drawW - fw) / 2),
      maxPanY: Math.max(0, (drawH - fh) / 2),
    };
  }, [frameSize.width, frameSize.height, imgMeta.width, imgMeta.height, rotation, zoom]);

  const clampedOffset = useMemo(
    () => ({
      x: clamp(offset.x, -cropLayout.maxPanX, cropLayout.maxPanX),
      y: clamp(offset.y, -cropLayout.maxPanY, cropLayout.maxPanY),
    }),
    [offset.x, offset.y, cropLayout.maxPanX, cropLayout.maxPanY]
  );

  // Keep offset inside bounds when zooming out or rotating
  useEffect(() => {
    if (
      Math.abs(offset.x - clampedOffset.x) > 0.5 ||
      Math.abs(offset.y - clampedOffset.y) > 0.5
    ) {
      setOffset(clampedOffset);
    }
  }, [clampedOffset, offset.x, offset.y]);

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
    if (isObjectUrl && sourceUrl) URL.revokeObjectURL(sourceUrl);
    const nextUrl = URL.createObjectURL(selected);
    setRawFile(selected);
    setSourceUrl(nextUrl);
    setIsObjectUrl(true);
    resetAdjustments();
    setSkipCrop(selected.type === "image/gif" || Boolean(activeSpec.defaultSkipCrop));
    setEditing(true);
  };

  const handlePointerDown = (e) => {
    if (skipCrop) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: clampedOffset.x,
      origY: clampedOffset.y,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setOffset({
      x: clamp(dragRef.current.origX + dx, -cropLayout.maxPanX, cropLayout.maxPanX),
      y: clamp(dragRef.current.origY + dy, -cropLayout.maxPanY, cropLayout.maxPanY),
    });
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleWheelZoom = (e) => {
    if (skipCrop) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.08 : -0.08;
    setZoom((prev) => Number(clamp(prev + delta, 1, 3).toFixed(2)));
  };

  const renderCroppedFile = async () => {
    const img = await loadHtmlImage(sourceUrl, { crossOrigin: !isObjectUrl });
    const outW = outputDims.width;
    const outH = outputDims.height;

    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas is not available in this browser.");

    const isPng =
      activeSpec.preservePng || rawFile?.type === "image/png";
    const mimeType = isPng ? "image/png" : "image/jpeg";
    const ext = isPng ? "png" : "jpg";

    if (!isPng) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, outW, outH);
    }

    const fw = frameSize.width || 400;
    const ratio = outW / fw;

    ctx.save();
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
    ctx.translate(outW / 2 + clampedOffset.x * ratio, outH / 2 + clampedOffset.y * ratio);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(flipX ? -1 : 1, 1);

    const drawW = (cropLayout.unrotW || img.naturalWidth) * ratio;
    const drawH = (cropLayout.unrotH || img.naturalHeight) * ratio;
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Failed to export edited image."))),
        mimeType,
        isPng ? undefined : 0.9
      );
    });

    const baseName = (rawFile?.name || section || "image").replace(/\.[^.]+$/, "");
    return new File([blob], `${baseName}-cropped.${ext}`, { type: mimeType });
  };

  const handleUpload = async () => {
    setUploading(true);
    setError("");
    try {
      let fileToUpload = rawFile;
      if (!skipCrop && sourceUrl) {
        fileToUpload = await renderCroppedFile();
      }
      if (!fileToUpload) {
        setError("Please select an image file first.");
        setUploading(false);
        return;
      }
      if (fileToUpload.size > MAX_BYTES) {
        setError("Cropped image exceeds 5 MB. Try lowering zoom or using JPG.");
        setUploading(false);
        return;
      }
      const result = await uploadImageRequest(fileToUpload, section);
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

  const showCropStudio = tab === "upload" && editing && sourceUrl;

  return (
    <div
      className="upload-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={`upload-modal ${showCropStudio ? "upload-modal--editor" : ""}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="upload-modal__head">
          <div>
            <span className="card-kicker">
              MEDIA STORAGE · {section.toUpperCase()}
            </span>
            <h3>{showCropStudio ? `Crop & Edit — ${activeSpec.label}` : title}</h3>
            <p className="upload-modal__spec-line">
              Recommended:{" "}
              <strong>
                {activeSpec.width} × {activeSpec.height} px
              </strong>{" "}
              ({activeSpec.ratioLabel}) · Max 5 MB
            </p>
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
            Upload &amp; Crop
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

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="sr-only"
          onChange={(e) => {
            validateAndStageFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />

        {tab === "upload" ? (
          showCropStudio ? (
            <div className="upload-modal__body">
              <div className="crop-stage">
                <div
                  ref={frameRef}
                  className={`crop-frame ${
                    activeSpec.shape === "circle" && aspectId === "recommended"
                      ? "crop-frame--circle"
                      : ""
                  } ${skipCrop ? "crop-frame--raw" : ""}`}
                  style={{
                    aspectRatio: `${currentAspect}`,
                    width: `min(100%, ${Math.round(320 * currentAspect)}px)`,
                  }}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  onWheel={handleWheelZoom}
                >
                  <img
                    src={sourceUrl}
                    alt="Crop preview"
                    draggable={false}
                    className="crop-frame__img"
                    style={
                      skipCrop
                        ? {
                            width: "100%",
                            height: "100%",
                            objectFit: "contain",
                            position: "static",
                            transform: "none",
                          }
                        : {
                            width: `${cropLayout.unrotW || frameSize.width}px`,
                            height: `${cropLayout.unrotH || frameSize.height}px`,
                            transform: `translate(-50%, -50%) translate(${clampedOffset.x}px, ${clampedOffset.y}px) rotate(${rotation}deg) scaleX(${flipX ? -1 : 1})`,
                            filter: `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`,
                          }
                    }
                  />
                  {!skipCrop && (
                    <div className="crop-frame__grid" aria-hidden="true" />
                  )}
                </div>
                <p className="crop-stage__hint">
                  {skipCrop
                    ? "Original image will be uploaded without cropping."
                    : "Drag to reposition · Scroll or use slider to zoom"}
                </p>
              </div>

              <div className="crop-controls">
                <div className="crop-controls__row">
                  <span className="crop-controls__label">Aspect Ratio</span>
                  <div className="crop-aspect-pills">
                    {ASPECT_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        disabled={skipCrop}
                        onClick={() => setAspectId(preset.id)}
                        className={`crop-pill ${
                          aspectId === preset.id ? "crop-pill--active" : ""
                        }`}
                      >
                        {preset.id === "recommended"
                          ? `Rec (${activeSpec.ratioLabel})`
                          : preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="crop-controls__grid">
                  <label className="crop-slider">
                    <span>
                      Zoom <strong>{zoom.toFixed(2)}×</strong>
                    </span>
                    <input
                      type="range"
                      min="1"
                      max="3"
                      step="0.02"
                      disabled={skipCrop}
                      value={zoom}
                      onChange={(e) => setZoom(Number(e.target.value))}
                    />
                  </label>
                  <label className="crop-slider">
                    <span>
                      Brightness <strong>{brightness}%</strong>
                    </span>
                    <input
                      type="range"
                      min="60"
                      max="150"
                      step="1"
                      disabled={skipCrop}
                      value={brightness}
                      onChange={(e) => setBrightness(Number(e.target.value))}
                    />
                  </label>
                  <label className="crop-slider">
                    <span>
                      Contrast <strong>{contrast}%</strong>
                    </span>
                    <input
                      type="range"
                      min="60"
                      max="150"
                      step="1"
                      disabled={skipCrop}
                      value={contrast}
                      onChange={(e) => setContrast(Number(e.target.value))}
                    />
                  </label>
                  <label className="crop-slider">
                    <span>
                      Saturation <strong>{saturation}%</strong>
                    </span>
                    <input
                      type="range"
                      min="0"
                      max="180"
                      step="1"
                      disabled={skipCrop}
                      value={saturation}
                      onChange={(e) => setSaturation(Number(e.target.value))}
                    />
                  </label>
                </div>

                <div className="crop-controls__toolbar">
                  <div className="crop-toolbar-btns">
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      disabled={skipCrop}
                      onClick={() => setRotation((r) => (r - 90) % 360)}
                    >
                      ↺ Rotate Left
                    </button>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      disabled={skipCrop}
                      onClick={() => setRotation((r) => (r + 90) % 360)}
                    >
                      ↻ Rotate Right
                    </button>
                    <button
                      type="button"
                      className={`btn btn--secondary btn--sm ${
                        flipX ? "crop-pill--active" : ""
                      }`}
                      disabled={skipCrop}
                      onClick={() => setFlipX((f) => !f)}
                    >
                      ⇄ Flip
                    </button>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={resetAdjustments}
                    >
                      Reset
                    </button>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      Change File
                    </button>
                  </div>

                  {rawFile && (
                    <label className="admin-perm-check crop-skip-check">
                      <input
                        type="checkbox"
                        checked={skipCrop}
                        onChange={(e) => setSkipCrop(e.target.checked)}
                      />
                      <span>Upload original (skip crop)</span>
                    </label>
                  )}
                </div>
              </div>

              <div className="upload-modal__footer">
                <p className="upload-modal__file-meta">
                  {skipCrop ? (
                    <>
                      Original:{" "}
                      <strong>
                        {rawFile?.name || "image"}{" "}
                        {rawFile ? `(${(rawFile.size / 1024).toFixed(0)} KB)` : ""}
                      </strong>
                    </>
                  ) : (
                    <>
                      Output:{" "}
                      <strong>
                        {outputDims.width} × {outputDims.height} px
                      </strong>
                      {imgMeta.width > 0 && (
                        <>
                          {" "}
                          · Source: {imgMeta.width} × {imgMeta.height} px
                        </>
                      )}
                    </>
                  )}
                </p>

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
                    disabled={uploading || (!rawFile && skipCrop)}
                  >
                    {uploading
                      ? "Uploading…"
                      : skipCrop
                      ? "Upload Original"
                      : "Apply Crop & Upload"}
                  </button>
                </div>
              </div>
            </div>
          ) : (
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
                <ImageIcon size={28} />
                <strong>Drag &amp; drop an image, or click to browse</strong>
                <span>
                  {activeSpec.label}: {activeSpec.width} × {activeSpec.height} px (
                  {activeSpec.ratioLabel})
                </span>
                <span>JPG, PNG, WebP, or GIF · Max 5 MB · Built-in Crop &amp; Edit</span>
              </div>

              <div className="upload-modal__actions">
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={onClose}
                >
                  Cancel
                </button>
              </div>
            </div>
          )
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
              {pasteUrl.trim() && (
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={() => {
                    if (isObjectUrl && sourceUrl) URL.revokeObjectURL(sourceUrl);
                    setRawFile(null);
                    setIsObjectUrl(false);
                    setSourceUrl(pasteUrl.trim());
                    setTab("upload");
                    setEditing(true);
                    setError("");
                  }}
                >
                  Crop This URL
                </button>
              )}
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
