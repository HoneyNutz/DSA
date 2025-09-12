"use client";

import { useEffect, useMemo, useState } from "react";
import { api, API_URL } from "@/lib/config";
import type {
  DocumentListResponse,
  DocumentOut,
  DocumentPresignOut,
  DocumentVersionOut,
  DownloadUrlResponse,
} from "@/types/dsa";

export default function DocumentsPanel({ dsaId }: { dsaId: string }) {
  const [docs, setDocs] = useState<DocumentOut[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [versions, setVersions] = useState<Record<string, DocumentVersionOut[]>>({});

  // Dev auth headers for backend calls in AUTH_DEV_MODE
  const devHeaders = useMemo(
    () => ({
      "x-dev-email": "dev@example.com",
      "x-dev-sub": "dev-user",
      "x-dev-name": "Developer",
    }),
    []
  );

  async function load() {
    try {
      const res = await api(`/api/dsas/${dsaId}/documents`, { cache: "no-store" });
      const data = (await res.json()) as DocumentListResponse;
      setDocs(data.items);
    } catch (e: any) {
      // Best effort; don't block the page
      setError(e?.message ?? "Failed to load documents");
    }
  }

  async function toggleVersions(documentId: string) {
    setExpanded((prev) => ({ ...prev, [documentId]: !prev[documentId] }));
    if (!versions[documentId]) {
      const res = await api(`/api/documents/${documentId}/versions`, { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as DocumentVersionOut[];
        setVersions((v) => ({ ...v, [documentId]: data }));
      }
    }
  }

  async function download(documentId: string, versionNumber?: number) {
    const q = versionNumber ? `?version_number=${versionNumber}` : "";
    const res = await api(`/api/documents/${documentId}/download_url${q}`, { cache: "no-store" });
    if (!res.ok) return;
    const data = (await res.json()) as DownloadUrlResponse;
    window.open(data.download_url, "_blank");
  }

  async function uploadNewVersion(documentId: string) {
    const filePicker = document.createElement("input");
    filePicker.type = "file";
    filePicker.onchange = async () => {
      if (!filePicker.files || filePicker.files.length === 0) return;
      const file = filePicker.files[0];
      setLoading(true);
      setError(null);
      try {
        // 1) presign
        const ps = await fetch(`${API_URL}/api/documents/${documentId}/versions/presign`, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            ...devHeaders,
          },
          body: JSON.stringify({ filename: file.name, mime_type: file.type || undefined }),
        });
        if (!ps.ok) throw new Error(`Presign failed (${ps.status})`);
        const presign = (await ps.json()) as DocumentPresignOut;
        // 2) upload
        const putRes = await fetch(presign.upload_url, {
          method: "PUT",
          headers: file.type ? { "content-type": file.type } : undefined,
          body: file,
        });
        if (!putRes.ok) throw new Error(`Upload failed (${putRes.status})`);
        // 3) create version
        const cr = await fetch(`${API_URL}/api/documents/${documentId}/versions`, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            ...devHeaders,
          },
          body: JSON.stringify({
            filename: file.name,
            mime_type: file.type || undefined,
            storage_key: presign.storage_key,
          }),
        });
        if (!cr.ok) throw new Error(`Create version failed (${cr.status})`);
        // refresh versions
        const vres = await api(`/api/documents/${documentId}/versions`, { cache: "no-store" });
        if (vres.ok) {
          const data = (await vres.json()) as DocumentVersionOut[];
          setVersions((v) => ({ ...v, [documentId]: data }));
        }
      } catch (err: any) {
        setError(err?.message ?? "Version upload error");
      } finally {
        setLoading(false);
      }
    };
    filePicker.click();
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dsaId]);

  async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];

    setError(null);
    setLoading(true);

    try {
      // 1) Get presigned URL
      const presignRes = await fetch(`${API_URL}/api/dsas/${dsaId}/documents/presign`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...devHeaders,
        },
        body: JSON.stringify({ filename: file.name, mime_type: file.type || undefined }),
      });
      if (!presignRes.ok) {
        const t = await presignRes.text();
        throw new Error(`Presign failed (${presignRes.status}): ${t}`);
      }
      const presign = (await presignRes.json()) as DocumentPresignOut;

      // 2) Upload to S3-compatible storage
      const putRes = await fetch(presign.upload_url, {
        method: "PUT",
        headers: file.type ? { "content-type": file.type } : undefined,
        body: file,
      });
      if (!putRes.ok) {
        const t = await putRes.text();
        throw new Error(`Upload failed (${putRes.status}): ${t}`);
      }

      // 3) Create document record
      const createRes = await fetch(`${API_URL}/api/dsas/${dsaId}/documents`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...devHeaders,
        },
        body: JSON.stringify({
          filename: file.name,
          mime_type: file.type || undefined,
          storage_key: presign.storage_key,
        }),
      });
      if (!createRes.ok) {
        const t = await createRes.text();
        throw new Error(`Create failed (${createRes.status}): ${t}`);
      }

      await load();
      e.target.value = ""; // reset input
    } catch (err: any) {
      setError(err?.message ?? "Upload error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="card">
      <div className="flex items-center justify-between px-4 py-3">
        <h2 className="text-lg font-semibold">Documents</h2>
        <label className="inline-flex items-center gap-2 text-sm">
          <span className="sr-only">Upload</span>
          <input type="file" className="hidden" onChange={onFileChange} disabled={loading} />
          <span className="btn-primary cursor-pointer select-none">
            {loading ? "Uploading..." : "Upload"}
          </span>
        </label>
      </div>
      {error && (
        <div className="px-4 py-2 text-sm text-error bg-error/10">{error}</div>
      )}
      <ul className="divide-y">
        {docs.length === 0 && (
          <li className="px-4 py-3 text-sm text-secondary">No documents yet.</li>
        )}
        {docs.map((d) => (
          <li key={d.id} className="px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-medium text-primary">{d.filename}</div>
                <div className="text-xs text-tertiary">
                  {d.mime_type || "application/octet-stream"} · {new Date(d.created_at).toLocaleString()}
                </div>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <button className="link-brand" onClick={() => download(d.id)}>
                  Download
                </button>
                <button className="link-brand" onClick={() => toggleVersions(d.id)}>
                  {expanded[d.id] ? "Hide Versions" : "Show Versions"}
                </button>
                <button className="link-brand" onClick={() => uploadNewVersion(d.id)}>
                  + New Version
                </button>
                <button
                  className="link-brand"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(d.id);
                    } catch {
                      // no-op
                    }
                  }}
                  title="Copy Document ID"
                >
                  Copy ID
                </button>
              </div>
            </div>
            {expanded[d.id] && (
              <div className="mt-2 rounded-md bg-tertiary">
                <ul className="divide-y">
                  {(versions[d.id] || []).map((v) => (
                    <li key={v.id} className="px-3 py-2 text-sm flex items-center justify-between gap-3">
                      <div>
                        <div className="font-medium text-primary">v{v.version_number}</div>
                        <div className="text-xs text-tertiary">{new Date(v.created_at).toLocaleString()}</div>
                      </div>
                      <button className="link-brand" onClick={() => download(d.id, v.version_number)}>
                        Download
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
