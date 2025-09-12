"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { XMarkIcon } from "@heroicons/react/24/outline";

interface FilterChipsProps {
  className?: string;
}

export default function FilterChips({ className = "" }: FilterChipsProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeFilters: Array<{ key: string; label: string; value: string }> = [];

  // Collect active filters
  const q = searchParams.get("q");
  const submitting_office = searchParams.get("submitting_office");
  const dsa_type = searchParams.get("dsa_type");
  const min_age_days = searchParams.get("min_age_days");
  const max_age_days = searchParams.get("max_age_days");

  if (q) {
    activeFilters.push({ key: "q", label: "Search", value: `"${q}"` });
  }

  if (submitting_office) {
    submitting_office.split(",").forEach(office => {
      activeFilters.push({ key: "submitting_office", label: "Office", value: office });
    });
  }

  if (dsa_type) {
    dsa_type.split(",").forEach(type => {
      activeFilters.push({ key: "dsa_type", label: "Type", value: type });
    });
  }

  if (min_age_days) {
    activeFilters.push({ key: "min_age_days", label: "Min Age", value: `${min_age_days} days` });
  }

  if (max_age_days) {
    activeFilters.push({ key: "max_age_days", label: "Max Age", value: `${max_age_days} days` });
  }

  const removeFilter = (filterKey: string, filterValue?: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (filterKey === "q") {
      params.delete("q");
    } else if (filterKey === "min_age_days") {
      params.delete("min_age_days");
    } else if (filterKey === "max_age_days") {
      params.delete("max_age_days");
    } else if (filterValue) {
      // Handle multi-value filters
      const currentValues = params.get(filterKey)?.split(",") || [];
      const newValues = currentValues.filter(v => v !== filterValue);
      
      if (newValues.length > 0) {
        params.set(filterKey, newValues.join(","));
      } else {
        params.delete(filterKey);
      }
    } else {
      params.delete(filterKey);
    }

    router.push(`/?${params.toString()}`);
  };

  const clearAllFilters = () => {
    const params = new URLSearchParams();
    router.push("/");
  };

  if (activeFilters.length === 0) {
    return null;
  }

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <span className="md-body-medium text-tertiary">Active filters:</span>
      
      {activeFilters.map((filter, index) => (
        <div
          key={`${filter.key}-${filter.value}-${index}`}
          className="inline-flex items-center gap-1 px-3 py-1 bg-brand-secondary/10 text-brand-secondary border border-brand-secondary/20 md-shape-full md-body-small"
        >
          <span className="font-medium">{filter.label}:</span>
          <span>{filter.value}</span>
          <button
            onClick={() => removeFilter(filter.key, filter.key === "submitting_office" || filter.key === "dsa_type" ? filter.value : undefined)}
            className="ml-1 p-0.5 hover:bg-brand-secondary/20 md-shape-full md-motion-easing-standard md-motion-duration-short2"
            aria-label={`Remove ${filter.label} filter`}
          >
            <XMarkIcon className="w-3 h-3" />
          </button>
        </div>
      ))}

      {activeFilters.length > 1 && (
        <button
          onClick={clearAllFilters}
          className="md-text-button md-label-small text-brand-accent hover:bg-brand-accent/10 px-2 py-1 md-shape-small"
        >
          Clear All
        </button>
      )}
    </div>
  );
}
