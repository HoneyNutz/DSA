"use client";

import { api } from "@/lib/config";
import type { DSAWithLatestOut, DSAVersionsListResponse } from "@/types/dsa";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { useEffect, useState, useMemo } from "react";
import DocumentsPanel from "@/components/DocumentsPanel";
import AppendicesPanel from "@/components/AppendicesPanel";
import EndpointsPanel from "@/components/EndpointsPanel";
import DSAContentView from "@/components/DSAContentView";
import DSAEditForm from "@/components/DSAEditForm";
import DSAVersionForm from "@/components/DSAVersionForm";
import CommentsPanel from "@/components/CommentsPanel";
import { useDSAPermissions } from "@/hooks/usePermissions";

export default function DSADetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [dsa, setDsa] = useState<DSAWithLatestOut | null>(null);
  const [versions, setVersions] = useState<DSAVersionsListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState<"none" | "edit" | "version">("none");

  // Stable fallback object to prevent React internal errors
  const fallbackDsa = useMemo(() => ({ 
    status: "draft" as const,
    submitting_office: undefined,
    created_by: undefined
  }), []);

  const permissions = useDSAPermissions(dsa || fallbackDsa);

  async function fetchData() {
    try {
      const [dsaRes, verRes] = await Promise.all([
        api(`/api/dsas/${id}`, { cache: "no-store" }),
        api(`/api/dsas/${id}/versions?limit=100`, { cache: "no-store" }),
      ]);
      
      if (dsaRes.status === 404) {
        return notFound();
      }
      
      if (!dsaRes.ok) throw new Error(`Failed to fetch DSA (${dsaRes.status})`);
      if (!verRes.ok) throw new Error(`Failed to fetch versions (${verRes.status})`);
      
      const dsaData = (await dsaRes.json()) as DSAWithLatestOut;
      const versionsData = (await verRes.json()) as DSAVersionsListResponse;
      
      setDsa(dsaData);
      setVersions(versionsData);
    } catch (error) {
      console.error("Failed to fetch DSA:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, [id]);

  function handleEditSaved() {
    setEditMode("none");
    fetchData();
  }

  function handleVersionCreated() {
    setEditMode("none");
    fetchData();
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

  if (!dsa) {
    return notFound();
  }

  // Show edit form
  if (editMode === "edit") {
    return (
      <main className="py-8">
        <div className="max-w-4xl mx-auto">
          <DSAEditForm
            dsa={dsa}
            onCancel={() => setEditMode("none")}
            onSaved={handleEditSaved}
          />
        </div>
      </main>
    );
  }

  // Show version form
  if (editMode === "version") {
    return (
      <main className="py-8">
        <div className="max-w-4xl mx-auto">
          <DSAVersionForm
            dsaId={dsa.id}
            currentContent={dsa.latest_version?.content_json}
            onCancel={() => setEditMode("none")}
            onVersionCreated={handleVersionCreated}
          />
        </div>
      </main>
    );
  }

  return (
    <main className="py-8">
      <div className="flex flex-col gap-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-4 mb-2">
              <h1 className="text-2xl font-semibold text-primary">{dsa.title}</h1>
              {permissions.canEdit && (
                <div className="flex gap-2">
                  <button
                    onClick={() => setEditMode("edit")}
                    className="btn-primary"
                  >
                    Edit DSA
                  </button>
                  {permissions.canCreateVersion && (
                    <button
                      onClick={() => setEditMode("version")}
                      className="btn-secondary"
                    >
                      New Version
                    </button>
                  )}
                </div>
              )}
            </div>
            {dsa.summary && <p className="mt-1 text-secondary">{dsa.summary}</p>}
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              {dsa.submitting_office && (
                <span className="rounded-full px-2 py-1 border border-primary text-primary bg-elevated">
                  {dsa.submitting_office}
                </span>
              )}
              {dsa.dsa_type && (
                <span className="rounded-full px-2 py-1 border border-primary text-primary bg-elevated">
                  {dsa.dsa_type}
                </span>
              )}
              <span className={`rounded-full px-2 py-1 text-xs font-medium ${
                dsa.status === "active" ? "bg-success text-white" :
                dsa.status === "closed" || dsa.status === "terminated" ? "bg-error text-white" :
                dsa.status === "expired" ? "bg-warning text-white" :
                dsa.status === "suspended" ? "bg-warning text-white" :
                "bg-tertiary text-primary"
              }`}>
                {dsa.status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </span>
            </div>
          </div>
          <div className="text-right text-xs text-tertiary whitespace-nowrap">
            <div>Created: {new Date(dsa.created_at).toLocaleString()}</div>
            <div>Updated: {new Date(dsa.updated_at).toLocaleString()}</div>
          </div>
        </div>

        {/* Main content grid: 2/3 content, 1/3 sidebar */}
        <section className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {/* Content (2/3) */}
          <div className="md:col-span-2 flex flex-col gap-6">
            <div className="card">
              <h2 className="text-lg font-semibold">Latest Content</h2>
              {dsa.latest_version ? (
                <div className="mt-3">
                  <DSAContentView content={dsa.latest_version.content_json} dsaId={dsa.id} />
                </div>
              ) : (
                <p className="mt-3 text-sm text-secondary">No versions yet.</p>
              )}
            </div>
            <DocumentsPanel dsaId={id} />
            <AppendicesPanel dsaId={id} />
            <EndpointsPanel dsaId={id} />
          </div>

          {/* Sidebar (1/3) */}
          <div className="md:col-span-1 md:sticky md:top-24 self-start flex flex-col gap-6">
            <div className="card">
              <h2 className="text-lg font-semibold">Version History</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {versions?.items?.map((v) => {
                  const isCurrentVersion = dsa.latest_version?.id === v.id;
                  return (
                    <li key={v.id} className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        {isCurrentVersion ? (
                          <div className="font-medium text-primary">
                            Version {v.version_number} (Current)
                          </div>
                        ) : (
                          <Link 
                            href={`/dsas/${id}/versions/${v.id}`}
                            className="font-medium link-brand"
                          >
                            Version {v.version_number}
                          </Link>
                        )}
                        {v.changelog && <div className="text-secondary text-xs mt-1">{v.changelog}</div>}
                      </div>
                      <div className="text-xs text-tertiary whitespace-nowrap">
                        {new Date(v.created_at).toLocaleString()}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
            <CommentsPanel />
          </div>
        </section>

        <div className="flex items-center gap-3 text-sm">
          <Link href="/search" className="link-brand">← Back to search</Link>
        </div>
      </div>
    </main>
  );
}
