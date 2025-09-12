"use client";

import { useEffect, useMemo, useState } from "react";
import { API_URL, api } from "@/lib/config";
import type {
  AppendixListResponse,
  AppendixVersionOut,
  AppendixWithLatestOut,
  DocumentListResponse,
  DocumentOut,
  DocumentPresignOut,
  DocumentVersionOut,
  DownloadUrlResponse,
} from "@/types/dsa";
import AppendixContentView from "@/components/AppendixContentView";

export default function AppendicesPanel({ dsaId }: { dsaId: string }) {
  const [items, setItems] = useState<AppendixWithLatestOut[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newSummary, setNewSummary] = useState("");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [versions, setVersions] = useState<Record<string, AppendixVersionOut[]>>({});
  const [docsByAppendix, setDocsByAppendix] = useState<Record<string, DocumentOut[]>>({});
  const [docVersions, setDocVersions] = useState<Record<string, DocumentVersionOut[]>>({});

  const devHeaders = useMemo(
    () => ({
      "x-dev-email": "dev@example.com",
      "x-dev-sub": "dev-user",
      "x-dev-name": "Developer",
      "content-type": "application/json",
    }),
    []
  );

  async function load() {
    setError(null);
    try {
      const res = await api(`/api/dsas/${dsaId}/appendices`, { cache: "no-store" });
      if (!res.ok) throw new Error(`Failed to load (${res.status})`);
      const data = (await res.json()) as AppendixListResponse;
      setItems(data.items);
    } catch (e: any) {
      setError(e?.message ?? "Failed to load appendices");
    }
  }

  async function download(documentId: string, versionNumber?: number) {
    const q = versionNumber ? `?version_number=${versionNumber}` : "";
    const res = await api(`/api/documents/${documentId}/download_url${q}`, { cache: "no-store" });
    if (!res.ok) return;
    const data = (await res.json()) as DownloadUrlResponse;
    window.open(data.download_url, "_blank");
  }

  async function toggleDocVersions(documentId: string) {
    if (!docVersions[documentId]) {
      const res = await api(`/api/documents/${documentId}/versions`, { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as DocumentVersionOut[];
        setDocVersions((v) => ({ ...v, [documentId]: data }));
      }
    } else {
      setDocVersions((v) => {
        const copy = { ...v };
        delete copy[documentId];
        return copy;
      });
    }
  }

  async function onAppendixFileChange(appxId: string, e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    try {
      // 1) presign
      const ps = await fetch(`${API_URL}/api/appendices/${appxId}/documents/presign`, {
        method: "POST",
        headers: devHeaders,
        body: JSON.stringify({ filename: file.name, mime_type: file.type || undefined }),
      });
      if (!ps.ok) throw new Error(`Presign failed (${ps.status})`);
      const presign = (await ps.json()) as DocumentPresignOut;
      // 2) PUT upload
      const put = await fetch(presign.upload_url, {
        method: "PUT",
        headers: file.type ? { "content-type": file.type } : undefined,
        body: file,
      });
      if (!put.ok) throw new Error(`Upload failed (${put.status})`);
      // 3) create
      const cr = await fetch(`${API_URL}/api/appendices/${appxId}/documents`, {
        method: "POST",
        headers: devHeaders,
        body: JSON.stringify({ filename: file.name, mime_type: file.type || undefined, storage_key: presign.storage_key }),
      });
      if (!cr.ok) throw new Error(`Create failed (${cr.status})`);
      // refresh docs
      const res = await api(`/api/appendices/${appxId}/documents`, { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as DocumentListResponse;
        setDocsByAppendix((m) => ({ ...m, [appxId]: data.items }));
      }
      e.target.value = "";
    } catch (err) {
      // ignore for now; rely on general error panel if needed
    }
  }

  async function uploadNewDocVersion(documentId: string) {
    const picker = document.createElement("input");
    picker.type = "file";
    picker.onchange = async () => {
      if (!picker.files || picker.files.length === 0) return;
      const file = picker.files[0];
      // 1) presign
      const ps = await fetch(`${API_URL}/api/documents/${documentId}/versions/presign`, {
        method: "POST",
        headers: devHeaders,
        body: JSON.stringify({ filename: file.name, mime_type: file.type || undefined }),
      });
      if (!ps.ok) return;
      const presign = (await ps.json()) as DocumentPresignOut;
      // 2) upload
      const put = await fetch(presign.upload_url, {
        method: "PUT",
        headers: file.type ? { "content-type": file.type } : undefined,
        body: file,
      });
      if (!put.ok) return;
      // 3) create
      const cr = await fetch(`${API_URL}/api/documents/${documentId}/versions`, {
        method: "POST",
        headers: devHeaders,
        body: JSON.stringify({ filename: file.name, mime_type: file.type || undefined, storage_key: presign.storage_key }),
      });
      if (!cr.ok) return;
      // reload versions
      const vres = await api(`/api/documents/${documentId}/versions`, { cache: "no-store" });
      if (vres.ok) {
        const data = (await vres.json()) as DocumentVersionOut[];
        setDocVersions((v) => ({ ...v, [documentId]: data }));
      }
    };
    picker.click();
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dsaId]);

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/api/dsas/${dsaId}/appendices`, {
        method: "POST",
        headers: devHeaders,
        body: JSON.stringify({
          title: newTitle.trim(),
          summary: newSummary || undefined,
          initial_version: { content_json: {}, changelog: "initial" },
        }),
      });
      if (!res.ok) {
        const t = await res.text();
        throw new Error(`Create appendix failed (${res.status}): ${t}`);
      }
      setNewTitle("");
      setNewSummary("");
      await load();
    } catch (e: any) {
      setError(e?.message ?? "Create appendix error");
    } finally {
      setLoading(false);
    }
  }

  async function toggleVersions(id: string) {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
    if (!versions[id]) {
      const res = await api(`/api/appendices/${id}/versions`, { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as AppendixVersionOut[];
        setVersions((v) => ({ ...v, [id]: data }));
      }
    }
    // Load documents when expanding
    if (!docsByAppendix[id]) {
      const res = await api(`/api/appendices/${id}/documents`, { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as DocumentListResponse;
        setDocsByAppendix((m) => ({ ...m, [id]: data.items }));
      }
    }
  }

  async function addVersion(id: string) {
    const changelog = window.prompt("Changelog (optional)") || undefined;
    const content = window.prompt("Version content JSON (optional)") || "{}";
    let parsed: any = {};
    try {
      parsed = JSON.parse(content);
    } catch {
      alert("Invalid JSON");
      return;
    }
    const res = await fetch(`${API_URL}/api/appendices/${id}/versions`, {
      method: "POST",
      headers: devHeaders,
      body: JSON.stringify({ content_json: parsed, changelog }),
    });
    if (!res.ok) {
      const t = await res.text();
      alert(`Failed to add version (${res.status}): ${t}`);
      return;
    }
    // refresh versions
    const vres = await api(`/api/appendices/${id}/versions`, { cache: "no-store" });
    if (vres.ok) {
      const data = (await vres.json()) as AppendixVersionOut[];
      setVersions((v) => ({ ...v, [id]: data }));
      await load();
    }
  }

  return (
    <section className="card">
      <div className="px-4 py-3">
        <h2 className="text-lg font-semibold">Appendices</h2>
      </div>
      {error && (
        <div className="px-4 py-2 text-sm text-error bg-error/10">{error}</div>
      )}
      <div className="p-4">
        <form onSubmit={onCreate} className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-2">
          <input
            placeholder="Title"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="input"
          />
          <input
            placeholder="Summary (optional)"
            value={newSummary}
            onChange={(e) => setNewSummary(e.target.value)}
            className="input"
          />
          <button
            type="submit"
            disabled={loading || !newTitle.trim()}
            className="btn-primary disabled:opacity-60"
          >
            {loading ? "Creating..." : "Create Appendix"}
          </button>
        </form>
      </div>
      <ul className="divide-y">
        {items.length === 0 && (
          <li className="px-4 py-3 text-sm text-secondary">No appendices yet.</li>
        )}
        {items.map((a) => (
          <li key={a.id} className="px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-medium text-primary">{a.title}</div>
                {a.summary && <div className="text-xs text-secondary">{a.summary}</div>}
              </div>
              <div className="flex items-center gap-2">
                <button
                  className="text-sm link-brand"
                  onClick={() => toggleVersions(a.id)}
                >
                  {expanded[a.id] ? "Hide Versions" : "Show Versions"}
                </button>
                <button className="text-sm link-brand" onClick={() => addVersion(a.id)}>
                  + Add Version
                </button>
              </div>
            </div>
            {expanded[a.id] && (
              <div className="mt-2 space-y-3">
                <div className="rounded-md bg-tertiary">
                  <ul className="divide-y">
                    {(versions[a.id] || []).map((v) => (
                      <li key={v.id} className="px-3 py-2 text-sm flex items-start justify-between gap-3">
                        <div>
                          <div className="font-medium text-primary">v{v.version_number}</div>
                          {v.changelog && <div className="text-secondary">{v.changelog}</div>}
                          <AppendixContentView content={v.content_json} />
                        </div>
                        <div className="text-xs text-tertiary whitespace-nowrap">
                          {new Date(v.created_at).toLocaleString()}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="card">
                  <div className="flex items-center justify-between px-3 py-2">
                    <div className="text-sm font-medium">Documents</div>
                    <label className="inline-flex items-center gap-2 text-sm">
                      <span className="sr-only">Upload</span>
                      <input type="file" className="hidden" onChange={(e) => onAppendixFileChange(a.id, e)} />
                      <span className="btn-primary cursor-pointer select-none">Upload</span>
                    </label>
                  </div>
                  <ul className="divide-y">
                    {!(docsByAppendix[a.id]?.length) && (
                      <li className="px-3 py-2 text-sm text-secondary">No documents yet.</li>
                    )}
                    {(docsByAppendix[a.id] || []).map((d) => (
                      <li key={d.id} className="px-3 py-2 text-sm">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <div className="text-sm font-medium text-primary">{d.filename}</div>
                            <div className="text-xs text-tertiary">{d.mime_type || "application/octet-stream"} · {new Date(d.created_at).toLocaleString()}</div>
                          </div>
                          <div className="flex items-center gap-3">
                            <button className="link-brand" onClick={() => download(d.id)}>Download</button>
                            <button className="link-brand" onClick={() => toggleDocVersions(d.id)}>
                              {docVersions[d.id] ? "Hide Versions" : "Show Versions"}
                            </button>
                            <button className="link-brand" onClick={() => uploadNewDocVersion(d.id)}>+ New Version</button>
                            <button
                              className="link-brand"
                              onClick={async () => { try { await navigator.clipboard.writeText(d.id); } catch {} }}
                              title="Copy Document ID"
                            >
                              Copy ID
                            </button>
                          </div>
                        </div>
                        {docVersions[d.id] && (
                          <div className="mt-2 rounded-md bg-tertiary">
                            <ul className="divide-y">
                              {(docVersions[d.id] || []).map((v) => (
                                <li key={v.id} className="px-3 py-2 text-sm flex items-center justify-between gap-3">
                                  <div>
                                    <div className="font-medium text-primary">v{v.version_number}</div>
                                    <div className="text-xs text-tertiary">{new Date(v.created_at).toLocaleString()}</div>
                                  </div>
                                  <button className="link-brand" onClick={() => download(d.id, v.version_number)}>Download</button>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
