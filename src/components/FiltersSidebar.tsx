"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/config";
import type { DSAFacetsResponse } from "@/types/dsa";

export type AgePreset = "any" | "last30" | "last90" | "last365" | "older365";

function deriveAgePreset(minAgeDays?: string, maxAgeDays?: string): AgePreset {
  if (!minAgeDays && !maxAgeDays) return "any";
  if (!minAgeDays && maxAgeDays === "30") return "last30";
  if (!minAgeDays && maxAgeDays === "90") return "last90";
  if (!minAgeDays && maxAgeDays === "365") return "last365";
  if (minAgeDays === "365" && !maxAgeDays) return "older365";
  return "any"; // fallback
}

export default function FiltersSidebar({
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
  const [ageCounts, setAgeCounts] = useState<DSAFacetsResponse["age_counts"] | null>(null);

  // Fetch facets scoped by free-text q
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
        setAgeCounts(data.age_counts);
      } catch {}
    })();
    return () => controller.abort();
  }, [searchParams]);

  const currentQ = searchParams.get("q") ?? "";

  const apply = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());

    // text filters
    if (submittingOffice.trim()) params.set("submitting_office", submittingOffice.trim());
    else params.delete("submitting_office");

    if (dsaType.trim()) params.set("dsa_type", dsaType.trim());
    else params.delete("dsa_type");

    // age presets -> min/max age days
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

    // reset pagination on filter change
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
    <aside className="rounded-md bg-white shadow-sm p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold" style={{ color: '#0a2240' }}>Filters</h2>
        <button
          onClick={clear}
          className="text-xs link-brand"
          type="button"
        >
          Clear
        </button>
      </div>

      <div className="mt-4 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Submitting Office</label>
          <select
            value={submittingOffice}
            onChange={(e) => setSubmittingOffice(e.target.value)}
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] bg-white"
          >
            <option value="">Any</option>
            {offices.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">DSA Type</label>
          <select
            value={dsaType}
            onChange={(e) => setDsaType(e.target.value)}
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] bg-white"
          >
            <option value="">Any</option>
            {types.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <div>
          <div className="block text-sm font-medium text-gray-700 mb-1">Age</div>
          <div className="space-y-1 text-sm text-gray-700">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="age"
                value="any"
                checked={agePreset === "any"}
                onChange={() => setAgePreset("any")}
              />
              Any time
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="age"
                value="last30"
                checked={agePreset === "last30"}
                onChange={() => setAgePreset("last30")}
              />
              Last 30 days {ageCounts ? `(${ageCounts.last30})` : ""}
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="age"
                value="last90"
                checked={agePreset === "last90"}
                onChange={() => setAgePreset("last90")}
              />
              Last 90 days {ageCounts ? `(${ageCounts.last90})` : ""}
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="age"
                value="last365"
                checked={agePreset === "last365"}
                onChange={() => setAgePreset("last365")}
              />
              Last year {ageCounts ? `(${ageCounts.last365})` : ""}
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="age"
                value="older365"
                checked={agePreset === "older365"}
                onChange={() => setAgePreset("older365")}
              />
              Older than 1 year {ageCounts ? `(${ageCounts.older365})` : ""}
            </label>
          </div>
        </div>
        <div>
          <button onClick={apply} className="w-full btn-primary" type="button">
            Apply filters
          </button>
        </div>
      </div>
    </aside>
  );
}
