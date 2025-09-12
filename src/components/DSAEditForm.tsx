"use client";

import { useState } from "react";
import { API_URL } from "@/lib/config";
import type { DSAWithLatestOut } from "@/types/dsa";

interface DSAEditFormProps {
  dsa: DSAWithLatestOut;
  onCancel: () => void;
  onSaved: () => void;
}

const DSA_STATUSES = [
  "draft",
  "active", 
  "pending_approval",
  "under_review",
  "suspended",
  "closed",
  "terminated",
  "expired"
] as const;

export default function DSAEditForm({ dsa, onCancel, onSaved }: DSAEditFormProps) {
  const [formData, setFormData] = useState({
    title: dsa.title,
    summary: dsa.summary || "",
    submitting_office: dsa.submitting_office || "",
    dsa_type: dsa.dsa_type || "",
    status: dsa.status,
    // Contact information (non-versioned)
    primary_contact_name: "",
    primary_contact_email: "",
    primary_contact_phone: "",
    secondary_contact_name: "",
    secondary_contact_email: "",
    secondary_contact_phone: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const devHeaders = {
    "x-dev-email": "dev@example.com",
    "x-dev-sub": "dev-user", 
    "x-dev-name": "Developer",
    "content-type": "application/json",
  };

  function updateField(field: keyof typeof formData, value: string) {
    setFormData(prev => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Update non-versioned fields only
      const updateData = {
        title: formData.title.trim(),
        summary: formData.summary.trim() || undefined,
        submitting_office: formData.submitting_office.trim() || undefined,
        dsa_type: formData.dsa_type.trim() || undefined,
        status: formData.status,
        contacts: {
          primary: {
            name: formData.primary_contact_name.trim() || undefined,
            email: formData.primary_contact_email.trim() || undefined,
            phone: formData.primary_contact_phone.trim() || undefined,
          },
          secondary: {
            name: formData.secondary_contact_name.trim() || undefined,
            email: formData.secondary_contact_email.trim() || undefined,
            phone: formData.secondary_contact_phone.trim() || undefined,
          }
        }
      };

      const res = await fetch(`${API_URL}/api/dsas/${dsa.id}`, {
        method: "PATCH",
        headers: devHeaders,
        body: JSON.stringify(updateData),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Update failed (${res.status}): ${text}`);
      }

      onSaved();
    } catch (err: any) {
      setError(err?.message ?? "Update failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold">Edit DSA</h3>
        <div className="text-sm text-tertiary">
          Non-versioned changes only
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-secondary mb-2">
              Title <span className="text-error">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => updateField("title", e.target.value)}
              className="w-full"
            />
          </div>
          
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-secondary mb-2">Summary</label>
            <textarea
              value={formData.summary}
              onChange={(e) => updateField("summary", e.target.value)}
              rows={3}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-secondary mb-2">Submitting Office</label>
            <input
              type="text"
              value={formData.submitting_office}
              onChange={(e) => updateField("submitting_office", e.target.value)}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-secondary mb-2">DSA Type</label>
            <select
              value={formData.dsa_type}
              onChange={(e) => updateField("dsa_type", e.target.value)}
              className="w-full"
            >
              <option value="">Select type</option>
              <option value="Bilateral">Bilateral</option>
              <option value="Multilateral">Multilateral</option>
              <option value="Internal">Internal</option>
              <option value="Commercial">Commercial</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-secondary mb-2">Status</label>
            <select
              value={formData.status}
              onChange={(e) => updateField("status", e.target.value)}
              className="w-full"
            >
              {DSA_STATUSES.map(status => (
                <option key={status} value={status}>
                  {status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Contact Information */}
        <div className="border-t pt-6">
          <h4 className="text-md font-medium text-primary mb-4">Contact Information</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h5 className="text-sm font-medium text-secondary mb-3">Primary Contact</h5>
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Name"
                  value={formData.primary_contact_name}
                  onChange={(e) => updateField("primary_contact_name", e.target.value)}
                  className="w-full"
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={formData.primary_contact_email}
                  onChange={(e) => updateField("primary_contact_email", e.target.value)}
                  className="w-full"
                />
                <input
                  type="tel"
                  placeholder="Phone"
                  value={formData.primary_contact_phone}
                  onChange={(e) => updateField("primary_contact_phone", e.target.value)}
                  className="w-full"
                />
              </div>
            </div>
            
            <div>
              <h5 className="text-sm font-medium text-secondary mb-3">Secondary Contact</h5>
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Name"
                  value={formData.secondary_contact_name}
                  onChange={(e) => updateField("secondary_contact_name", e.target.value)}
                  className="w-full"
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={formData.secondary_contact_email}
                  onChange={(e) => updateField("secondary_contact_email", e.target.value)}
                  className="w-full"
                />
                <input
                  type="tel"
                  placeholder="Phone"
                  value={formData.secondary_contact_phone}
                  onChange={(e) => updateField("secondary_contact_phone", e.target.value)}
                  className="w-full"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-error/10 border border-error/20 rounded-lg p-4">
            <div className="text-sm text-error">{error}</div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t">
          <button
            type="button"
            onClick={onCancel}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading || !formData.title.trim()}
            className="btn-primary"
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
