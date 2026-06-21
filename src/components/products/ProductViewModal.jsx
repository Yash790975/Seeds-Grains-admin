// src/components/products/ProductViewModal.jsx
import React from "react";
import { Package, Star } from "lucide-react";
import { Modal, StatusBadge } from "../common";
import { getImageUrl } from "../../utils/imageUrl";
import { formatDateTime } from "../../utils/helpers";

const DetailRow = ({ label, children }) => (
  <div>
    <p className="text-gray-400 text-xs uppercase mb-0.5">{label}</p>
    <div className="text-gray-700 text-sm">{children}</div>
  </div>
);

const ProductViewModal = ({ isOpen, onClose, product }) => {
  if (!product) return null;

  const images = product.images || [];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Product Details" maxWidth="max-w-3xl">
      <div className="space-y-6">
        {/* Header: featured image + title/status */}
        <div className="flex gap-4">
          <div className="w-28 h-28 rounded-lg bg-gray-50 border border-gray-100 overflow-hidden shrink-0">
            {product.featured_image ? (
              <img
                src={getImageUrl(product.featured_image)}
                alt={product.product_name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Package className="w-8 h-8 text-gray-300" />
              </div>
            )}
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900">{product.product_name}</h3>
            {product.product_code && <p className="text-sm text-gray-400">{product.product_code}</p>}
            <div className="flex items-center gap-2 mt-2">
              <StatusBadge isActive={product.is_active} />
              {product.is_featured && (
                <span className="inline-flex items-center gap-1 bg-accent-100 text-accent-700 border border-accent-200 text-xs font-medium px-2.5 py-1 rounded-full">
                  <Star className="w-3 h-3 fill-accent-700" />
                  Featured
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Category / Type / Dates */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <DetailRow label="Category">{product.product_category_id?.category_name || "—"}</DetailRow>
          <DetailRow label="Type">{product.product_type_id?.type_name || "—"}</DetailRow>
          <DetailRow label="Created">{formatDateTime(product.createdAt)}</DetailRow>
        </div>

        {/* Description */}
        {product.description && (
          <DetailRow label="Description">
            <p className="bg-gray-50 rounded-lg p-3 whitespace-pre-line">{product.description}</p>
          </DetailRow>
        )}

        {/* Specifications */}
        {product.specifications?.length > 0 && (
          <DetailRow label="Specifications">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1">
              {product.specifications.map((spec, idx) => (
                <div key={idx} className="flex justify-between bg-gray-50 rounded-lg px-3 py-2 text-sm">
                  <span className="text-gray-500">{spec.key}</span>
                  <span className="font-medium text-gray-800">{spec.value}</span>
                </div>
              ))}
            </div>
          </DetailRow>
        )}

        {/* Applications */}
        {product.applications?.length > 0 && (
          <DetailRow label="Applications">
            <div className="flex flex-wrap gap-2 mt-1">
              {product.applications.map((app, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 bg-primary-50 text-primary-700 border border-primary-200 rounded-full text-xs font-medium"
                >
                  {app}
                </span>
              ))}
            </div>
          </DetailRow>
        )}

        {/* Packaging Options */}
        {product.packaging_options?.length > 0 && (
          <DetailRow label="Packaging Options">
            <div className="flex flex-wrap gap-2 mt-1">
              {product.packaging_options.map((pkg, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 bg-accent-50 text-accent-700 border border-accent-200 rounded-full text-xs font-medium"
                >
                  {pkg}
                </span>
              ))}
            </div>
          </DetailRow>
        )}

        {/* SEO */}
        {(product.seo_title || product.seo_description) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {product.seo_title && <DetailRow label="SEO Title">{product.seo_title}</DetailRow>}
            {product.seo_description && <DetailRow label="SEO Description">{product.seo_description}</DetailRow>}
          </div>
        )}

        {/* Gallery */}
        {images.length > 0 && (
          <DetailRow label={`Gallery Images (${images.length})`}>
            <div className="flex flex-wrap gap-2 mt-1">
              {images.map((img, idx) => (
                <a
                  key={idx}
                  href={getImageUrl(img)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-16 h-16 rounded-lg overflow-hidden border border-gray-200 block"
                >
                  <img src={getImageUrl(img)} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                </a>
              ))}
            </div>
          </DetailRow>
        )}
      </div>
    </Modal>
  );
};

export default ProductViewModal;
