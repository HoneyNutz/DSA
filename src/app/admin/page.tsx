"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/config";
import { hasRole } from "@/hooks/usePermissions";

interface PermissionGroup {
  id: string;
  name: string;
  description: string;
  permissions: {
    submitting_offices: string[];
    parties: string[];
    categories: string[];
  };
  created_at: string;
}

export default function AdminPanel() {
  const [groups, setGroups] = useState<PermissionGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingGroup, setEditingGroup] = useState<PermissionGroup | null>(null);

  // Check if user has admin access
  const isAdmin = hasRole("system_admin") || hasRole("group_admin");

  useEffect(() => {
    if (isAdmin) {
      fetchGroups();
    } else {
      setLoading(false);
    }
  }, [isAdmin]);

  async function fetchGroups() {
    try {
      const response = await api("/api/admin/permission-groups", { cache: "no-store" });
      if (response.ok) {
        const data = await response.json();
        setGroups(data.items || []);
      }
    } catch (error) {
      console.error("Failed to fetch permission groups:", error);
    } finally {
      setLoading(false);
    }
  }

  if (!isAdmin) {
    return (
      <main className="py-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-2xl font-semibold text-red-600">Access Denied</h1>
          <p className="mt-2 text-gray-600">You don't have permission to access the administration panel.</p>
        </div>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="py-8">
        <div className="flex items-center justify-center">
          <div className="text-gray-500">Loading...</div>
        </div>
      </main>
    );
  }

  return (
    <main className="py-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold" style={{ color: '#0a2240' }}>Administration Panel</h1>
            <p className="mt-1 text-gray-600">Manage permission groups and access controls</p>
          </div>
          <button
            onClick={() => setShowCreateForm(true)}
            className="px-4 py-2 bg-[var(--brand-primary)] text-white rounded-md hover:bg-[var(--brand-primary-600)] transition-colors"
          >
            Create Group
          </button>
        </div>

        {/* Permission Groups */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold" style={{ color: '#0a2240' }}>Permission Groups</h2>
            <p className="text-sm text-gray-600 mt-1">Groups can be granted access to DSAs based on submitting office, parties, or categories</p>
          </div>
          
          <div className="divide-y divide-gray-200">
            {groups.length === 0 ? (
              <div className="px-6 py-8 text-center text-gray-500">
                No permission groups created yet.
              </div>
            ) : (
              groups.map((group) => (
                <div key={group.id} className="px-6 py-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">{group.name}</h3>
                      {group.description && (
                        <p className="text-sm text-gray-600 mt-1">{group.description}</p>
                      )}
                      <div className="mt-3 space-y-2">
                        {group.permissions.submitting_offices.length > 0 && (
                          <div>
                            <span className="text-xs font-medium text-gray-500">SUBMITTING OFFICES:</span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {group.permissions.submitting_offices.map((office) => (
                                <span key={office} className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded">
                                  {office}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        {group.permissions.parties.length > 0 && (
                          <div>
                            <span className="text-xs font-medium text-gray-500">PARTIES:</span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {group.permissions.parties.map((party) => (
                                <span key={party} className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded">
                                  {party}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        {group.permissions.categories.length > 0 && (
                          <div>
                            <span className="text-xs font-medium text-gray-500">CATEGORIES:</span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {group.permissions.categories.map((category) => (
                                <span key={category} className="px-2 py-1 text-xs bg-purple-100 text-purple-800 rounded">
                                  {category}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="text-xs text-gray-500 mt-2">
                        Created {new Date(group.created_at).toLocaleString()}
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={() => setEditingGroup(group)}
                        className="px-3 py-1 text-sm border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={async () => {
                          if (confirm(`Delete permission group "${group.name}"?`)) {
                            try {
                              const response = await api(`/api/admin/permission-groups/${group.id}`, {
                                method: "DELETE",
                                headers: {
                                  "x-dev-email": "dev@example.com",
                                  "x-dev-sub": "dev-user",
                                  "x-dev-name": "Developer",
                                },
                              });
                              if (response.ok) {
                                fetchGroups();
                              } else {
                                alert("Failed to delete group");
                              }
                            } catch (error) {
                              console.error("Delete error:", error);
                              alert("Failed to delete group");
                            }
                          }
                        }}
                        className="px-3 py-1 text-sm text-red-600 hover:bg-red-50 rounded-md transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Create/Edit Group Modal */}
        {(showCreateForm || editingGroup) && (
          <GroupFormModal
            group={editingGroup}
            onClose={() => {
              setShowCreateForm(false);
              setEditingGroup(null);
            }}
            onSaved={() => {
              setShowCreateForm(false);
              setEditingGroup(null);
              fetchGroups();
            }}
          />
        )}
      </div>
    </main>
  );
}

interface GroupFormModalProps {
  group?: PermissionGroup | null;
  onClose: () => void;
  onSaved: () => void;
}

function GroupFormModal({ group, onClose, onSaved }: GroupFormModalProps) {
  const [formData, setFormData] = useState({
    name: group?.name || "",
    description: group?.description || "",
    submitting_offices: group?.permissions.submitting_offices || [""],
    parties: group?.permissions.parties || [""],
    categories: group?.permissions.categories || [""],
  });
  const [loading, setLoading] = useState(false);

  function updateField(field: keyof typeof formData, value: any) {
    setFormData(prev => ({ ...prev, [field]: value }));
  }

  function addArrayItem(field: "submitting_offices" | "parties" | "categories") {
    setFormData(prev => ({
      ...prev,
      [field]: [...prev[field], ""]
    }));
  }

  function updateArrayItem(field: "submitting_offices" | "parties" | "categories", index: number, value: string) {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => i === index ? value : item)
    }));
  }

  function removeArrayItem(field: "submitting_offices" | "parties" | "categories", index: number) {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formData.name.trim()) return;

    setLoading(true);
    try {
      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim() || null,
        permissions: {
          submitting_offices: formData.submitting_offices.filter(s => s.trim()),
          parties: formData.parties.filter(s => s.trim()),
          categories: formData.categories.filter(s => s.trim()),
        }
      };

      const url = group ? `/api/admin/permission-groups/${group.id}` : "/api/admin/permission-groups";
      const method = group ? "PATCH" : "POST";

      const response = await api(url, {
        method,
        headers: {
          "content-type": "application/json",
          "x-dev-email": "dev@example.com",
          "x-dev-sub": "dev-user",
          "x-dev-name": "Developer",
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        onSaved();
      } else {
        throw new Error(`Failed to ${group ? 'update' : 'create'} group`);
      }
    } catch (error) {
      console.error("Failed to save group:", error);
      alert(`Failed to ${group ? 'update' : 'create'} group`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit} className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold" style={{ color: '#0a2240' }}>
              {group ? 'Edit' : 'Create'} Permission Group
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Group Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => updateField("name", e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent transition-colors"
                placeholder="e.g., Bureau Editors"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => updateField("description", e.target.value)}
                rows={2}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent transition-colors"
                placeholder="Optional description"
              />
            </div>

            {/* Submitting Offices */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Submitting Offices</label>
              <p className="text-xs text-gray-600 mb-2">Group members can edit DSAs from these offices</p>
              {formData.submitting_offices.map((office, index) => (
                <div key={index} className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={office}
                    onChange={(e) => updateArrayItem("submitting_offices", index, e.target.value)}
                    className="flex-1 px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent transition-colors"
                    placeholder="Office name"
                  />
                  {formData.submitting_offices.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeArrayItem("submitting_offices", index)}
                      className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => addArrayItem("submitting_offices")}
                className="text-sm text-[var(--brand-primary)] hover:underline"
              >
                + Add office
              </button>
            </div>

            {/* Parties */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Parties</label>
              <p className="text-xs text-gray-600 mb-2">Group members can edit DSAs involving these parties</p>
              {formData.parties.map((party, index) => (
                <div key={index} className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={party}
                    onChange={(e) => updateArrayItem("parties", index, e.target.value)}
                    className="flex-1 px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent transition-colors"
                    placeholder="Party name"
                  />
                  {formData.parties.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeArrayItem("parties", index)}
                      className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => addArrayItem("parties")}
                className="text-sm text-[var(--brand-primary)] hover:underline"
              >
                + Add party
              </button>
            </div>

            {/* Categories */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Data Categories</label>
              <p className="text-xs text-gray-600 mb-2">Group members can edit DSAs with these data categories</p>
              {formData.categories.map((category, index) => (
                <div key={index} className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => updateArrayItem("categories", index, e.target.value)}
                    className="flex-1 px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent transition-colors"
                    placeholder="Category name"
                  />
                  {formData.categories.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeArrayItem("categories", index)}
                      className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => addArrayItem("categories")}
                className="text-sm text-[var(--brand-primary)] hover:underline"
              >
                + Add category
              </button>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-8">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !formData.name.trim()}
              className="px-4 py-2 bg-[var(--brand-primary)] text-white rounded-md hover:bg-[var(--brand-primary-600)] disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? "Saving..." : (group ? "Update" : "Create")} Group
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
