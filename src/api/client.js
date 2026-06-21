// src/api/client.js
// Centralized, reusable API client.
// Wraps fetchHelper so every part of the app talks to the backend through
// one consistent surface: apiClient.get/post/put/patch/delete/upload.

import { fetchHelper, buildQuery, buildFormData } from "./fetchHelper";

/**
 * apiClient — the single object every service file (src/api/*.js) uses.
 * Keeps fetchHelper as the low-level engine and exposes a clean, stable API.
 */
export const apiClient = {
  /**
   * GET request. Pass `params` to append a query string automatically.
   * apiClient.get(url, { params: { page: 1, status: 'active' } })
   */
  get: (url, { params, ...options } = {}) => {
    if (params) {
      return fetchHelper.get(url, { ...options, queryParams: params });
    }
    return fetchHelper.get(url, options);
  },

  post: (url, body, options = {}) => fetchHelper.post(url, body, options),

  put: (url, body, options = {}) => fetchHelper.put(url, body, options),

  patch: (url, body, options = {}) => fetchHelper.patch(url, body, options),

  delete: (url, options = {}) => fetchHelper.delete(url, options),

  /**
   * upload — for multipart/form-data requests (image uploads, etc).
   * `data` can be a plain object (auto-converted to FormData) or FormData itself.
   * `method` defaults to POST; pass { method: 'PUT' } for update-with-file endpoints.
   */
  upload: (url, data, options = {}) => fetchHelper.upload(url, data, options),
};

export { buildQuery, buildFormData };
export default apiClient;
