"use client";

import { useState } from "react";
import { API_URL } from "@/lib/config";
import { getDevUserConfig } from "@/lib/devConfig";
import type { DSAContent } from "@/types/dsa";

interface ModernSubmitFormProps {
  onCreated: (id: string, content: DSAContent) => void;
}

export default function ModernSubmitForm({ onCreated }: ModernSubmitFormProps) {
  const [formData, setFormData] = useState({
    title: "",
    summary: "",
    submitting_office: "",
    dsa_type: "",
    status: "draft" as const,
    parties: [""],
    purpose: "",
    data_categories: [""],
    retention_period: "",
    security_requirements: "",
    compliance_notes: "",
    owners: [""],
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const devConfig = getDevUserConfig();
  const devHeaders = {
    "x-dev-email": devConfig.email,
    "x-dev-sub": devConfig.sub,
    "x-dev-name": devConfig.name,
    "content-type": "application/json",
  };

  function updateField(field: keyof typeof formData, value: any) {
    setFormData(prev => ({ ...prev, [field]: value }));
  }

  function addArrayItem(field: "parties" | "data_categories" | "owners") {
    setFormData(prev => ({
      ...prev,
      [field]: [...prev[field], ""]
    }));
  }

  function updateArrayItem(field: "parties" | "data_categories" | "owners", index: number, value: string) {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => i === index ? value : item)
    }));
  }

  function removeArrayItem(field: "parties" | "data_categories" | "owners", index: number) {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    console.log('Form submitted! Current form data:', formData);
    
    if (!formData.title.trim()) {
      console.log('Form submission blocked: title is empty');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const content: DSAContent = {
        purpose: formData.purpose || undefined,
        data_categories: formData.data_categories.filter(c => c.trim()),
        retention_period: formData.retention_period || undefined,
        security_requirements: formData.security_requirements || undefined,
        compliance_notes: formData.compliance_notes || undefined,
        parties: formData.parties.filter(p => p.trim()),
      } as any;

      const payload = {
        title: formData.title.trim(),
        summary: formData.summary || undefined,
        submitting_office: formData.submitting_office || undefined,
        dsa_type: formData.dsa_type || undefined,
        status: formData.status,
        owners: formData.owners.filter(o => o.trim()),
        initial_version: {
          content_json: content,
          changelog: "Initial submission",
        },
      };

      console.log('Submitting DSA payload:', JSON.stringify(payload, null, 2));
      console.log('Content object:', JSON.stringify(content, null, 2));

      console.log('Making request to:', `${API_URL}/api/dsas`);
      console.log('Request headers:', devHeaders);
      
      const res = await fetch(`${API_URL}/api/dsas`, {
        method: "POST",
        headers: devHeaders,
        body: JSON.stringify(payload),
      });

      console.log('Response status:', res.status, res.statusText);
      
      if (!res.ok) {
        const text = await res.text();
        console.error('Backend error response:', text);
        throw new Error(`Submit failed (${res.status}): ${text}`);
      }

      const result = await res.json();
      console.log('Backend success response:', result);
      
      // Reset form after successful submission
      setFormData({
        title: "",
        summary: "",
        submitting_office: "",
        dsa_type: "",
        status: "draft" as const,
        parties: [""],
        purpose: "",
        data_categories: [""],
        retention_period: "",
        security_requirements: "",
        compliance_notes: "",
        owners: [""],
      });
      
      onCreated(result.id, content);
    } catch (err: any) {
      setError(err?.message ?? "Submission failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Basic Information */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-6">Basic Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-secondary mb-2">
              Title <span className="text-error">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => updateField("title", e.target.value)}
              placeholder="Enter DSA title"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-secondary mb-2">Summary</label>
            <textarea
              value={formData.summary}
              onChange={(e) => updateField("summary", e.target.value)}
              rows={3}
              placeholder="Brief description of the agreement"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-secondary mb-2">Submitting Office</label>
            <input
              type="text"
              value={formData.submitting_office}
              onChange={(e) => updateField("submitting_office", e.target.value)}
              placeholder="e.g., Bureau of Consular Affairs"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-secondary mb-2">DSA Type</label>
            <select
              value={formData.dsa_type}
              onChange={(e) => updateField("dsa_type", e.target.value)}
            >
              <option value="">Select type</option>
              <option value="Bilateral">Bilateral</option>
              <option value="Multilateral">Multilateral</option>
              <option value="Internal">Internal</option>
              <option value="Commercial">Commercial</option>
            </select>
          </div>
        </div>
      </div>

      {/* Agreement Details */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-6">Agreement Details</h3>
        
        {/* Parties */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-secondary mb-3">Parties Involved</label>
          {formData.parties.map((party, index) => (
            <div key={index} className="flex gap-2 mb-2">
              <input
                type="text"
                value={party}
                onChange={(e) => updateArrayItem("parties", index, e.target.value)}
                className="flex-1"
                placeholder={`Party ${index + 1}`}
              />
              {formData.parties.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeArrayItem("parties", index)}
                  className="px-3 py-2 text-error hover:bg-error/10 rounded-lg transition-colors"
                >
                  Remove
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() => addArrayItem("parties")}
            className="text-sm link-brand"
          >
            + Add another party
          </button>
        </div>

        {/* Purpose */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-secondary mb-2">Purpose</label>
          <textarea
            value={formData.purpose}
            onChange={(e) => updateField("purpose", e.target.value)}
            rows={3}
            placeholder="Describe the purpose and scope of data sharing"
          />
        </div>

        {/* Data Categories */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-secondary mb-3">Data Categories</label>
          {formData.data_categories.map((category, index) => (
            <div key={index} className="flex gap-2 mb-2">
              <input
                type="text"
                value={category}
                onChange={(e) => updateArrayItem("data_categories", index, e.target.value)}
                className="flex-1"
                placeholder={`Data category ${index + 1}`}
              />
              {formData.data_categories.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeArrayItem("data_categories", index)}
                  className="px-3 py-2 text-error hover:bg-error/10 rounded-lg transition-colors"
                >
                  Remove
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() => addArrayItem("data_categories")}
            className="text-sm link-brand"
          >
            + Add data category
          </button>
        </div>

        {/* Owners & Access */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-secondary mb-3">Owners & Access</label>
          <p className="text-sm text-tertiary mb-3">Add email addresses of people who should have edit access to this DSA</p>
          {formData.owners.map((owner, index) => (
            <div key={index} className="flex gap-2 mb-2">
              <input
                type="email"
                value={owner}
                onChange={(e) => updateArrayItem("owners", index, e.target.value)}
                className="flex-1"
                placeholder={`owner${index + 1}@example.com`}
              />
              {formData.owners.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeArrayItem("owners", index)}
                  className="px-3 py-2 text-error hover:bg-error/10 rounded-lg transition-colors"
                >
                  Remove
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() => addArrayItem("owners")}
            className="text-sm link-brand"
          >
            + Add owner
          </button>
        </div>
      </div>

      {/* Compliance & Security */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-6">Compliance & Security</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-secondary mb-2">Retention Period</label>
            <input
              type="text"
              value={formData.retention_period}
              onChange={(e) => updateField("retention_period", e.target.value)}
              placeholder="e.g., 7 years, indefinite"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-secondary mb-2">Status</label>
            <select
              value={formData.status}
              onChange={(e) => updateField("status", e.target.value)}
            >
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="expired">Expired</option>
              <option value="terminated">Terminated</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-secondary mb-2">Security Requirements</label>
            <textarea
              value={formData.security_requirements}
              onChange={(e) => updateField("security_requirements", e.target.value)}
              rows={3}
              placeholder="Describe security measures and requirements"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-secondary mb-2">Compliance Notes</label>
            <textarea
              value={formData.compliance_notes}
              onChange={(e) => updateField("compliance_notes", e.target.value)}
              rows={3}
              placeholder="Additional compliance information"
            />
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-error/10 border border-error/20 rounded-lg p-4">
          <div className="text-sm text-error">{error}</div>
        </div>
      )}

      {/* Submit Button */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={loading || !formData.title.trim()}
          className="btn-primary px-8 py-3"
        >
          {loading ? "Creating DSA..." : "Create DSA"}
        </button>
      </div>
    </form>
  );
}
