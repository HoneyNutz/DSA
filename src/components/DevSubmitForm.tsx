"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/config";

export default function DevSubmitForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [submittingOffice, setSubmittingOffice] = useState("");
  const [dsaType, setDsaType] = useState("");
  const [contentJson, setContentJson] = useState("{\n  \"body\": \"Example content\"\n}");

  const [devEmail, setDevEmail] = useState("dev@example.com");
  const [devSub, setDevSub] = useState("dev-user");
  const [devName, setDevName] = useState("Developer");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    let parsed: unknown = {};
    try {
      parsed = JSON.parse(contentJson || "{}");
    } catch (err) {
      setError("Content JSON is invalid");
      return;
    }

    setLoading(true);
    try {
      const res = await api("/api/dsas", {
        method: "POST",
        headers: {
          "x-dev-email": devEmail,
          "x-dev-sub": devSub,
          "x-dev-name": devName,
        },
        body: JSON.stringify({
          title,
          summary: summary || undefined,
          submitting_office: submittingOffice || undefined,
          dsa_type: dsaType || undefined,
          initial_version: {
            content_json: parsed as Record<string, unknown>,
            changelog: "initial",
          },
        }),
      });
      if (!res.ok) {
        const t = await res.text();
        throw new Error(`Failed (${res.status}): ${t}`);
      }
      const data = await res.json();
      router.push(`/dsas/${data.id}`);
    } catch (err: any) {
      setError(err?.message ?? "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 grid grid-cols-1 gap-4">
      {error && (
        <div className="rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-800">
          {error}
        </div>
      )}
      <div>
        <label className="block text-sm font-medium text-gray-700">Title</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Summary</label>
        <textarea
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          rows={3}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Submitting Office</label>
          <input
            value={submittingOffice}
            onChange={(e) => setSubmittingOffice(e.target.value)}
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">DSA Type</label>
          <input
            value={dsaType}
            onChange={(e) => setDsaType(e.target.value)}
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Content JSON</label>
        <textarea
          value={contentJson}
          onChange={(e) => setContentJson(e.target.value)}
          rows={8}
          className="mt-1 w-full font-mono rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <div className="rounded-md border border-yellow-200 bg-yellow-50 p-3">
        <div className="text-sm font-medium text-yellow-900 mb-2">Dev Identity (used when AUTH_DEV_MODE is true)</div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <input
            placeholder="x-dev-email"
            value={devEmail}
            onChange={(e) => setDevEmail(e.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2"
          />
          <input
            placeholder="x-dev-sub"
            value={devSub}
            onChange={(e) => setDevSub(e.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2"
          />
          <input
            placeholder="x-dev-name"
            value={devName}
            onChange={(e) => setDevName(e.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2"
          />
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-blue-600 px-4 py-2 text-white text-sm hover:bg-blue-700 disabled:opacity-60"
        >
          {loading ? "Submitting..." : "Submit DSA"}
        </button>
      </div>
    </form>
  );
}
