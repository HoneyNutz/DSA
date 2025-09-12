"use client";

import { useEffect, useMemo, useState } from "react";
import { api, API_URL } from "@/lib/config";
import type { DSAWithLatestOut } from "@/types/dsa";

export default function NewVersionForm({ dsaId }: { dsaId: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [changelog, setChangelog] = useState("");
  const [signedAgreementId, setSignedAgreementId] = useState("");
  const [supportingIdsText, setSupportingIdsText] = useState("");

  const [baseContent, setBaseContent] = useState<Record<string, unknown>>({});

  // Dev auth headers for local dev when AUTH_DEV_MODE=true
  const devHeaders = useMemo(
    () => ({
      "x-dev-email": "dev@example.com",
      "x-dev-sub": "dev-user",
      "x-dev-name": "Developer",
    }),
    []
  );

  useEffect(() => {
    async function load() {
      try {
        const res = await api(`/api/dsas/${dsaId}`, { cache: "no-store" });
        if (!res.ok) return;
        const dsa = (await res.json()) as DSAWithLatestOut;
        const content = (dsa.latest_version?.content_json as Record<string, unknown>) || {};
        setBaseContent(content);
      } catch (e) {
        // ignore
      }
    }
    load();
  }, [dsaId]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const current = { ...(baseContent || {}) } as Record<string, any>;

      // Merge attachments
      if (signedAgreementId.trim()) {
        current.signed_agreement_document_id = signedAgreementId.trim();
      }
      const newSupporting = supportingIdsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (newSupporting.length > 0) {
        const existing: string[] = Array.isArray(current.supporting_document_ids)
          ? (current.supporting_document_ids as string[])
          : [];
        const merged = Array.from(new Set([...(existing || []), ...newSupporting]));
        current.supporting_document_ids = merged;
      }

      const res = await fetch(`${API_URL}/api/dsas/${dsaId}/versions`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...devHeaders,
        },
        body: JSON.stringify({
          content_json: current,
          changelog: changelog || undefined,
        }),
      });
      if (!res.ok) {
        const t = await res.text();
        throw new Error(`Create version failed (${res.status}): ${t}`);
      }

      // Reset local fields but keep base content (user may add more)
      setChangelog("");
      setSignedAgreementId("");
      setSupportingIdsText("");
      // Ideally trigger a refresh; simplest is to reload
      window.location.reload();
    } catch (err: any) {
      setError(err?.message ?? "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-lg border border-gray-200 bg-white p-4">
      <h2 className="text-lg font-semibold text-gray-900">Create New Version</h2>
      <p className="mt-1 text-sm text-gray-600">
        Upload documents in the Documents panel first, then paste their IDs here. Use "Copy ID" next to each
        document to quickly copy the identifier.
      </p>
      {error && (
        <div className="mt-3 rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-800">{error}</div>
      )}
      <form onSubmit={onSubmit} className="mt-4 grid grid-cols-1 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700">Signed Agreement Document ID</label>
          <input
            value={signedAgreementId}
            onChange={(e) => setSignedAgreementId(e.target.value)}
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
            placeholder="Paste a document ID"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Supporting Document IDs (comma-separated)</label>
          <input
            value={supportingIdsText}
            onChange={(e) => setSupportingIdsText(e.target.value)}
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
            placeholder="id1, id2, id3"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Changelog (optional)</label>
          <input
            value={changelog}
            onChange={(e) => setChangelog(e.target.value)}
            className="mt-1 w-full rounded-md border px-3 py-2 text-sm"
            placeholder="Describe what changed in this version"
          />
        </div>
        <div>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary disabled:opacity-60"
          >
            {loading ? "Creating..." : "+ Create Version"}
          </button>
        </div>
      </form>
    </section>
  );
}
