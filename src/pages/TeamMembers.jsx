// src/pages/TeamMembers.jsx
import React, { useState, useMemo } from "react";
import { Users, Eye, Edit, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { TeamMembersAPI } from "../api/teamMembers";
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
import { getInitials, formatDateTime } from "../utils/helpers";

const emptyForm = {
  name: "",
  designation: "",
  experience: "",
  description: "",
  linkedin: "",
  facebook: "",
  instagram: "",
  twitter: "",
  email: "",
  mobile: "",
  display_order: 0,
  is_active: true,
  image: null,
};

const TeamMembers = () => {
  const { data: members, loading, refetch } = useFetch(() => TeamMembersAPI.getAll(), []);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const formModal = useModal();
  const viewModal = useModal();
  const deleteModal = useModal();
  const [form, setForm] = useState(emptyForm);

  const createAction = useApiAction(TeamMembersAPI.create);
  const updateAction = useApiAction((id, data) => TeamMembersAPI.update(id, data));
  const deleteAction = useApiAction(TeamMembersAPI.delete);
  const statusAction = useApiAction(TeamMembersAPI.changeStatus);

  const filtered = useMemo(() => {
    if (!debouncedSearch) return members;
    const q = debouncedSearch.toLowerCase();
    return members.filter((m) => m.name.toLowerCase().includes(q) || (m.designation || "").toLowerCase().includes(q));
  }, [members, debouncedSearch]);

  const isEditing = !!formModal.data;

  const openAddModal = () => {
    setForm(emptyForm);
    formModal.open(null);
  };

  const openEditModal = (member) => {
    setForm({
      name: member.name,
      designation: member.designation || "",
      experience: member.experience || "",
      description: member.description || "",
      linkedin: member.linkedin || "",
      facebook: member.facebook || "",
      instagram: member.instagram || "",
      twitter: member.twitter || "",
      email: member.email || "",
      mobile: member.mobile || "",
      display_order: member.display_order || 0,
      is_active: member.is_active,
      image: null,
    });
    formModal.open(member);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Name is required");
      return;
    }

    const payload = { ...form };
    if (!payload.image) delete payload.image;

    if (isEditing) {
      await updateAction.run(formModal.data._id, payload, {
        __options: true,
        successMessage: "Team member updated successfully",
        onSuccess: () => {
          formModal.close();
          refetch();
        },
      });
    } else {
      await createAction.run(payload, {
        __options: true,
        successMessage: "Team member added successfully",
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
      successMessage: "Team member deleted successfully",
      onSuccess: () => {
        deleteModal.close();
        refetch();
      },
    });
  };

  const handleToggleStatus = async (member) => {
    await statusAction.run(member._id, {
      __options: true,
      successMessage: `Team member ${member.is_active ? "deactivated" : "activated"}`,
      onSuccess: refetch,
    });
  };

  const submitting = createAction.submitting || updateAction.submitting;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Team Members"
        subtitle="Manage the people shown on your About Us page"
        icon={Users}
        actionLabel="Add Member"
        onAction={openAddModal}
      />

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-100">
          <SearchBar value={search} onChange={setSearch} placeholder="Search by name or designation..." />
        </div>

        {loading ? (
          <LoadingSpinner label="Loading team members..." />
        ) : filtered.length === 0 ? (
          <EmptyState icon={Users} title="No team members found" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                <tr>
                  <th className="px-5 py-3 text-left">Photo</th>
                  <th className="px-5 py-3 text-left">Name</th>
                  <th className="px-5 py-3 text-left">Designation</th>
                  <th className="px-5 py-3 text-left">Order</th>
                  <th className="px-5 py-3 text-left">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((member) => (
                  <tr key={member._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3">
                      {member.image ? (
                        <img src={getImageUrl(member.image)} alt={member.name} className="w-10 h-10 rounded-full object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 text-xs font-semibold">
                          {getInitials(member.name)}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3 font-medium text-gray-900">{member.name}</td>
                    <td className="px-5 py-3 text-gray-500">{member.designation || "—"}</td>
                    <td className="px-5 py-3 text-gray-500">{member.display_order}</td>
                    <td className="px-5 py-3">
                      <button onClick={() => handleToggleStatus(member)}>
                        <StatusBadge isActive={member.is_active} />
                      </button>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => viewModal.open(member)}
                          title="View"
                          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openEditModal(member)}
                          title="Edit"
                          className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteModal.open(member)}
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
        title={isEditing ? "Edit Team Member" : "Add Team Member"}
        maxWidth="max-w-xl"
        disabled={submitting}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="Name"
              value={form.name}
              onChange={(v) => setForm({ ...form, name: v })}
              placeholder="e.g. Rajesh Patel"
              required
            />
            <FormField
              label="Designation"
              value={form.designation}
              onChange={(v) => setForm({ ...form, designation: v })}
              placeholder="e.g. Managing Director"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="Experience"
              value={form.experience}
              onChange={(v) => setForm({ ...form, experience: v })}
              placeholder="e.g. 20+ years"
            />
            <FormField
              label="Display Order"
              type="number"
              value={form.display_order}
              onChange={(v) => setForm({ ...form, display_order: Number(v) })}
              placeholder="0"
            />
          </div>

          <FormField
            label="Description"
            type="textarea"
            value={form.description}
            onChange={(v) => setForm({ ...form, description: v })}
            placeholder="Short bio"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="Email"
              type="email"
              value={form.email}
              onChange={(v) => setForm({ ...form, email: v })}
              placeholder="email@company.com"
            />
            <FormField
              label="Mobile"
              type="tel"
              value={form.mobile}
              onChange={(v) => setForm({ ...form, mobile: v })}
              placeholder="+91XXXXXXXXXX"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="LinkedIn"
              type="url"
              value={form.linkedin}
              onChange={(v) => setForm({ ...form, linkedin: v })}
              placeholder="https://linkedin.com/in/..."
            />
            <FormField
              label="Facebook"
              type="url"
              value={form.facebook}
              onChange={(v) => setForm({ ...form, facebook: v })}
              placeholder="https://facebook.com/..."
            />
            <FormField
              label="Instagram"
              type="url"
              value={form.instagram}
              onChange={(v) => setForm({ ...form, instagram: v })}
              placeholder="https://instagram.com/..."
            />
            <FormField
              label="Twitter"
              type="url"
              value={form.twitter}
              onChange={(v) => setForm({ ...form, twitter: v })}
              placeholder="https://twitter.com/..."
            />
          </div>

          <ImageUpload
            label="Photo"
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
              {submitting ? "Saving..." : isEditing ? "Update Member" : "Add Member"}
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
        title="Team Member Details"
        data={viewModal.data}
        showStatus
        maxWidth="max-w-xl"
        image={
          viewModal.data?.image ? (
            <img
              src={getImageUrl(viewModal.data.image)}
              alt={viewModal.data.name}
              className="w-16 h-16 rounded-full object-cover border border-gray-100"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 text-lg font-semibold">
              {getInitials(viewModal.data?.name || "")}
            </div>
          )
        }
        fields={[
          { label: "Name", key: "name" },
          { label: "Designation", key: "designation" },
          { label: "Experience", key: "experience" },
          { label: "Display Order", key: "display_order" },
          { label: "Email", key: "email" },
          { label: "Mobile", key: "mobile" },
          { label: "Description", key: "description", fullWidth: true },
          {
            label: "Social Links",
            fullWidth: true,
            render: (d) => {
              const links = [
                { label: "LinkedIn", value: d.linkedin },
                { label: "Facebook", value: d.facebook },
                { label: "Instagram", value: d.instagram },
                { label: "Twitter", value: d.twitter },
              ].filter((l) => l.value);
              return links.length > 0 ? (
                <div className="flex flex-wrap gap-3">
                  {links.map((l) => (
                    <a
                      key={l.label}
                      href={l.value}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-600 hover:underline text-sm"
                    >
                      {l.label}
                    </a>
                  ))}
                </div>
              ) : "—";
            },
          },
          { label: "Created", render: (d) => formatDateTime(d.createdAt) },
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

export default TeamMembers;
