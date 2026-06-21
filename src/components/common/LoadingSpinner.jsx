// src/components/common/LoadingSpinner.jsx
import React from "react";

export const LoadingSpinner = ({ label = "Loading..." }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600 mx-auto" />
    <p className="text-gray-600 mt-4">{label}</p>
  </div>
);

export default LoadingSpinner;
