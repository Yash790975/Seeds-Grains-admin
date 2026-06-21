// src/api/blogs.js
// Blog APIs — belongs to a Blog Category.

import { ENDPOINTS } from "./config";
import { apiClient } from "./client";
import { buildFormData } from "./fetchHelper";

const buildBlogFormData = (data) => {
  const { tags, thumbnail, ...rest } = data;
  const formData = buildFormData(rest);

  if (tags !== undefined) {
    formData.append("tags", JSON.stringify(tags));
  }
  if (thumbnail) {
    formData.append("thumbnail", thumbnail);
  }

  return formData;
};

export const BlogsAPI = {
  /**
   * create — multipart/form-data.
   * data: {
   *   blog_category_id, title, short_description, content, tags[],
   *   seo_title, seo_description, is_featured, is_active, thumbnail: File
   * }
   */
  create: (data) => apiClient.upload(ENDPOINTS.BLOGS.CREATE, buildBlogFormData(data)),

  update: (id, data) =>
    apiClient.upload(ENDPOINTS.BLOGS.UPDATE(id), buildBlogFormData(data), { method: "PUT" }),

  delete: (id) => apiClient.delete(ENDPOINTS.BLOGS.DELETE(id)),

  getAll: (params) => apiClient.get(ENDPOINTS.BLOGS.GET_ALL, { params }),

  getById: (id) => apiClient.get(ENDPOINTS.BLOGS.GET_BY_ID(id)),

  getFeatured: () => apiClient.get(ENDPOINTS.BLOGS.FEATURED),

  search: (query) => apiClient.get(ENDPOINTS.BLOGS.SEARCH, { params: { q: query } }),

  getByCategory: (categoryId, params) =>
    apiClient.get(ENDPOINTS.BLOGS.GET_BY_CATEGORY(categoryId), { params }),

  changeStatus: (id) => apiClient.patch(ENDPOINTS.BLOGS.CHANGE_STATUS(id)),
};

export default BlogsAPI;
