import React from "react";
import { Package, Star, Eye, Edit, Trash2 } from "lucide-react";
import { StatusBadge } from "../common";
import { getImageUrl } from "../../utils/imageUrl";

const ProductCard = ({ product, onView, onEdit, onDelete }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow flex flex-col h-full">
      {/* Image */}
      <div className="relative h-56 bg-gray-50 overflow-hidden">
        {product.featured_image ? (
          <img
            src={getImageUrl(product.featured_image)}
            alt={product.product_name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="w-10 h-10 text-gray-300" />
          </div>
        )}

        {product.is_featured && (
          <span className="absolute top-2 left-2 inline-flex items-center gap-1 bg-accent-500 text-white text-[11px] font-semibold px-2 py-1 rounded-full shadow-sm">
            <Star className="w-3 h-3 fill-white" />
            Featured
          </span>
        )}

        <span className="absolute top-2 right-2">
          <StatusBadge isActive={product.is_active} />
        </span>
      </div>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col">
        {/* Product Name */}
        <h3
          className="font-semibold text-gray-900 text-sm leading-snug line-clamp-2 min-h-[40px]"
          title={product.product_name}
        >
          {product.product_name}
        </h3>

        {/* Product Code */}
        <p className="text-xs text-gray-400 mt-1 min-h-[18px]">
          {product.product_code || " "}
        </p>

        {/* Category / Type */}
        <p className="text-xs text-gray-500 mt-2 line-clamp-1 min-h-[20px]">
          {product.product_category_id?.category_name || "—"} /{" "}
          {product.product_type_id?.type_name || "—"}
        </p>

        {/* Actions */}
        <div className="flex items-center justify-end gap-1.5 mt-auto pt-4 border-t border-gray-100">
          <button
            onClick={() => onView(product)}
            title="View"
            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
          >
            <Eye className="w-4 h-4" />
          </button>

          <button
            onClick={() => onEdit(product)}
            title="Edit"
            className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
          >
            <Edit className="w-4 h-4" />
          </button>

          <button
            onClick={() => onDelete(product)}
            title="Delete"
            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;























// // src/components/products/ProductCard.jsx
// import React from "react";
// import { Package, Star, Eye, Edit, Trash2 } from "lucide-react";
// import { StatusBadge } from "../common";
// import { getImageUrl } from "../../utils/imageUrl";

// /**
//  * ProductCard — single product tile for the grid layout.
//  * Shows image, name, category/type, featured + active status, and
//  * View / Edit / Delete icon actions.
//  */
// const ProductCard = ({ product, onView, onEdit, onDelete }) => {
//   return (
//     <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow flex flex-col">
//       {/* Image */}
//       <div className="relative aspect-square bg-gray-50">
//         {product.featured_image ? (
//           <img
//             src={getImageUrl(product.featured_image)}
//             alt={product.product_name}
//             className="w-full h-full object-cover"
//           />
//         ) : (
//           <div className="w-full h-full flex items-center justify-center">
//             <Package className="w-10 h-10 text-gray-300" />
//           </div>
//         )}

//         {product.is_featured && (
//           <span className="absolute top-2 left-2 inline-flex items-center gap-1 bg-accent-500 text-white text-[11px] font-semibold px-2 py-1 rounded-full shadow-sm">
//             <Star className="w-3 h-3 fill-white" />
//             Featured
//           </span>
//         )}

//         <span className="absolute top-2 right-2">
//           <StatusBadge isActive={product.is_active} />
//         </span>
//       </div>

//       {/* Body */}
//       <div className="p-4 flex-1 flex flex-col">
//         <h3 className="font-semibold text-gray-900 text-sm leading-snug line-clamp-2" title={product.product_name}>
//           {product.product_name}
//         </h3>
//         {product.product_code && <p className="text-xs text-gray-400 mt-0.5">{product.product_code}</p>}

//         <p className="text-xs text-gray-500 mt-2 line-clamp-1">
//           {product.product_category_id?.category_name || "—"} / {product.product_type_id?.type_name || "—"}
//         </p>

//         {/* Actions */}
//         <div className="flex items-center justify-end gap-1.5 mt-4 pt-3 border-t border-gray-100">
//           <button
//             onClick={() => onView(product)}
//             title="View"
//             className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
//           >
//             <Eye className="w-4 h-4" />
//           </button>
//           <button
//             onClick={() => onEdit(product)}
//             title="Edit"
//             className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
//           >
//             <Edit className="w-4 h-4" />
//           </button>
//           <button
//             onClick={() => onDelete(product)}
//             title="Delete"
//             className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
//           >
//             <Trash2 className="w-4 h-4" />
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default ProductCard;
