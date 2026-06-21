// src/components/common/FormField.jsx
import React from "react";

/**
 * FormField — a single labeled control. `type` determines the rendered element:
 *   text | email | number | tel | url   → <input>
 *   textarea                            → <textarea>
 *   select                              → <select> (pass `options`)
 *   checkbox                            → toggle switch styled checkbox
 */
const FormField = ({
  label,
  name,
  type = "text",
  value,
  onChange,
  options = [],
  placeholder,
  required = false,
  disabled = false,
  rows = 3,
  error,
}) => {
  const baseInputClass =
    "w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all disabled:bg-gray-50 disabled:text-gray-400";
  const borderClass = error ? "border-red-400" : "border-gray-300";

  if (type === "checkbox") {
    return (
      <label className="flex items-center gap-2 cursor-pointer select-none">
        <input
          type="checkbox"
          name={name}
          checked={!!value}
          onChange={(e) => onChange(e.target.checked)}
          disabled={disabled}
          className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
        />
        <span className="text-sm font-medium text-gray-700">{label}</span>
      </label>
    );
  }

  return (
    <div>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}

      {type === "textarea" ? (
        <textarea
          name={name}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          rows={rows}
          className={`${baseInputClass} ${borderClass}`}
        />
      ) : type === "select" ? (
        <select
          name={name}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className={`${baseInputClass} ${borderClass}`}
        >
          <option value="" disabled>
            {placeholder || "Select an option"}
          </option>
          {options.map((opt) => (
            <option key={opt.value ?? opt} value={opt.value ?? opt}>
              {opt.label ?? opt}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          name={name}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className={`${baseInputClass} ${borderClass}`}
        />
      )}

      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
};

export default FormField;
