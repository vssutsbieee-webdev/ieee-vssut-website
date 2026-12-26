import { useState } from "react";
import { resolveImageSpec } from "../utils/imageSpecs.js";
import { ImageIcon } from "./Icons.jsx";
import ImageUploadDialog from "./ImageUploadDialog.jsx";

export default function ImageField({
  id,
  label = "Image",
  value = "",
  publicId = "",
  section = "general",
  specKey,
  fieldKey = "",
  onChange,
  onBulkSelect = null,
  placeholder = "Upload to storage or paste URL",
  required = false,
}) {
  const [open, setOpen] = useState(false);
  const [startInEdit, setStartInEdit] = useState(false);
  const spec = resolveImageSpec(specKey, section, fieldKey || id);

  const openUpload = () => {
    setStartInEdit(false);
    setOpen(true);
  };

  const openCrop = () => {
    setStartInEdit(true);
    setOpen(true);
  };

  return (
    <div className="form-field image-field">
      <div className="image-field__label-row">
        <label htmlFor={id}>{label}</label>
        <span className="image-spec-pill" title={spec.note}>
          {spec.width} × {spec.height} px · {spec.ratioLabel}
        </span>
      </div>

      <div className="image-field__row">
        <input
          id={id}
          type="text"
          required={required}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange({ url: e.target.value, publicId: "" })}
        />
        <button
          type="button"
          className="btn btn--secondary image-field__btn"
          onClick={openUpload}
        >
          <ImageIcon size={15} />
          Upload
        </button>
        {value && (
          <button
            type="button"
            className="btn btn--secondary image-field__btn"
            onClick={openCrop}
          >
            Crop / Edit
          </button>
        )}
        {value && (
          <button
            type="button"
            className="btn-danger-link"
            onClick={() => onChange({ url: "", publicId: "" })}
          >
            Clear
          </button>
        )}
      </div>

      <p className="field-hint image-field__spec-note">
        Recommended: <strong>{spec.width} × {spec.height} px</strong> ({spec.ratioLabel}).{" "}
        {spec.note}
      </p>

      {value && (
        <div className="image-field__preview-row">
          <div className="image-field__preview-card">
            <span className="image-field__preview-label">Website Card Preview (Full Image)</span>
            <div className="image-field__preview-frame">
              <img src={value} alt={label} className="editor-img-preview" />
            </div>
          </div>
          {publicId && (
            <span className="image-field__badge">Stored in Media Storage</span>
          )}
        </div>
      )}

      <ImageUploadDialog
        open={open}
        onClose={() => setOpen(false)}
        onSelect={onChange}
        onBulkSelect={onBulkSelect}
        section={section}
        initialUrl={value}
        spec={spec}
        startInEdit={startInEdit}
        title={`Upload ${label}`}
      />
    </div>
  );
}
