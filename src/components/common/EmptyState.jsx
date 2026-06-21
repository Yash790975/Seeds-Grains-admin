// src/components/common/EmptyState.jsx
import React from "react";
import { Inbox } from "lucide-react";

const EmptyState = ({ icon: Icon = Inbox, title = "No records found", subtitle }) => (
  <div className="px-6 py-16 text-center text-gray-500">
    <Icon className="w-12 h-12 mx-auto mb-4 text-gray-300" />
    <p className="text-lg font-medium">{title}</p>
    {subtitle && <p className="text-sm mt-1">{subtitle}</p>}
  </div>
);

export default EmptyState;
