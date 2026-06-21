// src/pages/AdminUsers.jsx
import React, { useState, useMemo } from "react";
import { ShieldCheck, Eye, Edit, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { AdminAPI } from "../api/admin";
import { useFetch, useApiAction, useModal, useDebounce } from "../hooks";
import {
  PageHeader,
  SearchBar,
  StatusBadge,
  LoadingSpinner,
  EmptyState,
  Modal,
  FormField,
  DetailViewModal,
} from "../components/common";
import { DeleteConfirmationModal } from "../components/modals";
import { formatDate, formatDateTime, getInitials } from "../utils/helpers";
import { useAuth } from "../contexts/AuthContext";

const emptyForm = { name: "", email: "", password: "", mobile: "", isActive: true };

const AdminUsers = () => {
  const { admin: currentAdmin } = useAuth();
  const { data: admins, loading, refetch } = useFetch(() => AdminAPI.getAll(), []);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const formModal = useModal();
  const viewModal = useModal();
  const deleteModal = useModal();
  const [form, setForm] = useState(emptyForm);

  const createAction = useApiAction(AdminAPI.add);
  const updateAction = useApiAction((id, data) => AdminAPI.update(id, data));
  const deleteAction = useApiAction(AdminAPI.delete);

  const filtered = useMemo(() => {
    if (!debouncedSearch) return admins;
    const q = debouncedSearch.toLowerCase();
    return admins.filter((a) => a.name.toLowerCase().includes(q) || a.email.toLowerCase().includes(q));
  }, [admins, debouncedSearch]);

  const isEditing = !!formModal.data;

  const openAddModal = () => {
    setForm(emptyForm);
    formModal.open(null);
  };

  const openEditModal = (adminUser) => {
    setForm({
      name: adminUser.name,
      email: adminUser.email,
      password: "",
      mobile: adminUser.mobile || "",
      isActive: adminUser.isActive,
    });
    formModal.open(adminUser);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      toast.error("Name and email are required");
      return;
    }
    if (!isEditing && form.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    if (isEditing) {
      const payload = { name: form.name, email: form.email, mobile: form.mobile, isActive: form.isActive };
      if (form.password) payload.password = form.password;

      await updateAction.run(formModal.data._id, payload, {
        __options: true,
        successMessage: "Admin updated successfully",
        onSuccess: () => {
          formModal.close();
          refetch();
        },
      });
    } else {
      await createAction.run(
        { name: form.name, email: form.email, password: form.password, mobile: form.mobile },
        {
          __options: true,
          successMessage: "Admin added. Welcome email sent with login credentials.",
          onSuccess: () => {
            formModal.close();
            refetch();
          },
        }
      );
    }
  };

  const handleDelete = async () => {
    if (deleteModal.data._id === currentAdmin?._id) {
      toast.error("You cannot delete your own account");
      deleteModal.close();
      return;
    }
    await deleteAction.run(deleteModal.data._id, {
      __options: true,
      successMessage: "Admin deleted successfully",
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
        title="Admin Users"
        subtitle="Manage who has access to this admin panel"
        icon={ShieldCheck}
        actionLabel="Add Admin"
        onAction={openAddModal}
      />

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-100">
          <SearchBar value={search} onChange={setSearch} placeholder="Search by name or email..." />
        </div>

        {loading ? (
          <LoadingSpinner label="Loading admins..." />
        ) : filtered.length === 0 ? (
          <EmptyState icon={ShieldCheck} title="No admins found" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                <tr>
                  <th className="px-5 py-3 text-left">Admin</th>
                  <th className="px-5 py-3 text-left">Email</th>
                  <th className="px-5 py-3 text-left">Mobile</th>
                  <th className="px-5 py-3 text-left">Status</th>
                  <th className="px-5 py-3 text-left">Created</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((adminUser) => (
                  <tr key={adminUser._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary-600 to-primary-700 flex items-center justify-center text-white text-xs font-semibold shrink-0">
                          {getInitials(adminUser.name)}
                        </div>
                        <p className="font-medium text-gray-900">
                          {adminUser.name}
                          {adminUser._id === currentAdmin?._id && (
                            <span className="ml-1.5 text-[10px] text-primary-600 font-normal">(You)</span>
                          )}
                        </p>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-gray-500">{adminUser.email}</td>
                    <td className="px-5 py-3 text-gray-500">{adminUser.mobile || "—"}</td>
                    <td className="px-5 py-3">
                      <StatusBadge isActive={adminUser.isActive} />
                    </td>
                    <td className="px-5 py-3 text-gray-500">{formatDate(adminUser.createdAt)}</td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => viewModal.open(adminUser)}
                          title="View"
                          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openEditModal(adminUser)}
                          title="Edit"
                          className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteModal.open(adminUser)}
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
        title={isEditing ? "Edit Admin" : "Add Admin"}
        disabled={submitting}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField
            label="Name"
            value={form.name}
            onChange={(v) => setForm({ ...form, name: v })}
            placeholder="e.g. Rajesh Patel"
            required
          />
          <FormField
            label="Email"
            type="email"
            value={form.email}
            onChange={(v) => setForm({ ...form, email: v })}
            placeholder="admin@seedsgrains.com"
            required
          />
          <FormField
            label={isEditing ? "New Password (leave blank to keep current)" : "Password"}
            type="password"
            value={form.password}
            onChange={(v) => setForm({ ...form, password: v })}
            placeholder="Minimum 6 characters"
            required={!isEditing}
          />
          <FormField
            label="Mobile"
            type="tel"
            value={form.mobile}
            onChange={(v) => setForm({ ...form, mobile: v })}
            placeholder="9876543210"
          />
          {isEditing && (
            <FormField
              type="checkbox"
              label="Active"
              value={form.isActive}
              onChange={(v) => setForm({ ...form, isActive: v })}
            />
          )}

          {!isEditing && (
            <p className="text-xs text-gray-400 bg-gray-50 rounded-lg p-3">
              A welcome email with these login credentials will be sent to the admin's email address.
            </p>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-gradient-to-r from-primary-600 to-primary-700 text-white py-2.5 rounded-lg font-medium hover:from-primary-700 hover:to-primary-800 disabled:opacity-50 transition-all"
            >
              {submitting ? "Saving..." : isEditing ? "Update Admin" : "Add Admin"}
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
        title="Admin User Details"
        data={viewModal.data}
        showStatus
        image={
          <div className="w-16 h-16 rounded-full bg-gradient-to-r from-primary-600 to-primary-700 flex items-center justify-center text-white text-xl font-bold shrink-0">
            {getInitials(viewModal.data?.name || "")}
          </div>
        }
        fields={[
          {
            label: "Name",
            fullWidth: true,
            render: (d) => (
              <span>
                {d.name}
                {d._id === currentAdmin?._id && (
                  <span className="ml-2 text-[11px] text-primary-600 font-normal">(You)</span>
                )}
              </span>
            ),
          },
          { label: "Email", key: "email" },
          { label: "Mobile", render: (d) => d.mobile || "—" },
          { label: "Created", render: (d) => formatDateTime(d.createdAt) },
          { label: "Last Updated", render: (d) => formatDateTime(d.updatedAt) },
        ]}
      />

      <DeleteConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={deleteModal.close}
        onConfirm={handleDelete}
        submitting={deleteAction.submitting}
        itemName={deleteModal.data?.name}
      />
    </div>
  );
};

export default AdminUsers;
