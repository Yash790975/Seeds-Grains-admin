// src/utils/constants.js
// Shared constants — kept in sync with backend src/enums/status.enum.js

export const QUOTE_STATUS = ["Pending", "Contacted", "Closed"];
export const CONTACT_STATUS = ["Pending", "Contacted", "Closed"];

export const STATUS_BADGE_COLORS = {
  Pending: "bg-amber-100 text-amber-700 border-amber-200",
  Contacted: "bg-blue-100 text-blue-700 border-blue-200",
  Closed: "bg-gray-100 text-gray-700 border-gray-200",
};

export const APP_NAME = "Seeds & Grains Export";
