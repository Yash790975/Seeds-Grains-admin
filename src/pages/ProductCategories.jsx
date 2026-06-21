// src/pages/ProductCategories.jsx
import React, { useState, useMemo } from "react";
import { FolderTree, Eye, Edit, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { ProductCategoriesAPI } from "../api/productCategories";
import { useFetch, useApiAction, useModal, useDebounce } from "../hooks";
import {
  PageHeader,
  SearchBar,
  StatusBadge,
  LoadingSpinner,
  EmptyState,
  ImageUpload,
  Modal,
  FormField,
  DetailViewModal,
} from "../components/common";
import { DeleteConfirmationModal } from "../components/modals";
import { getImageUrl } from "../utils/imageUrl";
import { formatDate, formatDateTime } from "../utils/helpers";

const emptyForm = { category_name: "", short_description: "", is_active: true, image: null };

const ProductCategories = () => {
  const { data: categories, loading, refetch } = useFetch(() => ProductCategoriesAPI.getAll(), []);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const formModal = useModal();
  const viewModal = useModal();
  const deleteModal = useModal();
  const [form, setForm] = useState(emptyForm);

  const createAction = useApiAction(ProductCategoriesAPI.create);
  const updateAction = useApiAction((id, data) => ProductCategoriesAPI.update(id, data));
  const deleteAction = useApiAction(ProductCategoriesAPI.delete);
  const statusAction = useApiAction(ProductCategoriesAPI.changeStatus);

  const filtered = useMemo(() => {
    if (!debouncedSearch) return categories;
    const q = debouncedSearch.toLowerCase();
    return categories.filter((c) => c.category_name.toLowerCase().includes(q));
  }, [categories, debouncedSearch]);

  const isEditing = !!formModal.data;

  const openAddModal = () => {
    setForm(emptyForm);
    formModal.open(null);
  };

  const openEditModal = (category) => {
    setForm({
      category_name: category.category_name,
      short_description: category.short_description || "",
      is_active: category.is_active,
      image: null,
    });
    formModal.open(category);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.category_name.trim()) {
      toast.error("Category name is required");
      return;
    }

    const payload = {
      category_name: form.category_name,
      short_description: form.short_description,
      is_active: form.is_active,
      ...(form.image ? { image: form.image } : {}),
    };

    if (isEditing) {
      await updateAction.run(formModal.data._id, payload, {
        __options: true,
        successMessage: "Category updated successfully",
        onSuccess: () => {
          formModal.close();
          refetch();
        },
      });
    } else {
      await createAction.run(payload, {
        __options: true,
        successMessage: "Category created successfully",
        onSuccess: () => {
          formModal.close();
          refetch();
        },
      });
    }
  };

  const handleDelete = async () => {
    await deleteAction.run(deleteModal.data._id, {
      __options: true,
      successMessage: "Category deleted successfully",
      onSuccess: () => {
        deleteModal.close();
        refetch();
      },
    });
  };

  const handleToggleStatus = async (category) => {
    await statusAction.run(category._id, {
      __options: true,
      successMessage: `Category ${category.is_active ? "deactivated" : "activated"}`,
      onSuccess: refetch,
    });
  };

  const submitting = createAction.submitting || updateAction.submitting;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Product Categories"
        subtitle="Top-level categories like Oil Seeds, Grains, Spices"
        icon={FolderTree}
        actionLabel="Add Category"
        onAction={openAddModal}
      />

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-100">
          <SearchBar value={search} onChange={setSearch} placeholder="Search categories..." />
        </div>

        {loading ? (
          <LoadingSpinner label="Loading categories..." />
        ) : filtered.length === 0 ? (
          <EmptyState icon={FolderTree} title="No categories found" subtitle="Add your first product category to get started" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                <tr>
                  <th className="px-5 py-3 text-left">Image</th>
                  <th className="px-5 py-3 text-left">Category Name</th>
                  <th className="px-5 py-3 text-left">Description</th>
                  <th className="px-5 py-3 text-left">Status</th>
                  <th className="px-5 py-3 text-left">Created</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((category) => (
                  <tr key={category._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3">
                      {category.image ? (
                        <img
                          src={getImageUrl(category.image)}
                          alt={category.category_name}
                          className="w-10 h-10 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
                          <FolderTree className="w-4 h-4 text-gray-300" />
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3 font-medium text-gray-900">{category.category_name}</td>
                    <td className="px-5 py-3 text-gray-500 max-w-xs truncate">
                      {category.short_description || "—"}
                    </td>
                    <td className="px-5 py-3">
                      <button onClick={() => handleToggleStatus(category)}>
                        <StatusBadge isActive={category.is_active} />
                      </button>
                    </td>
                    <td className="px-5 py-3 text-gray-500">{formatDate(category.createdAt)}</td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => viewModal.open(category)}
                          title="View"
                          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openEditModal(category)}
                          title="Edit"
                          className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteModal.open(category)}
                          title="Delete"
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={formModal.isOpen}
        onClose={formModal.close}
        title={isEditing ? "Edit Category" : "Add Category"}
        disabled={submitting}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField
            label="Category Name"
            value={form.category_name}
            onChange={(v) => setForm({ ...form, category_name: v })}
            placeholder="e.g. Oil Seeds"
            required
          />
          <FormField
            label="Short Description"
            type="textarea"
            value={form.short_description}
            onChange={(v) => setForm({ ...form, short_description: v })}
            placeholder="Brief description of this category"
          />
          <ImageUpload
            label="Category Image"
            value={form.image}
            onChange={(file) => setForm({ ...form, image: file })}
            existingImage={isEditing ? formModal.data?.image : null}
          />
          <FormField
            type="checkbox"
            label="Active"
            value={form.is_active}
            onChange={(v) => setForm({ ...form, is_active: v })}
          />

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-gradient-to-r from-primary-600 to-primary-700 text-white py-2.5 rounded-lg font-medium hover:from-primary-700 hover:to-primary-800 disabled:opacity-50 transition-all"
            >
              {submitting ? "Saving..." : isEditing ? "Update Category" : "Create Category"}
            </button>
            <button
              type="button"
              onClick={formModal.close}
              disabled={submitting}
              className="flex-1 bg-gray-100 text-gray-700 py-2.5 rounded-lg font-medium hover:bg-gray-200 disabled:opacity-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      <DetailViewModal
        isOpen={viewModal.isOpen}
        onClose={viewModal.close}
        title="Category Details"
        data={viewModal.data}
        showStatus
        image={
          viewModal.data?.image ? (
            <img
              src={getImageUrl(viewModal.data.image)}
              alt={viewModal.data.category_name}
              className="w-16 h-16 rounded-lg object-cover border border-gray-100"
            />
          ) : (
            <div className="w-16 h-16 rounded-lg bg-gray-100 flex items-center justify-center">
              <FolderTree className="w-6 h-6 text-gray-300" />
            </div>
          )
        }
        fields={[
          { label: "Category Name", key: "category_name", fullWidth: true },
          { label: "Short Description", key: "short_description", fullWidth: true },
          { label: "Slug", key: "slug" },
          { label: "Created", render: (d) => formatDateTime(d.createdAt) },
        ]}
      />

      <DeleteConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={deleteModal.close}
        onConfirm={handleDelete}
        submitting={deleteAction.submitting}
        itemName={deleteModal.data?.category_name}
      />
    </div>
  );
};

export default ProductCategories;
