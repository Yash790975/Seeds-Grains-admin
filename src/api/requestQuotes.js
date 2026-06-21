// src/api/requestQuotes.js
// Quote request APIs — leads generated from the "Request a Quote" form.

import { ENDPOINTS } from "./config";
import { apiClient } from "./client";

export const RequestQuotesAPI = {
  create: (data) => apiClient.post(ENDPOINTS.REQUEST_QUOTES.CREATE, data),

  update: (id, data) => apiClient.put(ENDPOINTS.REQUEST_QUOTES.UPDATE(id), data),

  delete: (id) => apiClient.delete(ENDPOINTS.REQUEST_QUOTES.DELETE(id)),

  getAll: (params) => apiClient.get(ENDPOINTS.REQUEST_QUOTES.GET_ALL, { params }),

  getById: (id) => apiClient.get(ENDPOINTS.REQUEST_QUOTES.GET_BY_ID(id)),

  changeStatus: (id, status) =>
    apiClient.patch(ENDPOINTS.REQUEST_QUOTES.CHANGE_STATUS(id), { status }),

  getByProduct: (productId) => apiClient.get(ENDPOINTS.REQUEST_QUOTES.GET_BY_PRODUCT(productId)),
};

export default RequestQuotesAPI;
