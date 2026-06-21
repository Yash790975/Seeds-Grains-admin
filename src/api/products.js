// src/api/products.js
// Product APIs — belongs to a Product Type. Supports multiple images +
// a separate featured_image, plus JSON-encoded array/object fields.

import { ENDPOINTS } from "./config";
import { apiClient } from "./client";
import { buildFormData } from "./fetchHelper";

/**
 * Products carry array/object fields (specifications, applications,
 * packaging_options) that the backend expects as JSON strings inside
 * multipart/form-data. This helper builds that FormData correctly.
 */
const buildProductFormData = (data) => {
  const {
    specifications,
    applications,
    packaging_options,
    images,
    featured_image,
    ...rest
  } = data;

  const formData = buildFormData(rest);

  if (specifications !== undefined) {
    formData.append("specifications", JSON.stringify(specifications));
  }
  if (applications !== undefined) {
    formData.append("applications", JSON.stringify(applications));
  }
  if (packaging_options !== undefined) {
    formData.append("packaging_options", JSON.stringify(packaging_options));
  }

  // Multiple gallery images — backend expects field name "images"
  if (images && images.length > 0) {
    images.forEach((file) => formData.append("images", file));
  }

  // Single featured image — backend expects field name "featured_image"
  if (featured_image) {
    formData.append("featured_image", featured_image);
  }

  return formData;
};

export const ProductsAPI = {
  /**
   * create — multipart/form-data.
   * data: {
   *   product_category_id, product_type_id, product_name, product_code,
   *   description, specifications[], applications[], packaging_options[],
   *   seo_title, seo_description, is_featured, is_active,
   *   images: File[], featured_image: File
   * }
   */
  create: (data) =>
    apiClient.upload(ENDPOINTS.PRODUCTS.CREATE, buildProductFormData(data)),

  update: (id, data) =>
    apiClient.upload(ENDPOINTS.PRODUCTS.UPDATE(id), buildProductFormData(data), {
      method: "PUT",
    }),

  delete: (id) => apiClient.delete(ENDPOINTS.PRODUCTS.DELETE(id)),

  getAll: (params) => apiClient.get(ENDPOINTS.PRODUCTS.GET_ALL, { params }),

  getById: (id) => apiClient.get(ENDPOINTS.PRODUCTS.GET_BY_ID(id)),

  getByCategory: (categoryId, params) =>
    apiClient.get(ENDPOINTS.PRODUCTS.GET_BY_CATEGORY(categoryId), { params }),

  getByType: (typeId, params) =>
    apiClient.get(ENDPOINTS.PRODUCTS.GET_BY_TYPE(typeId), { params }),

  getFeatured: () => apiClient.get(ENDPOINTS.PRODUCTS.FEATURED),
};

export default ProductsAPI;
