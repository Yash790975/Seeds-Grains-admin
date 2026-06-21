// src/components/common/ImageUpload.jsx
import React, { useRef, useState, useEffect } from "react";
import { Upload, X, Image as ImageIcon } from "lucide-react";
import { getImageUrl } from "../../utils/imageUrl";

/**
 * ImageUpload — single-file picker with live preview.
 *
 * @param {File|null} value           - currently selected new file (controlled)
 * @param {function}  onChange        - (file: File|null) => void
 * @param {string}    existingImage   - relative path of an already-saved image (edit mode)
 * @param {string}    label
 */
const ImageUpload = ({ value, onChange, existingImage, label = "Image" }) => {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    if (value) {
      const url = URL.createObjectURL(value);
      setPreview(url);
      return () => URL.revokeObjectURL(url);
    }
    if (existingImage) {
      setPreview(getImageUrl(existingImage));
    } else {
      setPreview(null);
    }
  }, [value, existingImage]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) onChange(file);
  };

  const handleRemove = () => {
    onChange(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
      <div className="flex items-center gap-4">
        <div className="w-24 h-24 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden bg-gray-50 shrink-0">
          {preview ? (
            <img src={preview} alt="preview" className="w-full h-full object-cover" />
          ) : (
            <ImageIcon className="w-8 h-8 text-gray-300" />
          )}
        </div>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Upload className="w-4 h-4 mr-2" />
            {preview ? "Change Image" : "Upload Image"}
          </button>
          {preview && (
            <button
              type="button"
              onClick={handleRemove}
              className="inline-flex items-center text-sm text-red-600 hover:text-red-700"
            >
              <X className="w-3.5 h-3.5 mr-1" />
              Remove
            </button>
          )}
          <input
            ref={inputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.gif"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </div>
    </div>
  );
};

export default ImageUpload;
