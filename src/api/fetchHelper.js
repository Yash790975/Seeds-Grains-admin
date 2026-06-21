// src/api/fetchHelper.js
// Core network layer for the Admin Panel.
// Handles: token storage, request timeout, retry w/ backoff, auth headers,
// automatic logout on 401, and standardized response parsing.

import { API_CONFIG } from "./config";

// ─────────────────────────────────────────────────────────────────────────
// TOKEN HELPER
// ─────────────────────────────────────────────────────────────────────────

const TOKEN_KEY = "adminToken";
const USER_KEY = "adminUser";

export const tokenHelper = {
  get: () => {
    const token = localStorage.getItem(TOKEN_KEY);
    return token && token !== "undefined" && token !== "null" ? token : null;
  },

  set: (token) => {
    if (token) localStorage.setItem(TOKEN_KEY, token);
  },

  remove: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  isLoggedIn: () => !!tokenHelper.get(),

  getUser: () => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      if (!raw || raw === "undefined" || raw === "null") return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  setUser: (user) => {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
};

// ─────────────────────────────────────────────────────────────────────────
// 401 LOGOUT HANDLER — set once from AuthContext so fetchHelper can trigger
// a global logout without importing the context directly (avoids cycles).
// ─────────────────────────────────────────────────────────────────────────

let onUnauthorized = () => {
  tokenHelper.remove();
  window.location.href = "/login";
};

export const setUnauthorizedHandler = (handler) => {
  if (typeof handler === "function") onUnauthorized = handler;
};

// ─────────────────────────────────────────────────────────────────────────
// INTERNAL HELPERS
// ─────────────────────────────────────────────────────────────────────────

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const log = (...args) => {
  if (API_CONFIG.ENABLE_LOGGING) console.log("[API]", ...args);
};

const logError = (...args) => {
  if (API_CONFIG.ENABLE_LOGGING) console.error("[API ERROR]", ...args);
};

/**
 * Determines whether a failed request should be retried.
 * Network errors and 5xx server errors are retried; 4xx client errors are not.
 */
const isRetryable = (error, status) => {
  if (status && status >= 400 && status < 500) return false; // don't retry client errors
  return true; // network failure, timeout, or 5xx
};

// ─────────────────────────────────────────────────────────────────────────
// CORE FETCH ENGINE
// ─────────────────────────────────────────────────────────────────────────

/**
 * apiCall — the single low-level function every public method funnels through.
 *
 * @param {string} url
 * @param {object} options
 * @param {string}  options.method        - GET | POST | PUT | PATCH | DELETE
 * @param {object|FormData} options.body  - request payload
 * @param {boolean} options.isFormData    - true skips JSON.stringify + Content-Type
 * @param {object}  options.queryParams   - appended as ?key=value (ignores null/undefined)
 * @param {object}  options.headers       - extra headers merged in
 * @param {boolean} options.skipAuth      - true skips Authorization header
 * @param {function} options.onStart      - called once before the first attempt
 * @param {function} options.onFinish     - called once after success or final failure
 * @param {function} options.onSuccess    - called with parsed data on success
 * @param {function} options.onError      - called with the error on failure
 */
const apiCall = async (url, options = {}) => {
  const {
    method = "GET",
    body,
    isFormData = false,
    queryParams,
    headers = {},
    skipAuth = false,
    onStart,
    onFinish,
    onSuccess,
    onError,
  } = options;

  // Build query string, ignoring undefined/null values
  let finalUrl = url;
  if (queryParams && Object.keys(queryParams).length > 0) {
    finalUrl += `?${buildQuery(queryParams)}`;
  }

  // Build headers
  const finalHeaders = { ...API_CONFIG.DEFAULT_HEADERS, ...headers };
  if (!isFormData) {
    finalHeaders["Content-Type"] = "application/json";
  }
  if (!skipAuth) {
    const token = tokenHelper.get();
    if (token) finalHeaders["Authorization"] = `Bearer ${token}`;
  }

  onStart?.();
  log(method, finalUrl);

  let lastError = null;
  let lastStatus = null;

  for (let attempt = 0; attempt <= API_CONFIG.RETRY_ATTEMPTS; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.TIMEOUT);

    try {
      const response = await fetch(finalUrl, {
        method,
        headers: finalHeaders,
        body: isFormData ? body : body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      lastStatus = response.status;

      // Automatic logout on 401
      if (response.status === 401) {
        logError("Unauthorized — logging out");
        onUnauthorized();
        const errorPayload = { success: false, message: "Session expired. Please login again.", status: 401 };
        onError?.(errorPayload);
        onFinish?.();
        throw new Error(errorPayload.message);
      }

      // Parse response body (JSON first, fallback to text)
      const contentType = response.headers.get("content-type") || "";
      let parsed;
      if (contentType.includes("application/json")) {
        parsed = await response.json();
      } else {
        const text = await response.text();
        parsed = { success: response.ok, message: text };
      }

      if (!response.ok) {
        const errMessage = parsed?.message || `Request failed with status ${response.status}`;
        const error = new Error(errMessage);
        error.status = response.status;
        error.payload = parsed;

        if (isRetryable(error, response.status) && attempt < API_CONFIG.RETRY_ATTEMPTS) {
          lastError = error;
          const delay = API_CONFIG.RETRY_DELAY * Math.pow(2, attempt); // exponential backoff
          log(`Retrying (${attempt + 1}/${API_CONFIG.RETRY_ATTEMPTS}) after ${delay}ms — ${errMessage}`);
          await sleep(delay);
          continue;
        }

        logError(errMessage, parsed);
        onError?.(parsed);
        onFinish?.();
        throw error;
      }

      log("Success:", finalUrl);
      onSuccess?.(parsed);
      onFinish?.();
      return parsed;
    } catch (err) {
      clearTimeout(timeoutId);

      // Already handled 401 above — rethrow as-is
      if (err.message === "Session expired. Please login again.") throw err;

      const isTimeout = err.name === "AbortError";
      const finalErr = isTimeout ? new Error("Request timed out. Please try again.") : err;

      if (isRetryable(finalErr, lastStatus) && attempt < API_CONFIG.RETRY_ATTEMPTS) {
        lastError = finalErr;
        const delay = API_CONFIG.RETRY_DELAY * Math.pow(2, attempt);
        log(`Retrying (${attempt + 1}/${API_CONFIG.RETRY_ATTEMPTS}) after ${delay}ms — ${finalErr.message}`);
        await sleep(delay);
        continue;
      }

      logError(finalErr.message);
      onError?.({ success: false, message: finalErr.message });
      onFinish?.();
      throw finalErr;
    }
  }

  // Should not be reached, but guards against falling through the loop
  onFinish?.();
  throw lastError || new Error("Request failed");
};

// ─────────────────────────────────────────────────────────────────────────
// UTILITY FUNCTIONS
// ─────────────────────────────────────────────────────────────────────────

/**
 * buildQuery — generates a query string while ignoring undefined/null values.
 * buildQuery({ page: 1, status: 'active', search: undefined })
 *   → "page=1&status=active"
 */
export const buildQuery = (params = {}) => {
  const query = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== "")
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join("&");
  return query;
};

/**
 * buildFormData — converts a plain object into FormData.
 * Supports string, number, boolean, File, and File[] values.
 * Ignores undefined and null values.
 */
export const buildFormData = (data = {}) => {
  const formData = new FormData();

  Object.entries(data).forEach(([key, value]) => {
    if (value === undefined || value === null) return;

    if (Array.isArray(value)) {
      // File[] or plain array — append each item under the same key
      value.forEach((item) => {
        if (item !== undefined && item !== null) formData.append(key, item);
      });
      return;
    }

    if (typeof value === "boolean" || typeof value === "number") {
      formData.append(key, String(value));
      return;
    }

    // string, File, Blob
    formData.append(key, value);
  });

  return formData;
};

// ─────────────────────────────────────────────────────────────────────────
// PUBLIC METHODS
// ─────────────────────────────────────────────────────────────────────────

export const fetchHelper = {
  get: (url, options = {}) => apiCall(url, { ...options, method: "GET" }),

  post: (url, body, options = {}) => apiCall(url, { ...options, method: "POST", body }),

  put: (url, body, options = {}) => apiCall(url, { ...options, method: "PUT", body }),

  patch: (url, body, options = {}) => apiCall(url, { ...options, method: "PATCH", body }),

  delete: (url, options = {}) => apiCall(url, { ...options, method: "DELETE" }),

  /**
   * upload — convenience method for multipart/form-data requests.
   * Accepts either a pre-built FormData instance or a plain object
   * (auto-converted via buildFormData).
   */
  upload: (url, data, options = {}) => {
    const formData = data instanceof FormData ? data : buildFormData(data);
    return apiCall(url, {
      ...options,
      method: options.method || "POST",
      body: formData,
      isFormData: true,
    });
  },
};

export { apiCall };
export default fetchHelper;
