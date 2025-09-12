"use client";

import { useState } from "react";
import { API_URL } from "@/lib/config";
import type { DSAContent } from "@/types/dsa";

interface DSAVersionFormProps {
  dsaId: string;
  currentContent: any;
  onCancel: () => void;
  onVersionCreated: () => void;
}

export default function DSAVersionForm({ dsaId, currentContent, onCancel, onVersionCreated }: DSAVersionFormProps) {
  const [versionType, setVersionType] = useState<"minor" | "major">("minor");
  const [changelog, setChangelog] = useState("");
  const [contentChanges, setContentChanges] = useState({
    purpose: currentContent?.purpose || "",
    data_categories: currentContent?.data_categories || [],
    retention_period: currentContent?.retention_period || "",
    security_requirements: currentContent?.security_requirements || "",
    compliance_notes: currentContent?.compliance_notes || "",
    effective_date: "",
    expiration_date: "",
    parties: currentContent?.parties || [],
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const devHeaders = {
    "x-dev-email": "dev@example.com",
    "x-dev-sub": "dev-user",
    "x-dev-name": "Developer",
    "content-type": "application/json",
  };

  function updateContentField(field: keyof typeof contentChanges, value: any) {
    setContentChanges(prev => ({ ...prev, [field]: value }));
  }

  function addArrayItem(field: "data_categories" | "parties") {
    setContentChanges(prev => ({
      ...prev,
      [field]: [...prev[field], ""]
    }));
  }

  function updateArrayItem(field: "data_categories" | "parties", index: number, value: string) {
    setContentChanges(prev => ({
      ...prev,
      [field]: prev[field].map((item: string, i: number) => i === index ? value : item)
    }));
  }

  function removeArrayItem(field: "data_categories" | "parties", index: number) {
    setContentChanges(prev => ({
      ...prev,
      [field]: prev[field].filter((_: string, i: number) => i !== index)
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!changelog.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const content: DSAContent = {
        ...contentChanges,
        data_categories: contentChanges.data_categories.filter((c: string) => c.trim()),
        parties: contentChanges.parties.filter((p: string) => p.trim()),
        effective_date: contentChanges.effective_date || undefined,
        expiration_date: contentChanges.expiration_date || undefined,
      } as any;

      const res = await fetch(`${API_URL}/api/dsas/${dsaId}/versions`, {
        method: "POST",
        headers: devHeaders,
        body: JSON.stringify({
          content_json: content,
          changelog: changelog.trim(),
          version_type: versionType,
        }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Version creation failed (${res.status}): ${text}`);
      }

      onVersionCreated();
    } catch (err: any) {
      setError(err?.message ?? "Version creation failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold">Create New Version</h3>
        <div className="text-sm text-tertiary">
          Content and structural changes
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Version Type */}
        <div>
          <label className="block text-sm font-medium text-secondary mb-3">Version Type</label>
          <div className="flex gap-4">
            <label className="flex items-center">
              <input
                type="radio"
                value="minor"
                checked={versionType === "minor"}
                onChange={(e) => setVersionType(e.target.value as "minor" | "major")}
                className="mr-2"
              />
              <span className="text-sm">
                <strong>Minor</strong> - Content updates, API changes, document additions
              </span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                value="major"
                checked={versionType === "major"}
                onChange={(e) => setVersionType(e.target.value as "minor" | "major")}
                className="mr-2"
              />
              <span className="text-sm">
                <strong>Major</strong> - New signed agreement, significant structural changes
              </span>
            </label>
          </div>
        </div>

        {/* Changelog */}
        <div>
          <label className="block text-sm font-medium text-secondary mb-2">
            Changelog <span className="text-error">*</span>
          </label>
          <textarea
            required
            value={changelog}
            onChange={(e) => setChangelog(e.target.value)}
            rows={3}
            className="w-full"
            placeholder="Describe the changes in this version..."
          />
        </div>

        {/* Content Changes */}
        <div className="space-y-4">
          <h4 className="text-md font-medium text-primary">Content Updates</h4>
          
          {/* Purpose */}
          <div>
            <label className="block text-sm font-medium text-secondary mb-2">Purpose</label>
            <textarea
              value={contentChanges.purpose}
              onChange={(e) => updateContentField("purpose", e.target.value)}
              rows={3}
              className="w-full"
            />
          </div>

          {/* Parties */}
          <div>
            <label className="block text-sm font-medium text-secondary mb-3">Parties Involved</label>
            {contentChanges.parties.map((party: string, index: number) => (
              <div key={index} className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={party}
                  onChange={(e) => updateArrayItem("parties", index, e.target.value)}
                  className="flex-1"
                  placeholder={`Party ${index + 1}`}
                />
                {contentChanges.parties.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeArrayItem("parties", index)}
                    className="px-3 py-2 text-error hover:bg-error/10 rounded-md transition-colors"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={() => addArrayItem("parties")}
              className="link-brand text-sm"
            >
              + Add party
            </button>
          </div>

          {/* Data Categories */}
          <div>
            <label className="block text-sm font-medium text-secondary mb-3">Data Categories</label>
            {contentChanges.data_categories.map((category: string, index: number) => (
              <div key={index} className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={category}
                  onChange={(e) => updateArrayItem("data_categories", index, e.target.value)}
                  className="flex-1"
                  placeholder={`Category ${index + 1}`}
                />
                {contentChanges.data_categories.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeArrayItem("data_categories", index)}
                    className="px-3 py-2 text-error hover:bg-error/10 rounded-md transition-colors"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={() => addArrayItem("data_categories")}
              className="link-brand text-sm"
            >
              + Add category
            </button>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-secondary mb-2">Effective Date</label>
              <input
                type="date"
                value={contentChanges.effective_date}
                onChange={(e) => updateContentField("effective_date", e.target.value)}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-secondary mb-2">Expiration Date</label>
              <input
                type="date"
                value={contentChanges.expiration_date}
                onChange={(e) => updateContentField("expiration_date", e.target.value)}
                className="w-full"
              />
            </div>
          </div>

          {/* Other fields */}
          <div>
            <label className="block text-sm font-medium text-secondary mb-2">Retention Period</label>
            <input
              type="text"
              value={contentChanges.retention_period}
              onChange={(e) => updateContentField("retention_period", e.target.value)}
              className="w-full"
              placeholder="e.g., 7 years, indefinite"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-secondary mb-2">Security Requirements</label>
            <textarea
              value={contentChanges.security_requirements}
              onChange={(e) => updateContentField("security_requirements", e.target.value)}
              rows={3}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-secondary mb-2">Compliance Notes</label>
            <textarea
              value={contentChanges.compliance_notes}
              onChange={(e) => updateContentField("compliance_notes", e.target.value)}
              rows={3}
              className="w-full"
            />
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
            disabled={loading || !changelog.trim()}
            className="btn-primary"
          >
            {loading ? "Creating Version..." : `Create ${versionType === "major" ? "Major" : "Minor"} Version`}
          </button>
        </div>
      </form>
    </div>
  );
}
