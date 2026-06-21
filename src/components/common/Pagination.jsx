// src/components/common/Pagination.jsx
import React from "react";

const Pagination = ({ currentPage, totalPages, totalItems, perPage, onPageChange }) => {
  if (totalPages <= 1) return null;

  const startIndex = (currentPage - 1) * perPage;

  return (
    <div className="px-6 py-3 bg-gray-50 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-3">
      <div className="text-sm text-gray-700">
        Showing {startIndex + 1} to {Math.min(startIndex + perPage, totalItems)} of {totalItems} entries
      </div>
      <div className="flex space-x-2">
        <button
          onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
          disabled={currentPage === 1}
          className="px-3 py-1 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 text-sm"
        >
          Previous
        </button>
        <span className="px-3 py-1 bg-primary-600 text-white rounded-lg text-sm">{currentPage}</span>
        <button
          onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
          disabled={currentPage === totalPages}
          className="px-3 py-1 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 text-sm"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Pagination;
