import { useEffect, useRef, useState } from "react";
import ImageField from "../ImageField.jsx";

function uid(prefix = "el") {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createDefaultCertificateElements(eventTitle = "") {
  return [
    {
      id: "org",
      type: "text",
      x: 50,
      y: 16,
      text: "IEEE VSSUT STUDENT BRANCH",
      fontSize: 16,
      fontFamily: "helvetica",
      bold: true,
      italic: false,
      align: "center",
      color: "#00629B",
    },
    {
      id: "title",
      type: "text",
      x: 50,
      y: 25,
      text: "CERTIFICATE OF PARTICIPATION",
      fontSize: 34,
      fontFamily: "helvetica",
      bold: true,
      italic: false,
      align: "center",
      color: "#0a2540",
    },
    {
      id: "intro",
      type: "text",
      x: 50,
      y: 35,
      text: "This certificate is proudly presented to",
      fontSize: 15,
      fontFamily: "helvetica",
      bold: false,
      italic: false,
      align: "center",
      color: "#526173",
    },
    {
      id: "name",
      type: "text",
      x: 50,
      y: 45,
      text: "{name}",
      fontSize: 38,
      fontFamily: "helvetica",
      bold: true,
      italic: false,
      align: "center",
      color: "#0a2540",
    },
    {
      id: "divider",
      type: "line",
      x: 50,
      y: 50,
      width: 520,
      thickness: 1.5,
      color: "#00629B",
    },
    {
      id: "body",
      type: "text",
      x: 50,
      y: 56,
      text: "for active participation as {role} in",
      fontSize: 15,
      fontFamily: "helvetica",
      bold: false,
      italic: false,
      align: "center",
      color: "#526173",
    },
    {
      id: "event",
      type: "text",
      x: 50,
      y: 63,
      text: eventTitle || "{event}",
      fontSize: 24,
      fontFamily: "helvetica",
      bold: true,
      italic: false,
      align: "center",
      color: "#00629B",
    },
    {
      id: "date",
      type: "text",
      x: 7,
      y: 86,
      text: "Issued: {date}",
      fontSize: 12,
      fontFamily: "helvetica",
      bold: false,
      italic: false,
      align: "left",
      color: "#526173",
    },
    {
      id: "certId",
      type: "text",
      x: 7,
      y: 90,
      text: "Certificate ID: {id}",
      fontSize: 12,
      fontFamily: "helvetica",
      bold: true,
      italic: false,
      align: "left",
      color: "#0a2540",
    },
    {
      id: "qr",
      type: "qr",
      x: 88,
      y: 84,
      width: 95,
    },
  ];
}

export default function CertificateWordEditor({
  tpl,
  setTpl,
  eventTitle,
  certRole,
  backgroundUrl = "",
}) {
  const [selectedId, setSelectedId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [showMediaAdder, setShowMediaAdder] = useState(false);
  const [pendingImg, setPendingImg] = useState("");
  const canvasRef = useRef(null);
  const dragRef = useRef({
    active: false,
    id: null,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
    moved: false,
  });

  const elements =
    Array.isArray(tpl.elements) && tpl.elements.length > 0
      ? tpl.elements
      : createDefaultCertificateElements(eventTitle);

  useEffect(() => {
    if (!Array.isArray(tpl.elements) || tpl.elements.length === 0) {
      setTpl((p) => ({
        ...p,
        elements: createDefaultCertificateElements(eventTitle),
      }));
    }
  }, [tpl.elements, eventTitle, setTpl]);

  const updateElements = (updater) => {
    setTpl((p) => {
      const current =
        Array.isArray(p.elements) && p.elements.length > 0
          ? p.elements
          : createDefaultCertificateElements(eventTitle);
      return { ...p, elements: updater(current) };
    });
  };

  const updateElement = (id, patch) => {
    updateElements((list) =>
      list.map((el) => (el.id === id ? { ...el, ...patch } : el))
    );
  };

  const deleteElement = (id) => {
    updateElements((list) => list.filter((el) => el.id !== id));
    if (selectedId === id) setSelectedId(null);
    if (editingId === id) setEditingId(null);
  };

  const addTextElement = () => {
    const id = uid("txt");
    updateElements((list) => [
      ...list,
      {
        id,
        type: "text",
        x: 50,
        y: 74,
        text: "New Text Box",
        fontSize: 16,
        fontFamily: "helvetica",
        bold: false,
        italic: false,
        align: "center",
        color: "#0a2540",
      },
    ]);
    setSelectedId(id);
    setEditingId(id);
  };

  const addLineElement = () => {
    const id = uid("line");
    updateElements((list) => [
      ...list,
      {
        id,
        type: "line",
        x: 50,
        y: 78,
        width: 180,
        thickness: 1.5,
        color: "#64748b",
      },
    ]);
    setSelectedId(id);
  };

  const addImageElement = (srcUrl) => {
    if (!srcUrl) return;
    const id = uid("img");
    updateElements((list) => [
      ...list,
      {
        id,
        type: "image",
        x: 50,
        y: 72,
        src: srcUrl,
        width: 120,
      },
    ]);
    setSelectedId(id);
    setPendingImg("");
    setShowMediaAdder(false);
  };

  const handleElementPointerDown = (e, el) => {
    if (editingId === el.id) return;
    e.stopPropagation();
    setSelectedId(el.id);
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    dragRef.current = {
      active: true,
      id: el.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: el.x,
      origY: el.y,
      moved: false,
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore unsupported capture
    }
  };

  const handleCanvasPointerMove = (e) => {
    const st = dragRef.current;
    if (!st.active) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const dxPct = ((e.clientX - st.startX) / rect.width) * 100;
    const dyPct = ((e.clientY - st.startY) / rect.height) * 100;
    if (Math.abs(e.clientX - st.startX) > 3 || Math.abs(e.clientY - st.startY) > 3) {
      st.moved = true;
    }
    const nextX = Math.max(3, Math.min(97, Number((st.origX + dxPct).toFixed(1))));
    const nextY = Math.max(3, Math.min(97, Number((st.origY + dyPct).toFixed(1))));
    updateElement(st.id, { x: nextX, y: nextY });
  };

  const handleCanvasPointerUp = () => {
    dragRef.current.active = false;
  };

  const selectedEl = elements.find((e) => e.id === selectedId) || null;
  const primaryColor = tpl.color || "#0a2540";
  const accentColor = tpl.accentColor || "#00629B";
  const borderStyle = tpl.borderStyle || "double";

  const previewText = (raw = "") =>
    String(raw)
      .replace(/\{name\}/gi, "SAMPLE PARTICIPANT NAME")
      .replace(/\{role\}/gi, certRole || "Participant")
      .replace(/\{event\}/gi, eventTitle || "IEEE VSSUT Event")
      .replace(/\{id\}/gi, "IEEE-VSSUT-XXXX")
      .replace(/\{date\}/gi, "26 Dec 2026");

  return (
    <div className="cert-word-editor">
      {/* Main Insert & Page Toolbar */}
      <div className="cert-word-toolbar" role="toolbar" aria-label="Document editor tools">
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={addTextElement}
        >
          + Add Text
        </button>
        <button
          type="button"
          className={`btn btn--secondary btn--sm ${
            showMediaAdder ? "is-active-tool" : ""
          }`}
          onClick={() => setShowMediaAdder((p) => !p)}
        >
          + Add Logo / Signature
        </button>
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={addLineElement}
        >
          + Add Line
        </button>

        <label className="cert-word-tool">
          <span>Border</span>
          <select
            value={borderStyle}
            onChange={(e) => setTpl((p) => ({ ...p, borderStyle: e.target.value }))}
          >
            <option value="double">Classic Double</option>
            <option value="modern">Modern Bold</option>
            <option value="minimal">Minimal</option>
          </select>
        </label>

        <label className="cert-word-color" title="Border Primary Color">
          <span>Border</span>
          <input
            type="color"
            value={primaryColor}
            onChange={(e) => setTpl((p) => ({ ...p, color: e.target.value }))}
          />
        </label>

        <label className="cert-word-color" title="Border Accent Color">
          <span>Accent</span>
          <input
            type="color"
            value={accentColor}
            onChange={(e) =>
              setTpl((p) => ({ ...p, accentColor: e.target.value }))
            }
          />
        </label>

        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={() => {
            setTpl((p) => ({
              ...p,
              elements: createDefaultCertificateElements(eventTitle),
            }));
            setSelectedId(null);
            setEditingId(null);
          }}
        >
          Reset Layout
        </button>
      </div>

      {/* Add Logo / Signature Uploader Drawer */}
      {showMediaAdder && (
        <div className="editor-subcard" style={{ display: "grid", gap: "0.75rem" }}>
          <ImageField
            id="cert-add-media"
            label="Upload Logo or Transparent Signature PNG (or paste URL)"
            value={pendingImg}
            section="certificates"
            onChange={({ url }) => setPendingImg(url)}
          />
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              disabled={!pendingImg}
              onClick={() => addImageElement(pendingImg)}
            >
              Insert onto Certificate
            </button>
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => addImageElement("/images/ieee-vssut-logo.png")}
            >
              + IEEE VSSUT Logo
            </button>
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => addImageElement("/images/ieee-logo.png")}
            >
              + IEEE Logo
            </button>
          </div>
        </div>
      )}

      {/* Selected Element Formatting Bar */}
      {selectedEl && (
        <div className="cert-word-toolbar cert-word-toolbar--context">
          {selectedEl.type === "text" && (
            <>
              <input
                type="text"
                className="cert-word-context-input"
                aria-label="Edit selected text"
                value={selectedEl.text || ""}
                onChange={(e) =>
                  updateElement(selectedEl.id, { text: e.target.value })
                }
              />
              <select
                aria-label="Font family"
                value={selectedEl.fontFamily || "helvetica"}
                onChange={(e) =>
                  updateElement(selectedEl.id, { fontFamily: e.target.value })
                }
              >
                <option value="helvetica">Clean Sans</option>
                <option value="times">Classic Serif</option>
                <option value="courier">Monospace</option>
              </select>
              <input
                type="number"
                min="8"
                max="72"
                aria-label="Font size"
                style={{ width: "62px", padding: "4px 6px", borderRadius: "6px" }}
                value={selectedEl.fontSize || 16}
                onChange={(e) =>
                  updateElement(selectedEl.id, {
                    fontSize: Number(e.target.value) || 16,
                  })
                }
              />
              <button
                type="button"
                className={`btn btn--secondary btn--sm ${
                  selectedEl.bold ? "is-active-tool" : ""
                }`}
                onClick={() =>
                  updateElement(selectedEl.id, { bold: !selectedEl.bold })
                }
                style={{ fontWeight: 800 }}
              >
                B
              </button>
              <button
                type="button"
                className={`btn btn--secondary btn--sm ${
                  selectedEl.italic ? "is-active-tool" : ""
                }`}
                onClick={() =>
                  updateElement(selectedEl.id, { italic: !selectedEl.italic })
                }
                style={{ fontStyle: "italic" }}
              >
                I
              </button>
              <select
                aria-label="Text alignment"
                value={selectedEl.align || "center"}
                onChange={(e) =>
                  updateElement(selectedEl.id, { align: e.target.value })
                }
              >
                <option value="left">Align Left</option>
                <option value="center">Align Center</option>
                <option value="right">Align Right</option>
              </select>
              <label className="cert-word-color">
                <input
                  type="color"
                  aria-label="Text color"
                  value={selectedEl.color || "#0a2540"}
                  onChange={(e) =>
                    updateElement(selectedEl.id, { color: e.target.value })
                  }
                />
              </label>
            </>
          )}

          {(selectedEl.type === "image" ||
            selectedEl.type === "qr" ||
            selectedEl.type === "line") && (
            <>
              <label className="cert-word-tool">
                <span>Size ({selectedEl.width || 120}px)</span>
                <input
                  type="range"
                  min="40"
                  max={selectedEl.type === "line" ? "760" : "360"}
                  value={selectedEl.width || 120}
                  onChange={(e) =>
                    updateElement(selectedEl.id, {
                      width: Number(e.target.value),
                    })
                  }
                />
              </label>
              {selectedEl.type === "line" && (
                <label className="cert-word-color">
                  <span>Color</span>
                  <input
                    type="color"
                    value={selectedEl.color || "#00629B"}
                    onChange={(e) =>
                      updateElement(selectedEl.id, { color: e.target.value })
                    }
                  />
                </label>
              )}
            </>
          )}

          <button
            type="button"
            className="btn btn--danger btn--sm"
            onClick={() => deleteElement(selectedEl.id)}
          >
            Delete
          </button>
        </div>
      )}

      <p className="section-subtitle" style={{ margin: 0, fontSize: "0.8rem" }}>
        Drag any item freely anywhere on the sheet. Double-click text to edit
        inline. Placeholders: <code>{"{name}"}</code>, <code>{"{role}"}</code>,{" "}
        <code>{"{event}"}</code>, <code>{"{id}"}</code>, <code>{"{date}"}</code>
      </p>

      {/* Freeform Interactive 1000x707 Document Canvas */}
      <div
        ref={canvasRef}
        className={`cert-doc-canvas ${
          backgroundUrl ? "" : `cert-word-paper--${borderStyle}`
        }`}
        style={{
          "--cert-primary": primaryColor,
          "--cert-accent": accentColor,
        }}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={handleCanvasPointerUp}
        onPointerCancel={handleCanvasPointerUp}
        onClick={() => {
          setSelectedId(null);
          setEditingId(null);
        }}
      >
        {backgroundUrl && (
          <img
            src={backgroundUrl}
            alt="Certificate template background"
            draggable={false}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "fill",
              pointerEvents: "none",
            }}
          />
        )}
        {elements.map((el) => {
          const isSelected = selectedId === el.id;
          const isEditing = editingId === el.id;
          const alignTransform =
            el.type === "text"
              ? el.align === "left"
                ? "translate(0%, -50%)"
                : el.align === "right"
                ? "translate(-100%, -50%)"
                : "translate(-50%, -50%)"
              : "translate(-50%, -50%)";

          const fontStack =
            el.fontFamily === "times"
              ? "Georgia, 'Times New Roman', serif"
              : el.fontFamily === "courier"
              ? "'Courier New', monospace"
              : "system-ui, -apple-system, sans-serif";

          return (
            <div
              key={el.id}
              className={`cert-doc-el ${isSelected ? "is-selected" : ""}`}
              style={{
                left: `${el.x}%`,
                top: `${el.y}%`,
                transform: alignTransform,
              }}
              onPointerDown={(e) => handleElementPointerDown(e, el)}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedId(el.id);
              }}
              onDoubleClick={(e) => {
                e.stopPropagation();
                if (el.type === "text") setEditingId(el.id);
              }}
            >
              {el.type === "text" &&
                (isEditing ? (
                  <input
                    type="text"
                    autoFocus
                    className="cert-doc-inline-input"
                    value={el.text || ""}
                    style={{
                      fontFamily: fontStack,
                      fontSize: `${Math.max(9, Math.round((el.fontSize || 16) * 0.62))}px`,
                      fontWeight: el.bold ? 700 : 400,
                      fontStyle: el.italic ? "italic" : "normal",
                      color: el.color || "#0a2540",
                      textAlign: el.align || "center",
                    }}
                    onChange={(e) =>
                      updateElement(el.id, { text: e.target.value })
                    }
                    onBlur={() => setEditingId(null)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === "Escape") {
                        setEditingId(null);
                      }
                    }}
                  />
                ) : (
                  <span
                    style={{
                      fontFamily: fontStack,
                      fontSize: `${Math.max(9, Math.round((el.fontSize || 16) * 0.62))}px`,
                      fontWeight: el.bold ? 700 : 400,
                      fontStyle: el.italic ? "italic" : "normal",
                      color: el.color || "#0a2540",
                      whiteSpace: "nowrap",
                      display: "block",
                    }}
                  >
                    {previewText(el.text)}
                  </span>
                ))}

              {el.type === "line" && (
                <div
                  style={{
                    width: `${Math.round((el.width || 320) * 0.62)}px`,
                    height: `${Math.max(1.5, el.thickness || 1.5)}px`,
                    background: el.color || "#00629B",
                  }}
                />
              )}

              {el.type === "qr" && (
                <div
                  className="cert-word-paper__qr"
                  style={{
                    width: `${Math.round((el.width || 95) * 0.62)}px`,
                    height: `${Math.round((el.width || 95) * 0.62)}px`,
                  }}
                >
                  QR
                </div>
              )}

              {el.type === "image" && el.src && (
                <img
                  src={el.src}
                  alt="Certificate asset"
                  draggable={false}
                  style={{
                    width: `${Math.round((el.width || 120) * 0.62)}px`,
                    maxHeight: `${Math.round((el.width || 120) * 0.62 * 0.75)}px`,
                    objectFit: "contain",
                    display: "block",
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
