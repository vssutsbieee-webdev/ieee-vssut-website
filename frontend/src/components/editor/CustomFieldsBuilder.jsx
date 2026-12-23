import { useState } from "react";
import { CreatableSelect } from "./CreatableField.jsx";

const COMMON_FIELD_LABELS = [
  "GitHub Profile",
  "LinkedIn Profile",
  "Team Name",
  "Team Size",
  "College / Institution",
  "Branch / Department",
  "Year of Study",
  "IEEE Member ID",
  "T-Shirt Size",
  "Food Preference",
  "Portfolio / Resume Link",
  "Additional Notes",
];

const FIELD_TYPES = [
  { value: "text", label: "Text" },
  { value: "number", label: "Number" },
  { value: "email", label: "Email" },
  { value: "select", label: "Dropdown / Select" },
  { value: "checkbox", label: "Checkbox" },
  { value: "url", label: "File / URL Link" },
];

function slugifyFieldId(label) {
  const base = String(label || "field")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "")
    .slice(0, 28);
  return `${base || "field"}_${Date.now().toString(36).slice(-4)}`;
}

const EMPTY_DRAFT = {
  label: "",
  type: "text",
  optionsText: "",
  required: false,
};

export default function CustomFieldsBuilder({ value = [], onChange }) {
  const fields = Array.isArray(value) ? value : [];
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [editingIndex, setEditingIndex] = useState(null);
  const [error, setError] = useState("");

  const handleAddOrUpdate = () => {
    const label = draft.label.trim();
    if (!label) {
      setError("Enter a field label.");
      return;
    }

    const options =
      draft.type === "select"
        ? draft.optionsText
            .split(",")
            .map((o) => o.trim())
            .filter(Boolean)
        : [];

    if (draft.type === "select" && options.length === 0) {
      setError("Add at least one comma-separated option for a Dropdown field.");
      return;
    }

    setError("");

    if (editingIndex !== null) {
      const next = fields.map((f, idx) =>
        idx === editingIndex
          ? {
              ...f,
              label,
              type: draft.type,
              options,
              required: Boolean(draft.required),
            }
          : f
      );
      onChange(next.map((f, i) => ({ ...f, order: i })));
      setEditingIndex(null);
    } else {
      const next = [
        ...fields,
        {
          id: slugifyFieldId(label),
          label,
          type: draft.type,
          options,
          required: Boolean(draft.required),
          order: fields.length,
        },
      ];
      onChange(next);
    }
    setDraft(EMPTY_DRAFT);
  };

  const handleEdit = (idx) => {
    const target = fields[idx];
    setEditingIndex(idx);
    setDraft({
      label: target.label || "",
      type: target.type || "text",
      optionsText: Array.isArray(target.options) ? target.options.join(", ") : "",
      required: Boolean(target.required),
    });
    setError("");
  };

  const handleRemove = (idx) => {
    const next = fields
      .filter((_, i) => i !== idx)
      .map((f, i) => ({ ...f, order: i }));
    onChange(next);
    if (editingIndex === idx) {
      setEditingIndex(null);
      setDraft(EMPTY_DRAFT);
    }
  };

  const handleMove = (idx, dir) => {
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= fields.length) return;
    const next = [...fields];
    const tmp = next[idx];
    next[idx] = next[swapIdx];
    next[swapIdx] = tmp;
    onChange(next.map((f, i) => ({ ...f, order: i })));
  };

  return (
    <div className="editor-subcard custom-fields-builder">
      <div className="editor-section-head">
        <div>
          <strong>Custom Registration Fields ({fields.length})</strong>
          <p className="custom-fields-hint">
            Add extra event-specific questions shown below basic details on the
            registration form.
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert--error" role="alert">
          {error}
        </div>
      )}

      <div className="editor-grid-2">
        <div className="form-field">
          <label htmlFor="cf-label">Field Label</label>
          <CreatableSelect
            id="cf-label"
            value={draft.label}
            options={COMMON_FIELD_LABELS}
            allowEmpty
            emptyLabel="Select field label…"
            placeholder="e.g. GitHub Profile / T-Shirt Size"
            addLabel="+ Add custom field label…"
            onChange={(nextLabel) => setDraft({ ...draft, label: nextLabel })}
          />
        </div>

        <div className="form-field">
          <label htmlFor="cf-type">Input Type</label>
          <select
            id="cf-type"
            value={draft.type}
            onChange={(e) => setDraft({ ...draft, type: e.target.value })}
          >
            {FIELD_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        {draft.type === "select" && (
          <div className="form-field editor-span-2">
            <label htmlFor="cf-options">Dropdown Options (comma-separated)</label>
            <input
              id="cf-options"
              type="text"
              placeholder="e.g. S, M, L, XL"
              value={draft.optionsText}
              onChange={(e) =>
                setDraft({ ...draft, optionsText: e.target.value })
              }
            />
          </div>
        )}
      </div>

      <div className="custom-fields-actions">
        <label className="admin-perm-check">
          <input
            type="checkbox"
            checked={draft.required}
            onChange={(e) => setDraft({ ...draft, required: e.target.checked })}
          />
          <span>Required field</span>
        </label>

        <div className="editor-item-row__actions">
          {editingIndex !== null && (
            <button
              type="button"
              className="btn-danger-link"
              onClick={() => {
                setEditingIndex(null);
                setDraft(EMPTY_DRAFT);
                setError("");
              }}
            >
              Cancel
            </button>
          )}
          <button
            type="button"
            className="btn btn--secondary image-field__btn"
            onClick={handleAddOrUpdate}
          >
            {editingIndex !== null ? "Update Field" : "+ Add Custom Field"}
          </button>
        </div>
      </div>

      {fields.length > 0 && (
        <div className="custom-fields-list">
          {fields.map((field, idx) => (
            <div key={field.id} className="editor-item-row">
              <div className="editor-item-row__info">
                <strong>
                  {field.label}
                  {field.required ? " *" : ""}
                </strong>
                <span>
                  {FIELD_TYPES.find((t) => t.value === field.type)?.label ||
                    field.type}
                  {field.type === "select" && field.options?.length > 0
                    ? ` · Options: ${field.options.join(", ")}`
                    : ""}
                </span>
              </div>
              <div className="editor-item-row__actions">
                <button
                  type="button"
                  className="ec-filter-tab"
                  disabled={idx === 0}
                  onClick={() => handleMove(idx, -1)}
                  title="Move up"
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="ec-filter-tab"
                  disabled={idx === fields.length - 1}
                  onClick={() => handleMove(idx, 1)}
                  title="Move down"
                >
                  ↓
                </button>
                <button
                  type="button"
                  className="ec-filter-tab"
                  onClick={() => handleEdit(idx)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn-danger-link"
                  onClick={() => handleRemove(idx)}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
