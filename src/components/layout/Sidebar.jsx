// src/components/layout/Sidebar.jsx
import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  FolderTree,
  Tags,
  Package,
  FileQuestion,
  Newspaper,
  FileText,
  Users,
  Mail,
  ShieldCheck,
  Sprout,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/product-categories", label: "Product Categories", icon: FolderTree },
  { to: "/product-types", label: "Product Types", icon: Tags },
  { to: "/products", label: "Products", icon: Package },
  { to: "/request-quotes", label: "Quote Requests", icon: FileQuestion },
  { to: "/blog-categories", label: "Blog Categories", icon: Newspaper },
  { to: "/blogs", label: "Blogs", icon: FileText },
  { to: "/team-members", label: "Team Members", icon: Users },
  { to: "/contact-us", label: "Contact Enquiries", icon: Mail },
  { to: "/admins", label: "Admin Users", icon: ShieldCheck },
];

const Sidebar = ({ isOpen, onClose }) => {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={onClose} />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen w-64 bg-white border-r border-gray-200 z-40 transform transition-transform duration-200 flex flex-col ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex items-center justify-between px-5 h-16 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-r from-primary-600 to-primary-700 rounded-lg flex items-center justify-center shrink-0">
              <Sprout className="w-5 h-5 text-white" />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-bold text-gray-900">Seeds & Grains</p>
              <p className="text-[11px] text-gray-400">Admin Panel</p>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-primary-50 text-primary-700"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`
              }
            >
              <Icon className="w-4.5 h-4.5 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="px-4 py-4 border-t border-gray-100 text-[11px] text-gray-400 shrink-0">
          &copy; {new Date().getFullYear()} Seeds & Grains Export
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
