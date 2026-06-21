// src/pages/Blogs.jsx
import React, { useState, useMemo } from "react";
import { FileText, Eye, Edit, Trash2, Star } from "lucide-react";
import toast from "react-hot-toast";

import { BlogsAPI } from "../api/blogs";
import { BlogCategoriesAPI } from "../api/blogCategories";
import { useFetch, useApiAction, useModal, useDebounce } from "../hooks";
import {
  PageHeader,
  SearchBar,
  StatusBadge,
  LoadingSpinner,
  EmptyState,
  ImageUpload,
  TagsInput,
  Modal,
  FormField,
  DetailViewModal,
} from "../components/common";
import { DeleteConfirmationModal } from "../components/modals";
import { getImageUrl } from "../utils/imageUrl";
import { formatDate, formatDateTime } from "../utils/helpers";

const emptyForm = {
  blog_category_id: "",
  title: "",
  short_description: "",
  content: "",
  tags: [],
  seo_title: "",
  seo_description: "",
  is_featured: false,
  is_active: true,
  thumbnail: null,
};

const Blogs = () => {
  const { data: blogs, loading, refetch } = useFetch(() => BlogsAPI.getAll(), []);
  const { data: categories } = useFetch(() => BlogCategoriesAPI.getAll(), []);

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const formModal = useModal();
  const viewModal = useModal();
  const deleteModal = useModal();
  const [form, setForm] = useState(emptyForm);

  const createAction = useApiAction(BlogsAPI.create);
  const updateAction = useApiAction((id, data) => BlogsAPI.update(id, data));
  const deleteAction = useApiAction(BlogsAPI.delete);
  const statusAction = useApiAction(BlogsAPI.changeStatus);

  const categoryOptions = useMemo(
    () => categories.map((c) => ({ value: c._id, label: c.category_name })),
    [categories]
  );

  const filtered = useMemo(() => {
    if (!debouncedSearch) return blogs;
    const q = debouncedSearch.toLowerCase();
    return blogs.filter((b) => b.title.toLowerCase().includes(q));
  }, [blogs, debouncedSearch]);

  const isEditing = !!formModal.data;

  const openAddModal = () => {
    setForm(emptyForm);
    formModal.open(null);
  };

  const openEditModal = (blog) => {
    setForm({
      blog_category_id: blog.blog_category_id?._id || blog.blog_category_id || "",
      title: blog.title,
      short_description: blog.short_description || "",
      content: blog.content || "",
      tags: blog.tags || [],
      seo_title: blog.seo_title || "",
      seo_description: blog.seo_description || "",
      is_featured: blog.is_featured,
      is_active: blog.is_active,
      thumbnail: null,
    });
    formModal.open(blog);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error("Title is required");
      return;
    }
    if (!form.blog_category_id) {
      toast.error("Please select a blog category");
      return;
    }

    const payload = { ...form };
    if (!payload.thumbnail) delete payload.thumbnail;

    if (isEditing) {
      await updateAction.run(formModal.data._id, payload, {
        __options: true,
        successMessage: "Blog updated successfully",
        onSuccess: () => {
          formModal.close();
          refetch();
        },
      });
    } else {
      await createAction.run(payload, {
        __options: true,
        successMessage: "Blog created successfully",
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
      successMessage: "Blog deleted successfully",
      onSuccess: () => {
        deleteModal.close();
        refetch();
      },
    });
  };

  const handleToggleStatus = async (blog) => {
    await statusAction.run(blog._id, {
      __options: true,
      successMessage: `Blog ${blog.is_active ? "deactivated" : "activated"}`,
      onSuccess: refetch,
    });
  };

  const submitting = createAction.submitting || updateAction.submitting;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Blogs"
        subtitle="Publish articles and industry news"
        icon={FileText}
        actionLabel="Add Blog"
        onAction={openAddModal}
      />

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-100">
          <SearchBar value={search} onChange={setSearch} placeholder="Search blog titles..." />
        </div>

        {loading ? (
          <LoadingSpinner label="Loading blogs..." />
        ) : filtered.length === 0 ? (
          <EmptyState icon={FileText} title="No blogs found" subtitle="Publish your first article" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                <tr>
                  <th className="px-5 py-3 text-left">Thumbnail</th>
                  <th className="px-5 py-3 text-left">Title</th>
                  <th className="px-5 py-3 text-left">Category</th>
                  <th className="px-5 py-3 text-left">Featured</th>
                  <th className="px-5 py-3 text-left">Status</th>
                  <th className="px-5 py-3 text-left">Created</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((blog) => (
                  <tr key={blog._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3">
                      {blog.thumbnail ? (
                        <img src={getImageUrl(blog.thumbnail)} alt={blog.title} className="w-10 h-10 rounded-lg object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
                          <FileText className="w-4 h-4 text-gray-300" />
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3 font-medium text-gray-900 max-w-xs truncate">{blog.title}</td>
                    <td className="px-5 py-3 text-gray-500">{blog.blog_category_id?.category_name || "—"}</td>
                    <td className="px-5 py-3">
                      {blog.is_featured && <Star className="w-4 h-4 text-accent-500 fill-accent-500" />}
                    </td>
                    <td className="px-5 py-3">
                      <button onClick={() => handleToggleStatus(blog)}>
                        <StatusBadge isActive={blog.is_active} />
                      </button>
                    </td>
                    <td className="px-5 py-3 text-gray-500">{formatDate(blog.createdAt)}</td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => viewModal.open(blog)}
                          title="View"
                          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openEditModal(blog)}
                          title="Edit"
                          className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteModal.open(blog)}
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
        title={isEditing ? "Edit Blog" : "Add Blog"}
        maxWidth="max-w-2xl"
        disabled={submitting}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField
            label="Blog Category"
            type="select"
            value={form.blog_category_id}
            onChange={(v) => setForm({ ...form, blog_category_id: v })}
            options={categoryOptions}
            placeholder="Select a category"
            required
          />
          <FormField
            label="Title"
            value={form.title}
            onChange={(v) => setForm({ ...form, title: v })}
            placeholder="e.g. Global Peanut Market Trends 2026"
            required
          />
          <FormField
            label="Short Description"
            type="textarea"
            value={form.short_description}
            onChange={(v) => setForm({ ...form, short_description: v })}
            placeholder="Brief summary shown in blog listings"
            rows={2}
          />
          <FormField
            label="Content"
            type="textarea"
            value={form.content}
            onChange={(v) => setForm({ ...form, content: v })}
            placeholder="Full blog content (HTML supported)"
            rows={6}
          />
          <TagsInput
            label="Tags"
            value={form.tags}
            onChange={(v) => setForm({ ...form, tags: v })}
            placeholder="e.g. export — press Enter"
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
            label="Thumbnail"
            value={form.thumbnail}
            onChange={(file) => setForm({ ...form, thumbnail: file })}
            existingImage={isEditing ? formModal.data?.thumbnail : null}
          />
          <div className="flex gap-6">
            <FormField
              type="checkbox"
              label="Featured Post"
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
              {submitting ? "Saving..." : isEditing ? "Update Blog" : "Publish Blog"}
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
        title="Blog Details"
        data={viewModal.data}
        showStatus
        maxWidth="max-w-2xl"
        image={
          viewModal.data?.thumbnail ? (
            <img
              src={getImageUrl(viewModal.data.thumbnail)}
              alt={viewModal.data.title}
              className="w-20 h-20 rounded-lg object-cover border border-gray-100"
            />
          ) : (
            <div className="w-20 h-20 rounded-lg bg-gray-100 flex items-center justify-center">
              <FileText className="w-7 h-7 text-gray-300" />
            </div>
          )
        }
        fields={[
          { label: "Title", key: "title", fullWidth: true },
          { label: "Category", render: (d) => d.blog_category_id?.category_name || "—" },
          {
            label: "Featured",
            render: (d) =>
              d.is_featured ? (
                <span className="inline-flex items-center gap-1 text-accent-700">
                  <Star className="w-3.5 h-3.5 fill-accent-700" /> Yes
                </span>
              ) : (
                "No"
              ),
          },
          { label: "Short Description", key: "short_description", fullWidth: true },
          {
            label: "Content",
            fullWidth: true,
            render: (d) => <p className="bg-gray-50 rounded-lg p-3 whitespace-pre-line">{d.content || "—"}</p>,
          },
          {
            label: "Tags",
            fullWidth: true,
            render: (d) =>
              d.tags?.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {d.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 bg-primary-50 text-primary-700 border border-primary-200 rounded-full text-xs font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              ) : (
                "—"
              ),
          },
          { label: "SEO Title", key: "seo_title" },
          { label: "SEO Description", key: "seo_description" },
          { label: "Created", render: (d) => formatDateTime(d.createdAt) },
        ]}
      />

      <DeleteConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={deleteModal.close}
        onConfirm={handleDelete}
        submitting={deleteAction.submitting}
        itemName={deleteModal.data?.title}
      />
    </div>
  );
};

export default Blogs;
