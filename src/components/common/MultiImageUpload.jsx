// src/components/common/MultiImageUpload.jsx
import React, { useRef, useState, useEffect } from "react";
import { Upload, X, Images } from "lucide-react";
import { getImageUrl } from "../../utils/imageUrl";

/**
 * MultiImageUpload — multi-file picker with thumbnail previews.
 *
 * @param {File[]}    value           - currently selected new files
 * @param {function}  onChange        - (files: File[]) => void
 * @param {string[]}  existingImages  - relative paths of already-saved images (edit mode)
 * @param {string}    label
 */
const MultiImageUpload = ({ value = [], onChange, existingImages = [], label = "Images" }) => {
  const inputRef = useRef(null);
  const [previews, setPreviews] = useState([]);

  useEffect(() => {
    const newPreviews = value.map((file) => URL.createObjectURL(file));
    setPreviews(newPreviews);
    return () => newPreviews.forEach((url) => URL.revokeObjectURL(url));
  }, [value]);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) onChange([...value, ...files]);
  };

  const handleRemoveNew = (index) => {
    onChange(value.filter((_, i) => i !== index));
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>

      <div className="flex flex-wrap gap-3 mb-3">
        {/* Existing saved images (edit mode, read-only preview) */}
        {existingImages.map((img, idx) => (
          <div key={`existing-${idx}`} className="w-20 h-20 rounded-lg overflow-hidden border border-gray-200 relative">
            <img src={getImageUrl(img)} alt="" className="w-full h-full object-cover" />
            <span className="absolute bottom-0 inset-x-0 bg-black/50 text-white text-[10px] text-center py-0.5">
              Saved
            </span>
          </div>
        ))}

        {/* Newly selected images (pending upload) */}
        {previews.map((url, idx) => (
          <div key={`new-${idx}`} className="w-20 h-20 rounded-lg overflow-hidden border border-gray-200 relative group">
            <img src={url} alt="" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => handleRemoveNew(idx)}
              className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}

        {previews.length === 0 && existingImages.length === 0 && (
          <div className="w-20 h-20 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center bg-gray-50">
            <Images className="w-6 h-6 text-gray-300" />
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
      >
        <Upload className="w-4 h-4 mr-2" />
        Add Images
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,.gif"
        multiple
        onChange={handleFileChange}
        className="hidden"
      />
      <p className="text-xs text-gray-400 mt-1">
        Uploading new images will replace the existing gallery on save.
      </p>
    </div>
  );
};

export default MultiImageUpload;
