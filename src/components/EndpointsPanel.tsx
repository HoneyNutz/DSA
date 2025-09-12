"use client";

import { useEffect, useMemo, useState } from "react";
import { API_URL, api } from "@/lib/config";
import type { DataEndpointListResponse, DataEndpointOut } from "@/types/dsa";

export default function EndpointsPanel({ dsaId }: { dsaId: string }) {
  const [items, setItems] = useState<DataEndpointOut[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [uri, setUri] = useState("");
  const [description, setDescription] = useState("");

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
    try {
      const res = await api(`/api/dsas/${dsaId}/endpoints`, { cache: "no-store" });
      if (!res.ok) throw new Error(`Failed (${res.status})`);
      const data = (await res.json()) as DataEndpointListResponse;
      setItems(data.items);
    } catch (e: any) {
      setError(e?.message ?? "Failed to load endpoints");
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dsaId]);

  async function onLink(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/api/dsas/${dsaId}/endpoints`, {
        method: "POST",
        headers: devHeaders,
        body: JSON.stringify({
          name: name.trim(),
          uri: uri.trim() || undefined,
          description: description.trim() || undefined,
        }),
      });
      if (!res.ok) {
        const t = await res.text();
        throw new Error(`Link failed (${res.status}): ${t}`);
      }
      setName("");
      setUri("");
      setDescription("");
      await load();
    } catch (e: any) {
      setError(e?.message ?? "Failed to link endpoint");
    } finally {
      setLoading(false);
    }
  }

  async function unlink(endpointId: string) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/api/dsas/${dsaId}/endpoints/${endpointId}`, {
        method: "DELETE",
        headers: devHeaders,
      });
      if (!res.ok) {
        const t = await res.text();
        throw new Error(`Unlink failed (${res.status}): ${t}`);
      }
      await load();
    } catch (e: any) {
      setError(e?.message ?? "Failed to unlink endpoint");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="card">
      <div className="px-4 py-3">
        <h2 className="text-lg font-semibold">Data Endpoints</h2>
      </div>
      {error && (
        <div className="px-4 py-2 text-sm text-error bg-error/10">{error}</div>
      )}
      <div className="p-4">
        <form onSubmit={onLink} className="grid grid-cols-1 gap-3 md:grid-cols-4 md:gap-2">
          <input
            placeholder="Name (required)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input"
            required
          />
          <input
            placeholder="URI (optional)"
            value={uri}
            onChange={(e) => setUri(e.target.value)}
            className="input"
          />
          <input
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="input"
          />
          <button
            type="submit"
            disabled={loading || !name.trim()}
            className="btn-primary disabled:opacity-60"
          >
            {loading ? "Linking..." : "Link Endpoint"}
          </button>
        </form>
      </div>
      <ul className="divide-y">
        {items.length === 0 && (
          <li className="px-4 py-3 text-sm text-secondary">No endpoints linked.</li>
        )}
        {items.map((ep) => (
          <li key={ep.id} className="px-4 py-3 flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-medium text-primary">{ep.name}</div>
              <div className="text-xs text-tertiary">
                {ep.uri || "(no uri)"} · {new Date(ep.created_at).toLocaleString()}
              </div>
              {ep.description && <div className="text-xs text-secondary">{ep.description}</div>}
            </div>
            <button className="text-sm link-danger" onClick={() => unlink(ep.id)}>
              Unlink
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
