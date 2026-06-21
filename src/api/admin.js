// src/api/admin.js
// Admin-related APIs — CRUD, login, OTP-based password reset.

import { ENDPOINTS } from "./config";
import { apiClient } from "./client";

export const AdminAPI = {
  add: (data) => apiClient.post(ENDPOINTS.ADMIN.ADD, data),

  update: (id, data) => apiClient.put(ENDPOINTS.ADMIN.UPDATE(id), data),

  getAll: () => apiClient.get(ENDPOINTS.ADMIN.GET_ALL),

  getById: (id) => apiClient.get(ENDPOINTS.ADMIN.GET_BY_ID(id)),

  delete: (id) => apiClient.delete(ENDPOINTS.ADMIN.DELETE(id)),

  login: (email, password) =>
    apiClient.post(ENDPOINTS.ADMIN.LOGIN, { email, password }, { skipAuth: true }),

  requestOTP: (email) =>
    apiClient.post(ENDPOINTS.ADMIN.REQUEST_OTP, { email }, { skipAuth: true }),

  verifyOTP: (email, otp) =>
    apiClient.post(ENDPOINTS.ADMIN.VERIFY_OTP, { email, otp }, { skipAuth: true }),

  changePassword: (email, otp, newPassword) =>
    apiClient.post(
      ENDPOINTS.ADMIN.CHANGE_PASSWORD,
      { email, otp, newPassword },
      { skipAuth: true }
    ),
};

export default AdminAPI;
