import { useMemo, useState } from "react";

const ADD_NEW_VALUE = "__ADD_NEW__";

function dedupeOptions(options = [], extraValues = []) {
  const seen = new Set();
  const result = [];
  for (const raw of [...options, ...extraValues]) {
    const val = String(raw ?? "").trim();
    if (!val) continue;
    const key = val.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(val);
  }
  return result;
}

/**
 * Dropdown with built-in "+ Add new option…" flow.
 * Any value not yet in `options` is automatically included so edits persist cleanly.
 */
export function CreatableSelect({
  id,
  value = "",
  onChange,
  options = [],
  required = false,
  allowEmpty = false,
  emptyLabel = "— Select —",
  placeholder = "Type new option…",
  addLabel = "+ Add new option…",
}) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");
  const [customOptions, setCustomOptions] = useState([]);

  const mergedOptions = useMemo(
    () => dedupeOptions(options, [...customOptions, value]),
    [options, customOptions, value]
  );

  const handleSelectChange = (e) => {
    const next = e.target.value;
    if (next === ADD_NEW_VALUE) {
      setDraft("");
      setAdding(true);
      return;
    }
    onChange(next);
  };

  const handleCommit = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    setCustomOptions((prev) =>
      prev.some((o) => o.toLowerCase() === trimmed.toLowerCase())
        ? prev
        : [...prev, trimmed]
    );
    onChange(trimmed);
    setDraft("");
    setAdding(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleCommit();
    } else if (e.key === "Escape") {
      setAdding(false);
      setDraft("");
    }
  };

  return (
    <div className="creatable-field">
      <select
        id={id}
        required={required && !adding}
        value={adding ? ADD_NEW_VALUE : value || ""}
        onChange={handleSelectChange}
      >
        {(allowEmpty || !value) && <option value="">{emptyLabel}</option>}
        {mergedOptions.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
        <option value={ADD_NEW_VALUE}>{addLabel}</option>
      </select>

      {adding && (
        <div className="creatable-field__new-row">
          <input
            type="text"
            value={draft}
            placeholder={placeholder}
            autoFocus
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button
            type="button"
            className="ec-filter-tab ec-filter-tab--active creatable-field__btn"
            onClick={handleCommit}
          >
            Add
          </button>
          <button
            type="button"
            className="ec-filter-tab creatable-field__btn"
            onClick={() => {
              setAdding(false);
              setDraft("");
            }}
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * Multi-value dropdown with removable chips and inline "+ Add new" input.
 * Stores value as an array of strings (or accepts comma-separated string).
 */
export function CreatableMultiSelect({
  id,
  value = [],
  onChange,
  options = [],
  placeholder = "Type new item…",
  selectPrompt = "Select to add…",
  addLabel = "+ Add new option…",
}) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");
  const [customOptions, setCustomOptions] = useState([]);

  const selected = useMemo(() => {
    if (Array.isArray(value)) {
      return value.map((v) => String(v || "").trim()).filter(Boolean);
    }
    return String(value || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }, [value]);

  const availableOptions = useMemo(() => {
    const selectedSet = new Set(selected.map((s) => s.toLowerCase()));
    return dedupeOptions(options, customOptions).filter(
      (opt) => !selectedSet.has(opt.toLowerCase())
    );
  }, [options, customOptions, selected]);

  const addValue = (raw) => {
    const trimmed = String(raw || "").trim();
    if (!trimmed) return;
    if (selected.some((s) => s.toLowerCase() === trimmed.toLowerCase())) return;
    onChange([...selected, trimmed]);
  };

  const removeValue = (target) => {
    onChange(selected.filter((item) => item !== target));
  };

  const handleSelectChange = (e) => {
    const next = e.target.value;
    if (!next) return;
    if (next === ADD_NEW_VALUE) {
      setDraft("");
      setAdding(true);
      return;
    }
    addValue(next);
  };

  const handleCommit = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    setCustomOptions((prev) =>
      prev.some((o) => o.toLowerCase() === trimmed.toLowerCase())
        ? prev
        : [...prev, trimmed]
    );
    addValue(trimmed);
    setDraft("");
    setAdding(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleCommit();
    } else if (e.key === "Escape") {
      setAdding(false);
      setDraft("");
    }
  };

  return (
    <div className="creatable-field">
      {selected.length > 0 && (
        <div className="creatable-chips">
          {selected.map((item) => (
            <span key={item} className="creatable-chip">
              <span>{item}</span>
              <button
                type="button"
                className="creatable-chip__remove"
                aria-label={`Remove ${item}`}
                onClick={() => removeValue(item)}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}

      <select
        id={id}
        value={adding ? ADD_NEW_VALUE : ""}
        onChange={handleSelectChange}
      >
        <option value="">{selectPrompt}</option>
        {availableOptions.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
        <option value={ADD_NEW_VALUE}>{addLabel}</option>
      </select>

      {adding && (
        <div className="creatable-field__new-row">
          <input
            type="text"
            value={draft}
            placeholder={placeholder}
            autoFocus
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button
            type="button"
            className="ec-filter-tab ec-filter-tab--active creatable-field__btn"
            onClick={handleCommit}
          >
            Add
          </button>
          <button
            type="button"
            className="ec-filter-tab creatable-field__btn"
            onClick={() => {
              setAdding(false);
              setDraft("");
            }}
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
