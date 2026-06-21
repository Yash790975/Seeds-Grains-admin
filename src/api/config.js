// src/api/config.js
// Centralized configuration for the Seeds & Grains Export Admin Panel.
// Mirrors the backend's exact route structure (see seeds-backend/src/routes/*).

// ─────────────────────────────────────────────────────────────────────────
// ENVIRONMENT CONFIGURATION
// ─────────────────────────────────────────────────────────────────────────

const ENV = import.meta.env.MODE; // 'development' | 'production'

const ENVIRONMENTS = {
  development: {
    BASE_URL: import.meta.env.VITE_API_BASE_URL || "https://seeds-grains-backend.onrender.com/api",
    IMAGE_BASE_URL: import.meta.env.VITE_IMAGE_BASE_URL || "https://seeds-grains-backend.onrender.com",
  },
  production: {
    BASE_URL: import.meta.env.VITE_API_BASE_URL || "https://seeds-grains-backend.onrender.com/api",
    IMAGE_BASE_URL: import.meta.env.VITE_IMAGE_BASE_URL || "https://seeds-grains-backend.onrender.com",
  },
};
// const ENVIRONMENTS = {
//   development: {
//     BASE_URL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
//     IMAGE_BASE_URL: import.meta.env.VITE_IMAGE_BASE_URL || "http://localhost:5000",
//   },
//   production: {
//     BASE_URL: import.meta.env.VITE_API_BASE_URL || "https://api.yourdomain.com/api",
//     IMAGE_BASE_URL: import.meta.env.VITE_IMAGE_BASE_URL || "https://api.yourdomain.com",
//   },
// };

const currentEnv = ENVIRONMENTS[ENV] || ENVIRONMENTS.development;

export const BASE_URL = currentEnv.BASE_URL;
export const IMAGE_BASE_URL = currentEnv.IMAGE_BASE_URL;

// ─────────────────────────────────────────────────────────────────────────
// API CONFIG — timeout / retry behaviour for the fetch engine
// ─────────────────────────────────────────────────────────────────────────

export const API_CONFIG = {
  TIMEOUT: 15000, // 15s
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // ms, doubles each retry (exponential backoff)
  DEFAULT_HEADERS: {
    Accept: "application/json",
  },
  ENABLE_LOGGING: ENV === "development",
};

// ─────────────────────────────────────────────────────────────────────────
// CENTRALIZED ENDPOINTS — grouped module-wise, matching backend routes 1:1
// ─────────────────────────────────────────────────────────────────────────

