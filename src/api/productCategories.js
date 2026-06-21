// src/api/productCategories.js
// Product Category APIs — top of the Category → Type → Product hierarchy.

import { ENDPOINTS } from "./config";
import { apiClient } from "./client";

export const ProductCategoriesAPI = {
  /**
   * create — multipart/form-data (supports optional `image` file).
   * data: { category_name, short_description, is_active, image? }
   */
  create: (data) => apiClient.upload(ENDPOINTS.PRODUCT_CATEGORIES.CREATE, data),

  update: (id, data) =>
    apiClient.upload(ENDPOINTS.PRODUCT_CATEGORIES.UPDATE(id), data, { method: "PUT" }),

  delete: (id) => apiClient.delete(ENDPOINTS.PRODUCT_CATEGORIES.DELETE(id)),

  getAll: (params) => apiClient.get(ENDPOINTS.PRODUCT_CATEGORIES.GET_ALL, { params }),

  getById: (id) => apiClient.get(ENDPOINTS.PRODUCT_CATEGORIES.GET_BY_ID(id)),

  changeStatus: (id) => apiClient.patch(ENDPOINTS.PRODUCT_CATEGORIES.CHANGE_STATUS(id)),
};

export default ProductCategoriesAPI;
