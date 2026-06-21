// src/components/common/StatCard.jsx
import React from "react";

const COLOR_MAP = {
  primary: "from-primary-600 to-primary-700",
  accent: "from-accent-500 to-accent-600",
  blue: "from-blue-600 to-blue-700",
  red: "from-red-500 to-red-600",
  purple: "from-purple-600 to-purple-700",
};

const StatCard = ({ icon: Icon, label, value, color = "primary" }) => (
  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
    <div className="flex items-center">
      <div className={`w-12 h-12 bg-gradient-to-r ${COLOR_MAP[color]} rounded-xl flex items-center justify-center shrink-0`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div className="ml-4">
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-gray-600 text-sm">{label}</p>
      </div>
    </div>
  </div>
);

export default StatCard;
