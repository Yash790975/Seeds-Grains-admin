// src/api/teamMembers.js
// Team Member APIs.

import { ENDPOINTS } from "./config";
import { apiClient } from "./client";

export const TeamMembersAPI = {
  /**
   * create — multipart/form-data.
   * data: {
   *   name, designation, experience, description, image: File,
   *   linkedin, facebook, instagram, twitter, email, mobile,
   *   display_order, is_active
   * }
   */
  create: (data) => apiClient.upload(ENDPOINTS.TEAM_MEMBERS.CREATE, data),

  update: (id, data) =>
    apiClient.upload(ENDPOINTS.TEAM_MEMBERS.UPDATE(id), data, { method: "PUT" }),

  delete: (id) => apiClient.delete(ENDPOINTS.TEAM_MEMBERS.DELETE(id)),

  getAll: (params) => apiClient.get(ENDPOINTS.TEAM_MEMBERS.GET_ALL, { params }),

  getById: (id) => apiClient.get(ENDPOINTS.TEAM_MEMBERS.GET_BY_ID(id)),

  changeStatus: (id) => apiClient.patch(ENDPOINTS.TEAM_MEMBERS.CHANGE_STATUS(id)),
};

export default TeamMembersAPI;
