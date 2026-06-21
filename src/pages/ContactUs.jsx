// src/pages/ContactUs.jsx
import React, { useState, useMemo } from "react";
import { Mail, Eye, Trash2 } from "lucide-react";

import { ContactUsAPI } from "../api/contactUs";
import { useFetch, useApiAction, useModal, useDebounce } from "../hooks";
import {
  PageHeader,
  SearchBar,
  StatusBadge,
  LoadingSpinner,
  EmptyState,
  Modal,
  FormField,
} from "../components/common";
import { DeleteConfirmationModal } from "../components/modals";
import { formatDateTime } from "../utils/helpers";
import { CONTACT_STATUS } from "../utils/constants";

const ContactUs = () => {
  const { data: contacts, loading, refetch } = useFetch(() => ContactUsAPI.getAll(), []);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const viewModal = useModal();
  const deleteModal = useModal();

  const statusAction = useApiAction((id, status) => ContactUsAPI.changeStatus(id, status));
  const deleteAction = useApiAction(ContactUsAPI.delete);

  const filtered = useMemo(() => {
    let list = contacts;
    if (statusFilter) list = list.filter((c) => c.status === statusFilter);
    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase();
      list = list.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.email.toLowerCase().includes(q) ||
          (item.subject || "").toLowerCase().includes(q)
      );
    }
    return list;
  }, [contacts, debouncedSearch, statusFilter]);

  const handleStatusChange = async (contact, status) => {
    await statusAction.run(contact._id, status, {
      __options: true,
      successMessage: "Status updated successfully",
      onSuccess: () => {
        refetch();
        if (viewModal.data?._id === contact._id) {
          viewModal.open({ ...contact, status });
        }
      },
    });
  };

  const handleDelete = async () => {
    await deleteAction.run(deleteModal.data._id, {
      __options: true,
      successMessage: "Enquiry deleted successfully",
      onSuccess: () => {
        deleteModal.close();
        refetch();
      },
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Contact Enquiries" subtitle="Messages submitted via the Contact Us form" icon={Mail} />

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <SearchBar value={search} onChange={setSearch} placeholder="Search by name, email, or subject..." />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="">All Statuses</option>
            {CONTACT_STATUS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading enquiries..." />
        ) : filtered.length === 0 ? (
          <EmptyState icon={Mail} title="No contact enquiries found" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                <tr>
                  <th className="px-5 py-3 text-left">Name</th>
                  <th className="px-5 py-3 text-left">Subject</th>
                  <th className="px-5 py-3 text-left">Country</th>
                  <th className="px-5 py-3 text-left">Status</th>
                  <th className="px-5 py-3 text-left">Received</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((contact) => (
                  <tr key={contact._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3">
                      <p className="font-medium text-gray-900">{contact.name}</p>
                      <p className="text-xs text-gray-400">{contact.email}</p>
                    </td>
                    <td className="px-5 py-3 text-gray-600 max-w-xs truncate">{contact.subject || "—"}</td>
                    <td className="px-5 py-3 text-gray-500">{contact.country || "—"}</td>
                    <td className="px-5 py-3">
                      <StatusBadge status={contact.status} />
                    </td>
                    <td className="px-5 py-3 text-gray-500">{formatDateTime(contact.createdAt)}</td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => viewModal.open(contact)}
                          title="View"
                          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteModal.open(contact)}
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

      <Modal isOpen={viewModal.isOpen} onClose={viewModal.close} title="Contact Enquiry Details" maxWidth="max-w-lg">
        {viewModal.data && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-400 text-xs uppercase mb-0.5">Name</p>
                <p className="font-medium text-gray-900">{viewModal.data.name}</p>
              </div>
              <div>
                <p className="text-gray-400 text-xs uppercase mb-0.5">Company</p>
                <p className="text-gray-700">{viewModal.data.company_name || "—"}</p>
              </div>
              <div>
                <p className="text-gray-400 text-xs uppercase mb-0.5">Email</p>
                <p className="text-gray-700">{viewModal.data.email}</p>
              </div>
              <div>
                <p className="text-gray-400 text-xs uppercase mb-0.5">Mobile</p>
                <p className="text-gray-700">{viewModal.data.mobile || "—"}</p>
              </div>
              <div>
                <p className="text-gray-400 text-xs uppercase mb-0.5">Country</p>
                <p className="text-gray-700">{viewModal.data.country || "—"}</p>
              </div>
              <div>
                <p className="text-gray-400 text-xs uppercase mb-0.5">Subject</p>
                <p className="text-gray-700">{viewModal.data.subject || "—"}</p>
              </div>
            </div>

            <div>
              <p className="text-gray-400 text-xs uppercase mb-0.5">Message</p>
              <p className="text-gray-700 bg-gray-50 rounded-lg p-3 text-sm">{viewModal.data.message}</p>
            </div>

            <FormField
              label="Update Status"
              type="select"
              value={viewModal.data.status}
              onChange={(v) => handleStatusChange(viewModal.data, v)}
              options={CONTACT_STATUS}
              disabled={statusAction.submitting}
            />
          </div>
        )}
      </Modal>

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

export default ContactUs;
