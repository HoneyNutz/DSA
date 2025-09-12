"use client";

import { api } from "@/lib/config";
import type { DSAWithLatestOut, DSAVersionOut } from "@/types/dsa";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { useEffect, useState } from "react";
import DSAContentView from "@/components/DSAContentView";

export default function DSAVersionPage() {
  const params = useParams();
  const id = params.id as string;
  const versionId = params.versionId as string;
  const [dsa, setDsa] = useState<DSAWithLatestOut | null>(null);
  const [version, setVersion] = useState<DSAVersionOut | null>(null);
  const [loading, setLoading] = useState(true);

  async function fetchData() {
    try {
      const [dsaRes, versionRes] = await Promise.all([
        api(`/api/dsas/${id}`, { cache: "no-store" }),
        api(`/api/dsas/${id}/versions/${versionId}`, { cache: "no-store" }),
      ]);
      
      if (dsaRes.status === 404 || versionRes.status === 404) {
        return notFound();
      }
      
      if (!dsaRes.ok) throw new Error(`Failed to fetch DSA (${dsaRes.status})`);
      if (!versionRes.ok) throw new Error(`Failed to fetch version (${versionRes.status})`);
      
      const dsaData = (await dsaRes.json()) as DSAWithLatestOut;
      const versionData = (await versionRes.json()) as DSAVersionOut;
      
      setDsa(dsaData);
      setVersion(versionData);
    } catch (error) {
      console.error("Failed to fetch version:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, [id, versionId]);

  if (loading) {
    return (
      <main className="py-8">
        <div className="flex items-center justify-center">
          <div className="text-secondary">Loading...</div>
        </div>
      </main>
    );
  }

  if (!dsa || !version) {
    return notFound();
  }

  const isLatestVersion = dsa.latest_version?.id === version.id;

  return (
    <main className="py-8">
      <div className="flex flex-col gap-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-4 mb-2">
              <h1 className="text-2xl font-semibold text-primary">{dsa.title}</h1>
              {!isLatestVersion && (
                <span className="px-2 py-1 text-xs bg-warning text-white rounded-md">
                  Historical Version
                </span>
              )}
              {isLatestVersion && (
                <span className="px-2 py-1 text-xs bg-success text-white rounded-md">
                  Latest Version
                </span>
              )}
            </div>
            {dsa.summary && <p className="mt-1 text-secondary">{dsa.summary}</p>}
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              <span className="rounded-full px-2 py-1 border border-primary text-primary bg-elevated">
                Version {version.version_number}
              </span>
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
            </div>
          </div>
          <div className="text-right text-xs text-tertiary whitespace-nowrap">
            <div>Version created: {new Date(version.created_at).toLocaleString()}</div>
            {version.changelog && <div className="mt-1 text-sm text-primary">Changelog: {version.changelog}</div>}
          </div>
        </div>

        {/* Version content */}
        <section className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">
              Version {version.version_number} Content
            </h2>
            <div className="flex gap-2">
              <Link
                href={`/dsas/${id}`}
                className="btn-secondary"
              >
                View Latest
              </Link>
            </div>
          </div>
          <DSAContentView content={version.content_json} dsaId={dsa.id} />
        </section>

        <div className="flex items-center gap-3 text-sm">
          <Link href={`/dsas/${id}`} className="link-brand">← Back to DSA</Link>
          <Link href="/search" className="link-brand">← Back to search</Link>
        </div>
      </div>
    </main>
  );
}
