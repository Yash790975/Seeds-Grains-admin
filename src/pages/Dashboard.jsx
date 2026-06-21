// src/pages/Dashboard.jsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FolderTree,
  Package,
  FileQuestion,
  FileText,
  Mail,
  Users,
  ArrowRight,
} from "lucide-react";
import { DashboardAPI } from "../api/dashboard";
import { StatCard, LoadingSpinner } from "../components/common";
import { formatDateTime } from "../utils/helpers";
import { useAuth } from "../contexts/AuthContext";

const Dashboard = () => {
  const { admin } = useAuth();
  const [summary, setSummary] = useState(null);
  const [recentQuotes, setRecentQuotes] = useState([]);
  const [recentContacts, setRecentContacts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const [summaryRes, quotesRes, contactsRes] = await Promise.all([
        DashboardAPI.getSummary(),
        DashboardAPI.getRecentQuotes(5),
        DashboardAPI.getRecentContacts(5),
      ]);
      setSummary(summaryRes.data);
      setRecentQuotes(quotesRes.data || []);
      setRecentContacts(contactsRes.data || []);
      setLoading(false);
    };
    load();
  }, []);

  if (loading) return <LoadingSpinner label="Loading dashboard..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome back, {admin?.name?.split(" ")[0] || "Admin"} 👋</h1>
        <p className="text-gray-600 mt-1">Here's what's happening with your export business today.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FolderTree} label="Categories" value={summary?.totalCategories ?? 0} color="primary" />
        <StatCard icon={Package} label="Products" value={summary?.totalProducts ?? 0} color="accent" />
        <StatCard icon={FileQuestion} label="Quote Requests" value={summary?.totalQuotes ?? 0} color="blue" />
        <StatCard icon={Mail} label="Contact Enquiries" value={summary?.totalContacts ?? 0} color="purple" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FileQuestion} label="Pending Quotes" value={summary?.pendingQuotes ?? 0} color="red" />
        <StatCard icon={Mail} label="Pending Enquiries" value={summary?.pendingContacts ?? 0} color="red" />
        <StatCard icon={FileText} label="Blog Posts" value={summary?.totalBlogs ?? 0} color="primary" />
        <StatCard icon={Users} label="Team Members" value={summary?.totalTeamMembers ?? 0} color="accent" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Quote Requests */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Recent Quote Requests</h2>
            <Link to="/request-quotes" className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-gray-100">
            {recentQuotes.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-gray-400">No quote requests yet</p>
            ) : (
              recentQuotes.map((q) => (
                <div key={q._id} className="px-5 py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{q.customer_name}</p>
                    <p className="text-xs text-gray-500">{q.product_id?.product_name || "—"}</p>
                  </div>
                  <span className="text-xs text-gray-400">{formatDateTime(q.createdAt)}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Contact Enquiries */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Recent Contact Enquiries</h2>
            <Link to="/contact-us" className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-gray-100">
            {recentContacts.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-gray-400">No enquiries yet</p>
            ) : (
              recentContacts.map((c) => (
                <div key={c._id} className="px-5 py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{c.name}</p>
                    <p className="text-xs text-gray-500">{c.subject || c.email}</p>
                  </div>
                  <span className="text-xs text-gray-400">{formatDateTime(c.createdAt)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
