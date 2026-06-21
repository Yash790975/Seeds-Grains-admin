// src/api/blogCategories.js
// Blog Category APIs.

import { ENDPOINTS } from "./config";
import { apiClient } from "./client";

export const BlogCategoriesAPI = {
  create: (data) => apiClient.upload(ENDPOINTS.BLOG_CATEGORIES.CREATE, data),

  update: (id, data) =>
    apiClient.upload(ENDPOINTS.BLOG_CATEGORIES.UPDATE(id), data, { method: "PUT" }),

  delete: (id) => apiClient.delete(ENDPOINTS.BLOG_CATEGORIES.DELETE(id)),

  getAll: (params) => apiClient.get(ENDPOINTS.BLOG_CATEGORIES.GET_ALL, { params }),

  getById: (id) => apiClient.get(ENDPOINTS.BLOG_CATEGORIES.GET_BY_ID(id)),

  changeStatus: (id) => apiClient.patch(ENDPOINTS.BLOG_CATEGORIES.CHANGE_STATUS(id)),
};

export default BlogCategoriesAPI;
