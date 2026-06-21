// src/api/index.js
// Barrel export — lets pages/hooks import any service from one place:
//   import { AdminAPI, ProductsAPI } from '../api';

export { apiClient } from "./client";
export { fetchHelper, tokenHelper, buildQuery, buildFormData } from "./fetchHelper";
export { BASE_URL, IMAGE_BASE_URL, API_CONFIG, ENDPOINTS } from "./config";

export { AdminAPI } from "./admin";
export { ProductCategoriesAPI } from "./productCategories";
export { ProductTypesAPI } from "./productTypes";
export { ProductsAPI } from "./products";
export { RequestQuotesAPI } from "./requestQuotes";
export { BlogCategoriesAPI } from "./blogCategories";
export { BlogsAPI } from "./blogs";
export { TeamMembersAPI } from "./teamMembers";
export { ContactUsAPI } from "./contactUs";
export { DashboardAPI } from "./dashboard";
