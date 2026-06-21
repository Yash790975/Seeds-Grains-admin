// src/utils/imageUrl.js
// Resolves a relative image path stored in the DB (e.g. "uploads/products/...")
// into a fully-qualified URL the <img> tag can load.

import { IMAGE_BASE_URL } from "../api/config";

/**
 * getImageUrl("uploads/products/categories/category_123.jpg")
 *   → "http://localhost:5000/uploads/products/categories/category_123.jpg"
 */
export const getImageUrl = (path) => {
  if (!path) return null;
  // Already a full URL (e.g. external link) — return as-is
  if (/^https?:\/\//i.test(path)) return path;
  const cleanPath = path.startsWith("/") ? path.slice(1) : path;
  return `${IMAGE_BASE_URL}/${cleanPath}`;
};

export default getImageUrl;
