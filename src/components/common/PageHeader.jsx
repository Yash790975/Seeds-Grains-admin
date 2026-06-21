// src/components/common/PageHeader.jsx
import React from "react";
import { Plus } from "lucide-react";

const PageHeader = ({ title, subtitle, actionLabel, onAction, icon: Icon }) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          {Icon && <Icon className="w-6 h-6 text-primary-600" />}
          {title}
        </h1>
        {subtitle && <p className="text-gray-600 mt-1">{subtitle}</p>}
      </div>
      {actionLabel && (
        <button
          onClick={onAction}
          className="inline-flex items-center justify-center px-4 py-2 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg hover:from-primary-700 hover:to-primary-800 transition-all duration-200 shadow-sm font-medium"
        >
          <Plus className="w-4 h-4 mr-2" />
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export default PageHeader;
