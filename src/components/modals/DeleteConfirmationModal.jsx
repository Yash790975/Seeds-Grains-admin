// src/components/modals/DeleteConfirmationModal.jsx
import React from "react";
import { AlertTriangle } from "lucide-react";

/**
 * Reusable delete-confirmation dialog.
 *
 * @param {boolean}  isOpen
 * @param {function} onClose
 * @param {function} onConfirm
 * @param {boolean}  submitting
 * @param {string}   itemName - shown inline, e.g. "Indian Spices"
 */
const DeleteConfirmationModal = ({ isOpen, onClose, onConfirm, submitting = false, itemName }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-sm shadow-2xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5 text-red-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Confirm Deletion</h3>
        </div>
        <p className="text-sm text-gray-600 mb-6">
          Are you sure you want to delete{" "}
          {itemName ? <span className="font-medium text-gray-900">"{itemName}"</span> : "this record"}? This
          action cannot be undone.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onConfirm}
            disabled={submitting}
            className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors font-medium"
          >
            {submitting ? "Deleting..." : "Delete"}
          </button>
          <button
            onClick={onClose}
            disabled={submitting}
            className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg hover:bg-gray-200 disabled:opacity-50 transition-colors font-medium"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmationModal;
