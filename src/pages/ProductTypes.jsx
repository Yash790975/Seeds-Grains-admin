// src/pages/ProductTypes.jsx
import React, { useState, useMemo } from "react";
import { Tags, Eye, Edit, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { ProductTypesAPI } from "../api/productTypes";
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

const emptyForm = { product_category_id: "", type_name: "", short_description: "", is_active: true, image: null };

const ProductTypes = () => {
  const { data: types, loading, refetch } = useFetch(() => ProductTypesAPI.getAll(), []);
  const { data: categories } = useFetch(() => ProductCategoriesAPI.getAll(), []);

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const formModal = useModal();
  const viewModal = useModal();
  const deleteModal = useModal();
  const [form, setForm] = useState(emptyForm);

  const createAction = useApiAction(ProductTypesAPI.create);
  const updateAction = useApiAction((id, data) => ProductTypesAPI.update(id, data));
  const deleteAction = useApiAction(ProductTypesAPI.delete);
  const statusAction = useApiAction(ProductTypesAPI.changeStatus);

  const categoryOptions = useMemo(
    () => categories.map((c) => ({ value: c._id, label: c.category_name })),
    [categories]
  );

  const filtered = useMemo(() => {
    if (!debouncedSearch) return types;
    const q = debouncedSearch.toLowerCase();
    return types.filter((t) => t.type_name.toLowerCase().includes(q));
  }, [types, debouncedSearch]);

  const isEditing = !!formModal.data;

  const openAddModal = () => {
    setForm(emptyForm);
    formModal.open(null);
  };

  const openEditModal = (type) => {
    setForm({
      product_category_id: type.product_category_id?._id || type.product_category_id || "",
      type_name: type.type_name,
      short_description: type.short_description || "",
      is_active: type.is_active,
      image: null,
    });
    formModal.open(type);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.type_name.trim()) {
      toast.error("Type name is required");
      return;
    }
    if (!form.product_category_id) {
      toast.error("Please select a product category");
      return;
    }

    const payload = {
      product_category_id: form.product_category_id,
      type_name: form.type_name,
      short_description: form.short_description,
      is_active: form.is_active,
      ...(form.image ? { image: form.image } : {}),
    };

    if (isEditing) {
      await updateAction.run(formModal.data._id, payload, {
        __options: true,
        successMessage: "Product type updated successfully",
        onSuccess: () => {
          formModal.close();
          refetch();
        },
      });
    } else {
      await createAction.run(payload, {
        __options: true,
        successMessage: "Product type created successfully",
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
      successMessage: "Product type deleted successfully",
      onSuccess: () => {
        deleteModal.close();
        refetch();
      },
    });
  };

  const handleToggleStatus = async (type) => {
    await statusAction.run(type._id, {
      __options: true,
      successMessage: `Product type ${type.is_active ? "deactivated" : "activated"}`,
      onSuccess: refetch,
    });
  };

  const submitting = createAction.submitting || updateAction.submitting;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Product Types"
        subtitle="Types nested under each product category, e.g. Java Peanuts under Oil Seeds"
        icon={Tags}
        actionLabel="Add Type"
        onAction={openAddModal}
      />

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-100">
          <SearchBar value={search} onChange={setSearch} placeholder="Search product types..." />
        </div>

        {loading ? (
          <LoadingSpinner label="Loading product types..." />
        ) : filtered.length === 0 ? (
          <EmptyState icon={Tags} title="No product types found" subtitle="Add a type under one of your categories" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                <tr>
                  <th className="px-5 py-3 text-left">Image</th>
                  <th className="px-5 py-3 text-left">Type Name</th>
                  <th className="px-5 py-3 text-left">Category</th>
                  <th className="px-5 py-3 text-left">Status</th>
                  <th className="px-5 py-3 text-left">Created</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((type) => (
                  <tr key={type._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3">
                      {type.image ? (
                        <img src={getImageUrl(type.image)} alt={type.type_name} className="w-10 h-10 rounded-lg object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
                          <Tags className="w-4 h-4 text-gray-300" />
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3 font-medium text-gray-900">{type.type_name}</td>
                    <td className="px-5 py-3 text-gray-500">
                      {type.product_category_id?.category_name || "—"}
                    </td>
                    <td className="px-5 py-3">
                      <button onClick={() => handleToggleStatus(type)}>
                        <StatusBadge isActive={type.is_active} />
                      </button>
                    </td>
                    <td className="px-5 py-3 text-gray-500">{formatDate(type.createdAt)}</td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => viewModal.open(type)}
                          title="View"
                          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openEditModal(type)}
                          title="Edit"
                          className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteModal.open(type)}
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

      <Modal
        isOpen={formModal.isOpen}
        onClose={formModal.close}
        title={isEditing ? "Edit Product Type" : "Add Product Type"}
        disabled={submitting}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField
            label="Product Category"
            type="select"
            value={form.product_category_id}
            onChange={(v) => setForm({ ...form, product_category_id: v })}
            options={categoryOptions}
            placeholder="Select a category"
            required
          />
          <FormField
            label="Type Name"
            value={form.type_name}
            onChange={(v) => setForm({ ...form, type_name: v })}
            placeholder="e.g. Java Peanuts"
            required
          />
          <FormField
            label="Short Description"
            type="textarea"
            value={form.short_description}
            onChange={(v) => setForm({ ...form, short_description: v })}
            placeholder="Brief description of this type"
          />
          <ImageUpload
            label="Type Image"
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
              {submitting ? "Saving..." : isEditing ? "Update Type" : "Create Type"}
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
        title="Product Type Details"
        data={viewModal.data}
        showStatus
        image={
          viewModal.data?.image ? (
            <img
              src={getImageUrl(viewModal.data.image)}
              alt={viewModal.data.type_name}
              className="w-16 h-16 rounded-lg object-cover border border-gray-100"
            />
          ) : (
            <div className="w-16 h-16 rounded-lg bg-gray-100 flex items-center justify-center">
              <Tags className="w-6 h-6 text-gray-300" />
            </div>
          )
        }
        fields={[
          { label: "Type Name", key: "type_name", fullWidth: true },
          { label: "Category", render: (d) => d.product_category_id?.category_name || "—" },
          { label: "Slug", key: "slug" },
          { label: "Short Description", key: "short_description", fullWidth: true },
          { label: "Created", render: (d) => formatDateTime(d.createdAt) },
        ]}
      />

      <DeleteConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={deleteModal.close}
        onConfirm={handleDelete}
        submitting={deleteAction.submitting}
        itemName={deleteModal.data?.type_name}
      />
    </div>
  );
};

export default ProductTypes;
