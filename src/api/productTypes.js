// src/api/productTypes.js
// Product Type APIs — belongs to a Product Category.

import { ENDPOINTS } from "./config";
import { apiClient } from "./client";

export const ProductTypesAPI = {
  /**
   * create — multipart/form-data (supports optional `image` file).
   * data: { product_category_id, type_name, short_description, is_active, image? }
   */
  create: (data) => apiClient.upload(ENDPOINTS.PRODUCT_TYPES.CREATE, data),

  update: (id, data) =>
    apiClient.upload(ENDPOINTS.PRODUCT_TYPES.UPDATE(id), data, { method: "PUT" }),

  delete: (id) => apiClient.delete(ENDPOINTS.PRODUCT_TYPES.DELETE(id)),

  getAll: (params) => apiClient.get(ENDPOINTS.PRODUCT_TYPES.GET_ALL, { params }),

  getById: (id) => apiClient.get(ENDPOINTS.PRODUCT_TYPES.GET_BY_ID(id)),

  getByCategory: (categoryId, params) =>
    apiClient.get(ENDPOINTS.PRODUCT_TYPES.GET_BY_CATEGORY(categoryId), { params }),

  changeStatus: (id) => apiClient.patch(ENDPOINTS.PRODUCT_TYPES.CHANGE_STATUS(id)),
};

export default ProductTypesAPI;
