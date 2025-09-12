"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState, memo } from "react";
import { api } from "@/lib/config";
import type { DSAFacetsResponse } from "@/types/dsa";

export type AgePreset = "any" | "last30" | "last90" | "last365" | "older365";

function deriveAgePreset(minAgeDays?: string, maxAgeDays?: string): AgePreset {
  if (!minAgeDays && !maxAgeDays) return "any";
  if (!minAgeDays && maxAgeDays === "30") return "last30";
  if (!minAgeDays && maxAgeDays === "90") return "last90";
  if (!minAgeDays && maxAgeDays === "365") return "last365";
  if (minAgeDays === "365" && !maxAgeDays) return "older365";
  return "any";
}

const CompactFilters = memo(function CompactFilters({
  initialSubmittingOffice,
  initialDsaType,
  initialMinAgeDays,
  initialMaxAgeDays,
}: {
  initialSubmittingOffice?: string;
  initialDsaType?: string;
  initialMinAgeDays?: string;
  initialMaxAgeDays?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [submittingOffice, setSubmittingOffice] = useState(initialSubmittingOffice ?? "");
  const [dsaType, setDsaType] = useState(initialDsaType ?? "");
  const [agePreset, setAgePreset] = useState<AgePreset>(
    deriveAgePreset(initialMinAgeDays, initialMaxAgeDays)
  );
  const [offices, setOffices] = useState<string[]>([]);
  const [types, setTypes] = useState<string[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    const q = searchParams.get("q") || undefined;
    (async () => {
      try {
        const res = await api(`/api/dsas/facets${q ? `?q=${encodeURIComponent(q)}` : ""}`);
        if (!res.ok) return;
        const data = (await res.json()) as DSAFacetsResponse;
        setOffices(data.submitting_offices);
        setTypes(data.dsa_types);
      } catch {}
    })();
    return () => controller.abort();
  }, [searchParams]);

  const apply = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());

    if (submittingOffice.trim()) params.set("submitting_office", submittingOffice.trim());
    else params.delete("submitting_office");

    if (dsaType.trim()) params.set("dsa_type", dsaType.trim());
    else params.delete("dsa_type");

    switch (agePreset) {
      case "any":
        params.delete("min_age_days");
        params.delete("max_age_days");
        break;
      case "last30":
        params.delete("min_age_days");
        params.set("max_age_days", "30");
        break;
      case "last90":
        params.delete("min_age_days");
        params.set("max_age_days", "90");
        break;
      case "last365":
        params.delete("min_age_days");
        params.set("max_age_days", "365");
        break;
      case "older365":
        params.set("min_age_days", "365");
        params.delete("max_age_days");
        break;
    }

    params.delete("offset");
    router.push(`/search${params.toString() ? `?${params.toString()}` : ""}`);
  }, [agePreset, dsaType, router, searchParams, submittingOffice]);

  const clear = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("submitting_office");
    params.delete("dsa_type");
    params.delete("min_age_days");
    params.delete("max_age_days");
    params.delete("offset");
    router.push(`/search${params.toString() ? `?${params.toString()}` : ""}`);
  }, [router, searchParams]);

  return (
    <div className="md-elevated-card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="md-title-medium font-medium" style={{ color: '#0a2240' }}>Refine Results</h3>
        <button onClick={clear} className="md-body-medium link-brand">
          Clear all
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block md-label-large font-medium text-secondary mb-2">Office</label>
          <select
            value={submittingOffice}
            onChange={(e) => setSubmittingOffice(e.target.value)}
            className="w-full input"
          >
            <option value="">All offices</option>
            {offices.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block md-label-large font-medium text-secondary mb-2">Type</label>
          <select
            value={dsaType}
            onChange={(e) => setDsaType(e.target.value)}
            className="w-full input"
          >
            <option value="">All types</option>
            {types.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block md-label-large font-medium text-secondary mb-2">Age</label>
          <select
            value={agePreset}
            onChange={(e) => setAgePreset(e.target.value as AgePreset)}
            className="w-full input"
          >
            <option value="any">Any time</option>
            <option value="last30">Last 30 days</option>
            <option value="last90">Last 90 days</option>
            <option value="last365">Last year</option>
            <option value="older365">Older than 1 year</option>
          </select>
        </div>
      </div>

      <div className="mt-4 flex justify-end">
        <button onClick={apply} className="md-filled-button md-label-large">
          Apply filters
        </button>
      </div>
    </div>
  );
});

export default CompactFilters;
