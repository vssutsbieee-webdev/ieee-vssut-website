import { useState } from "react";
import { ImageIcon } from "./Icons.jsx";
import ImageUploadDialog from "./ImageUploadDialog.jsx";

export default function ImageField({
  id,
  label = "Image",
  value = "",
  publicId = "",
  section = "general",
  onChange,
  placeholder = "Upload to Cloudinary or paste URL",
  required = false,
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="form-field image-field">
      <label htmlFor={id}>{label}</label>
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
          onClick={() => setOpen(true)}
        >
          <ImageIcon size={15} />
          Upload
        </button>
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

      {value && (
        <div className="image-field__preview-row">
          <img src={value} alt={label} className="editor-img-preview" />
          {publicId && (
            <span className="image-field__badge">Stored on Cloudinary</span>
          )}
        </div>
      )}

      <ImageUploadDialog
        open={open}
        onClose={() => setOpen(false)}
        onSelect={onChange}
        section={section}
        initialUrl={value}
        title={`Upload ${label}`}
      />
    </div>
  );
}