export const ENDPOINTS = {
  // ===========================================================
  // ADMIN
  // ===========================================================
  ADMIN: {
    BASE: `${BASE_URL}/admin`,
    ADD: `${BASE_URL}/admin/add`,
    UPDATE: (id) => `${BASE_URL}/admin/update/${id}`,
    GET_BY_ID: (id) => `${BASE_URL}/admin/get-by-id/${id}`,
    GET_ALL: `${BASE_URL}/admin/get-all`,
    DELETE: (id) => `${BASE_URL}/admin/delete/${id}`,
    LOGIN: `${BASE_URL}/admin/login`,
    REQUEST_OTP: `${BASE_URL}/admin/request-otp`,
    VERIFY_OTP: `${BASE_URL}/admin/verify-otp`,
    CHANGE_PASSWORD: `${BASE_URL}/admin/change-password`,
  },

  // ===========================================================
  // PRODUCT CATEGORIES
  // ===========================================================
  PRODUCT_CATEGORIES: {
    BASE: `${BASE_URL}/product-categories`,
    CREATE: `${BASE_URL}/product-categories/create`,
    UPDATE: (id) => `${BASE_URL}/product-categories/update/${id}`,
    DELETE: (id) => `${BASE_URL}/product-categories/delete/${id}`,
    GET_ALL: `${BASE_URL}/product-categories/get-all`,
    GET_BY_ID: (id) => `${BASE_URL}/product-categories/get-by-id/${id}`,
    CHANGE_STATUS: (id) => `${BASE_URL}/product-categories/change-status/${id}`,
  },

  // ===========================================================
  // PRODUCT TYPES
  // ===========================================================
  PRODUCT_TYPES: {
    BASE: `${BASE_URL}/product-types`,
    CREATE: `${BASE_URL}/product-types/create`,
    UPDATE: (id) => `${BASE_URL}/product-types/update/${id}`,
    DELETE: (id) => `${BASE_URL}/product-types/delete/${id}`,
    GET_ALL: `${BASE_URL}/product-types/get-all`,
    GET_BY_ID: (id) => `${BASE_URL}/product-types/get-by-id/${id}`,
    GET_BY_CATEGORY: (categoryId) => `${BASE_URL}/product-types/by-category/${categoryId}`,
    CHANGE_STATUS: (id) => `${BASE_URL}/product-types/change-status/${id}`,
  },

  // ===========================================================
  // PRODUCTS
  // ===========================================================
  PRODUCTS: {
    BASE: `${BASE_URL}/products`,
    CREATE: `${BASE_URL}/products/create`,
    UPDATE: (id) => `${BASE_URL}/products/update/${id}`,
    DELETE: (id) => `${BASE_URL}/products/delete/${id}`,
    GET_ALL: `${BASE_URL}/products/get-all`,
    GET_BY_ID: (id) => `${BASE_URL}/products/get-by-id/${id}`,
    GET_BY_CATEGORY: (categoryId) => `${BASE_URL}/products/by-category/${categoryId}`,
    GET_BY_TYPE: (typeId) => `${BASE_URL}/products/by-type/${typeId}`,
    FEATURED: `${BASE_URL}/products/featured`,
  },

  // ===========================================================
  // REQUEST QUOTES
  // ===========================================================
  REQUEST_QUOTES: {
    BASE: `${BASE_URL}/request-quotes`,
    CREATE: `${BASE_URL}/request-quotes/create`,
    UPDATE: (id) => `${BASE_URL}/request-quotes/update/${id}`,
    DELETE: (id) => `${BASE_URL}/request-quotes/delete/${id}`,
    GET_ALL: `${BASE_URL}/request-quotes/get-all`,
    GET_BY_ID: (id) => `${BASE_URL}/request-quotes/get-by-id/${id}`,
    CHANGE_STATUS: (id) => `${BASE_URL}/request-quotes/change-status/${id}`,
    GET_BY_PRODUCT: (productId) => `${BASE_URL}/request-quotes/by-product/${productId}`,
  },

  // ===========================================================
  // BLOG CATEGORIES
  // ===========================================================
  BLOG_CATEGORIES: {
    BASE: `${BASE_URL}/blog-categories`,
    CREATE: `${BASE_URL}/blog-categories/create`,
    UPDATE: (id) => `${BASE_URL}/blog-categories/update/${id}`,
    DELETE: (id) => `${BASE_URL}/blog-categories/delete/${id}`,
    GET_ALL: `${BASE_URL}/blog-categories/get-all`,
    GET_BY_ID: (id) => `${BASE_URL}/blog-categories/get-by-id/${id}`,
    CHANGE_STATUS: (id) => `${BASE_URL}/blog-categories/change-status/${id}`,
  },

  // ===========================================================
  // BLOGS
  // ===========================================================
  BLOGS: {
    BASE: `${BASE_URL}/blogs`,
    CREATE: `${BASE_URL}/blogs/create`,
    UPDATE: (id) => `${BASE_URL}/blogs/update/${id}`,
    DELETE: (id) => `${BASE_URL}/blogs/delete/${id}`,
    GET_ALL: `${BASE_URL}/blogs/get-all`,
    GET_BY_ID: (id) => `${BASE_URL}/blogs/get-by-id/${id}`,
    FEATURED: `${BASE_URL}/blogs/featured`,
    SEARCH: `${BASE_URL}/blogs/search`,
    GET_BY_CATEGORY: (categoryId) => `${BASE_URL}/blogs/by-category/${categoryId}`,
    CHANGE_STATUS: (id) => `${BASE_URL}/blogs/change-status/${id}`,
  },

  // ===========================================================
  // TEAM MEMBERS
  // ===========================================================
  TEAM_MEMBERS: {
    BASE: `${BASE_URL}/team-members`,
    CREATE: `${BASE_URL}/team-members/create`,
    UPDATE: (id) => `${BASE_URL}/team-members/update/${id}`,
    DELETE: (id) => `${BASE_URL}/team-members/delete/${id}`,
    GET_ALL: `${BASE_URL}/team-members/get-all`,
    GET_BY_ID: (id) => `${BASE_URL}/team-members/get-by-id/${id}`,
    CHANGE_STATUS: (id) => `${BASE_URL}/team-members/change-status/${id}`,
  },

  // ===========================================================
  // CONTACT US
  // ===========================================================
  CONTACT_US: {
    BASE: `${BASE_URL}/contact-us`,
    CREATE: `${BASE_URL}/contact-us/create`,
    UPDATE: (id) => `${BASE_URL}/contact-us/update/${id}`,
    DELETE: (id) => `${BASE_URL}/contact-us/delete/${id}`,
    GET_ALL: `${BASE_URL}/contact-us/get-all`,
    GET_BY_ID: (id) => `${BASE_URL}/contact-us/get-by-id/${id}`,
    CHANGE_STATUS: (id) => `${BASE_URL}/contact-us/change-status/${id}`,
  },
};

export default {
  BASE_URL,
  IMAGE_BASE_URL,
  API_CONFIG,
  ENDPOINTS,
};
