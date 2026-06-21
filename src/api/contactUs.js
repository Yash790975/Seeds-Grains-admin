// src/api/contactUs.js
// Contact Us enquiry APIs.

import { ENDPOINTS } from "./config";
import { apiClient } from "./client";

export const ContactUsAPI = {
  create: (data) => apiClient.post(ENDPOINTS.CONTACT_US.CREATE, data),

  update: (id, data) => apiClient.put(ENDPOINTS.CONTACT_US.UPDATE(id), data),

  delete: (id) => apiClient.delete(ENDPOINTS.CONTACT_US.DELETE(id)),

  getAll: (params) => apiClient.get(ENDPOINTS.CONTACT_US.GET_ALL, { params }),

  getById: (id) => apiClient.get(ENDPOINTS.CONTACT_US.GET_BY_ID(id)),

  changeStatus: (id, status) =>
    apiClient.patch(ENDPOINTS.CONTACT_US.CHANGE_STATUS(id), { status }),
};

export default ContactUsAPI;
