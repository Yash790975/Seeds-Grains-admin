// src/api/dashboard.js
// Dashboard APIs — the backend has no dedicated /dashboard route yet, so this
// aggregates lightweight counts from existing module endpoints in parallel.
// Swap individual calls out once a real backend dashboard endpoint exists.

import { ProductCategoriesAPI } from "./productCategories";
import { ProductsAPI } from "./products";
import { RequestQuotesAPI } from "./requestQuotes";
import { BlogsAPI } from "./blogs";
import { ContactUsAPI } from "./contactUs";
import { TeamMembersAPI } from "./teamMembers";

const countOf = (response) => (Array.isArray(response?.data) ? response.data.length : 0);

export const DashboardAPI = {
  /**
   * getSummary — fetches counts across modules for the dashboard cards.
   * Each call is isolated with .catch so one failing module doesn't break the rest.
   */
  getSummary: async () => {
    const [categories, products, quotes, blogs, contacts, team] = await Promise.all([
      ProductCategoriesAPI.getAll().catch(() => null),
      ProductsAPI.getAll().catch(() => null),
      RequestQuotesAPI.getAll().catch(() => null),
      BlogsAPI.getAll().catch(() => null),
      ContactUsAPI.getAll().catch(() => null),
      TeamMembersAPI.getAll().catch(() => null),
    ]);

    const quotesList = quotes?.data || [];
    const contactsList = contacts?.data || [];

    return {
      success: true,
      data: {
        totalCategories: countOf(categories),
        totalProducts: countOf(products),
        totalQuotes: quotesList.length,
        pendingQuotes: quotesList.filter((q) => q.status === "Pending").length,
        totalBlogs: countOf(blogs),
        totalContacts: contactsList.length,
        pendingContacts: contactsList.filter((c) => c.status === "Pending").length,
        totalTeamMembers: countOf(team),
      },
    };
  },

  getRecentQuotes: (limit = 5) =>
    RequestQuotesAPI.getAll().then((res) => ({
      ...res,
      data: (res.data || []).slice(0, limit),
    })),

  getRecentContacts: (limit = 5) =>
    ContactUsAPI.getAll().then((res) => ({
      ...res,
      data: (res.data || []).slice(0, limit),
    })),
};

export default DashboardAPI;
