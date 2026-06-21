// src/pages/Products.jsx
import React, { useState, useMemo } from "react";
import { Package } from "lucide-react";
import toast from "react-hot-toast";

import { ProductsAPI } from "../api/products";
import { ProductCategoriesAPI } from "../api/productCategories";
import { ProductTypesAPI } from "../api/productTypes";
import { useFetch, useApiAction, useModal, useDebounce } from "../hooks";
import {
  PageHeader,
  SearchBar,
  LoadingSpinner,
  EmptyState,
  ImageUpload,
  MultiImageUpload,
  TagsInput,
  KeyValueInput,
  Modal,
  FormField,
} from "../components/common";
import { ProductCard, ProductViewModal } from "../components/products";
import { DeleteConfirmationModal } from "../components/modals";

const emptyForm = {
  product_category_id: "",
  product_type_id: "",
  product_name: "",
  product_code: "",
  description: "",
  specifications: [],
  applications: [],
  packaging_options: [],
  seo_title: "",
  seo_description: "",
  is_featured: false,
  is_active: true,
  featured_image: null,
  images: [],
};

const Products = () => {
  const { data: products, loading, refetch } = useFetch(() => ProductsAPI.getAll(), []);
  const { data: categories } = useFetch(() => ProductCategoriesAPI.getAll(), []);
  const { data: types } = useFetch(() => ProductTypesAPI.getAll(), []);

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const formModal = useModal();
  const viewModal = useModal();
  const deleteModal = useModal();
  const [form, setForm] = useState(emptyForm);

  const createAction = useApiAction(ProductsAPI.create);
  const updateAction = useApiAction((id, data) => ProductsAPI.update(id, data));
  const deleteAction = useApiAction(ProductsAPI.delete);

  const categoryOptions = useMemo(
    () => categories.map((c) => ({ value: c._id, label: c.category_name })),
    [categories]
  );

  // Types filtered by selected category for a cleaner dropdown
  const typeOptions = useMemo(() => {
    const filteredTypes = form.product_category_id
      ? types.filter((t) => (t.product_category_id?._id || t.product_category_id) === form.product_category_id)
      : types;
    return filteredTypes.map((t) => ({ value: t._id, label: t.type_name }));
  }, [types, form.product_category_id]);

  const filtered = useMemo(() => {
    if (!debouncedSearch) return products;
    const q = debouncedSearch.toLowerCase();
    return products.filter(
      (p) => p.product_name.toLowerCase().includes(q) || (p.product_code || "").toLowerCase().includes(q)
    );
  }, [products, debouncedSearch]);

  const isEditing = !!formModal.data;

  const openAddModal = () => {
    setForm(emptyForm);
    formModal.open(null);
  };

  const openEditModal = (product) => {
    setForm({
      product_category_id: product.product_category_id?._id || product.product_category_id || "",
      product_type_id: product.product_type_id?._id || product.product_type_id || "",
      product_name: product.product_name,
      product_code: product.product_code || "",
      description: product.description || "",
      specifications: product.specifications || [],
      applications: product.applications || [],
      packaging_options: product.packaging_options || [],
      seo_title: product.seo_title || "",
      seo_description: product.seo_description || "",
      is_featured: product.is_featured,
      is_active: product.is_active,
      featured_image: null,
      images: [],
    });
    formModal.open(product);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.product_name.trim()) {
      toast.error("Product name is required");
      return;
    }
    if (!form.product_category_id || !form.product_type_id) {
      toast.error("Please select a category and type");
      return;
    }

    const payload = { ...form };
    // Strip empty file fields so we don't overwrite saved images with nothing
    if (!payload.featured_image) delete payload.featured_image;
    if (!payload.images || payload.images.length === 0) delete payload.images;

    if (isEditing) {
      await updateAction.run(formModal.data._id, payload, {
        __options: true,
        successMessage: "Product updated successfully",
        onSuccess: () => {
          formModal.close();
          refetch();
        },
      });
    } else {
      await createAction.run(payload, {
        __options: true,
        successMessage: "Product created successfully",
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
      successMessage: "Product deleted successfully",
      onSuccess: () => {
        deleteModal.close();
        refetch();
      },
    });
  };

  const submitting = createAction.submitting || updateAction.submitting;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        subtitle="Manage your export catalog — specifications, applications, and packaging"
        icon={Package}
        actionLabel="Add Product"
        onAction={openAddModal}
      />

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-100">
          <SearchBar value={search} onChange={setSearch} placeholder="Search by name or product code..." />
        </div>

        {loading ? (
          <LoadingSpinner label="Loading products..." />
        ) : filtered.length === 0 ? (
          <EmptyState icon={Package} title="No products found" subtitle="Add your first product to the catalog" />
        ) : (
          <div className="p-4 sm:p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onView={viewModal.open}
                  onEdit={openEditModal}
                  onDelete={deleteModal.open}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={formModal.isOpen}
        onClose={formModal.close}
        title={isEditing ? "Edit Product" : "Add Product"}
        maxWidth="max-w-2xl"
        disabled={submitting}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="Product Category"
              type="select"
              value={form.product_category_id}
              onChange={(v) => setForm({ ...form, product_category_id: v, product_type_id: "" })}
              options={categoryOptions}
              placeholder="Select a category"
              required
            />
            <FormField
              label="Product Type"
              type="select"
              value={form.product_type_id}
              onChange={(v) => setForm({ ...form, product_type_id: v })}
              options={typeOptions}
              placeholder="Select a type"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="Product Name"
              value={form.product_name}
              onChange={(v) => setForm({ ...form, product_name: v })}
              placeholder="e.g. Bold Peanuts 40/50"
              required
            />
            <FormField
              label="Product Code"
              value={form.product_code}
              onChange={(v) => setForm({ ...form, product_code: v })}
              placeholder="e.g. BP-4050"
            />
          </div>

          <FormField
            label="Description"
            type="textarea"
            value={form.description}
            onChange={(v) => setForm({ ...form, description: v })}
            placeholder="Detailed product description"
            rows={3}
          />

          <KeyValueInput
            label="Specifications"
            value={form.specifications}
            onChange={(v) => setForm({ ...form, specifications: v })}
          />

          <TagsInput
            label="Applications"
            value={form.applications}
            onChange={(v) => setForm({ ...form, applications: v })}
            placeholder="e.g. Edible oil — press Enter"
          />

          <TagsInput
            label="Packaging Options"
            value={form.packaging_options}
            onChange={(v) => setForm({ ...form, packaging_options: v })}
            placeholder="e.g. 25 kg PP bags — press Enter"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="SEO Title"
              value={form.seo_title}
              onChange={(v) => setForm({ ...form, seo_title: v })}
              placeholder="SEO-friendly title"
            />
            <FormField
              label="SEO Description"
              value={form.seo_description}
              onChange={(v) => setForm({ ...form, seo_description: v })}
              placeholder="SEO meta description"
            />
          </div>

          <ImageUpload
            label="Featured Image"
            value={form.featured_image}
            onChange={(file) => setForm({ ...form, featured_image: file })}
            existingImage={isEditing ? formModal.data?.featured_image : null}
          />

          <MultiImageUpload
            label="Gallery Images"
            value={form.images}
            onChange={(files) => setForm({ ...form, images: files })}
            existingImages={isEditing ? formModal.data?.images || [] : []}
          />

          <div className="flex gap-6">
            <FormField
              type="checkbox"
              label="Featured Product"
              value={form.is_featured}
              onChange={(v) => setForm({ ...form, is_featured: v })}
            />
            <FormField
              type="checkbox"
              label="Active"
              value={form.is_active}
              onChange={(v) => setForm({ ...form, is_active: v })}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-gradient-to-r from-primary-600 to-primary-700 text-white py-2.5 rounded-lg font-medium hover:from-primary-700 hover:to-primary-800 disabled:opacity-50 transition-all"
            >
              {submitting ? "Saving..." : isEditing ? "Update Product" : "Create Product"}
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

      {/* View Modal */}
      <ProductViewModal isOpen={viewModal.isOpen} onClose={viewModal.close} product={viewModal.data} />

      <DeleteConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={deleteModal.close}
        onConfirm={handleDelete}
        submitting={deleteAction.submitting}
        itemName={deleteModal.data?.product_name}
      />
    </div>
  );
};

export default Products;
