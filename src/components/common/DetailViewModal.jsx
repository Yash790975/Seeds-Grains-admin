// src/components/common/DetailViewModal.jsx
import React from "react";
import Modal from "./Modal";
import StatusBadge from "./StatusBadge";

/**
 * DetailRow — labeled value row used inside DetailViewModal.
 * Exported separately so module-specific custom view modals (e.g. Products)
 * can reuse the same visual style.
 */
export const DetailRow = ({ label, children }) => (
  <div>
    <p className="text-gray-400 text-xs uppercase mb-0.5">{label}</p>
    <div className="text-gray-700 text-sm">{children ?? "—"}</div>
  </div>
);

/**
 * DetailViewModal — generic read-only "View" modal driven by a `fields` config.
 *
 * @param {boolean}  isOpen
 * @param {function} onClose
 * @param {string}   title
 * @param {object}   data         - the record being viewed
 * @param {array}    fields       - [{ label, key, render?(data) }]
 * @param {node}     image        - optional image/avatar element shown at the top
 * @param {boolean}  showStatus   - shows an Active/Inactive StatusBadge using data.is_active / data.isActive
 */
const DetailViewModal = ({ isOpen, onClose, title, data, fields = [], image, showStatus = false, maxWidth = "max-w-lg" }) => {
  if (!data) return null;

  const isActive = data.is_active !== undefined ? data.is_active : data.isActive;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth={maxWidth}>
      <div className="space-y-5">
        {(image || showStatus) && (
          <div className="flex items-center gap-4">
            {image}
            {showStatus && <StatusBadge isActive={isActive} />}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {fields.map((field) => (
            <div key={field.key} className={field.fullWidth ? "sm:col-span-2" : ""}>
              <DetailRow label={field.label}>{field.render ? field.render(data) : data[field.key] ?? "—"}</DetailRow>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
};

export default DetailViewModal;
