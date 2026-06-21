// src/components/common/KeyValueInput.jsx
import React from "react";
import { X, Plus } from "lucide-react";

/**
 * KeyValueInput — manages an array of { key, value } pairs.
 * Used for Product.specifications.
 *
 * @param {{key:string, value:string}[]} value
 * @param {function} onChange - (rows) => void
 */
const KeyValueInput = ({ value = [], onChange, label = "Specifications" }) => {
  const updateRow = (index, field, newValue) => {
    const updated = value.map((row, i) => (i === index ? { ...row, [field]: newValue } : row));
    onChange(updated);
  };

  const addRow = () => {
    onChange([...value, { key: "", value: "" }]);
  };

  const removeRow = (index) => {
    onChange(value.filter((_, i) => i !== index));
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
      <div className="space-y-2">
        {value.map((row, index) => (
          <div key={index} className="flex gap-2">
            <input
              type="text"
              value={row.key}
              onChange={(e) => updateRow(index, "key", e.target.value)}
              placeholder="e.g. Moisture"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <input
              type="text"
              value={row.value}
              onChange={(e) => updateRow(index, "value", e.target.value)}
              placeholder="e.g. Max 8%"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <button
              type="button"
              onClick={() => removeRow(index)}
              className="px-2.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={addRow}
        className="mt-2 inline-flex items-center text-sm text-primary-600 hover:text-primary-700 font-medium"
      >
        <Plus className="w-4 h-4 mr-1" />
        Add Specification
      </button>
    </div>
  );
};

export default KeyValueInput;
