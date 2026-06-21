// src/components/common/StatusBadge.jsx
import React from "react";
import { STATUS_BADGE_COLORS } from "../../utils/constants";

/**
 * StatusBadge handles two flavors:
 *  - boolean is_active toggles  → "Active" / "Inactive"
 *  - workflow status strings    → "Pending" / "Contacted" / "Closed"
 */
const StatusBadge = ({ isActive, status }) => {
  if (status !== undefined) {
    const colorClass = STATUS_BADGE_COLORS[status] || "bg-gray-100 text-gray-700 border-gray-200";
    return (
      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${colorClass}`}>
        {status}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${
        isActive
          ? "bg-primary-100 text-primary-700 border-primary-200"
          : "bg-red-100 text-red-700 border-red-200"
      }`}
    >
      {isActive ? "Active" : "Inactive"}
    </span>
  );
};

export default StatusBadge;
