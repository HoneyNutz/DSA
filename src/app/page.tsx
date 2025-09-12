"use client";

import Link from "next/link";
import ModernSearchBar from "@/components/ModernSearchBar";
import DSACard from "@/components/DSACard";
import DSAListView from "@/components/DSAListView";
import DSADetailView from "@/components/DSADetailView";
import AdvancedFilters from "@/components/AdvancedFilters";
import FilterChips from "@/components/FilterChips";
import SearchSorting from "@/components/SearchSorting";
import ViewModeToggle, { type ViewMode } from "@/components/ViewModeToggle";
import { api } from "@/lib/config";
import type { DSAListResponse } from "@/types/dsa";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, useMemo } from "react";

function buildQuery(params: Record<string, string | undefined>) {
  const usp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v && v.length > 0) usp.set(k, v);
  }
  return usp.toString();
}

export default function Home() {
  const searchParams = useSearchParams();
  const [data, setData] = useState<DSAListResponse>({ items: [], total: 0 });
  const [facets, setFacets] = useState<{ submitting_offices: string[]; dsa_types: string[] }>({ submitting_offices: [], dsa_types: [] });
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("cards");
  const [showFilters, setShowFilters] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const q = searchParams.get("q") || undefined;
  const submitting_office = searchParams.get("submitting_office") || undefined;
  const dsa_type = searchParams.get("dsa_type") || undefined;
  const min_age_days = searchParams.get("min_age_days") || undefined;
  const max_age_days = searchParams.get("max_age_days") || undefined;
  
  const hasActiveSearch = !!(q || submitting_office || dsa_type || min_age_days || max_age_days);
  const limit = hasActiveSearch ? 20 : 6;
  const sort = searchParams.get("sort") || (!hasActiveSearch ? "created_desc" : "relevance");
  const offset = parseInt(searchParams.get("offset") || "0", 10) || 0;

  // Memoize query parameters to prevent unnecessary re-renders
  const queryParams = useMemo(() => ({
    q, submitting_office, dsa_type, min_age_days, max_age_days, limit: limit.toString(), offset: offset.toString(), sort
  }), [q, submitting_office, dsa_type, min_age_days, max_age_days, limit, offset, sort]);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        // Fetch DSAs
        const qs = buildQuery(queryParams);
        const res = await api(`/api/dsas${qs ? `?${qs}` : ""}`, { cache: "no-store" });
        if (res.ok) {
          const result = (await res.json()) as DSAListResponse;
          setData(result);
        }

        // Fetch facets
        const facetsRes = await api(`/api/dsas/facets${q ? `?q=${encodeURIComponent(q)}` : ""}`, { cache: "no-store" });
        if (facetsRes.ok) {
          const facetsResult = await facetsRes.json();
          setFacets(facetsResult);
        }
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [queryParams, q]);

  // Show filters automatically when there's an active search
  useEffect(() => {
    setShowFilters(hasActiveSearch);
  }, [hasActiveSearch]);

  function renderResults() {
    if (loading) {
      return (
        <div className="flex items-center justify-center py-12">
          <div className="text-secondary md-body-large">Searching...</div>
        </div>
      );
    }

    if (data.items.length === 0 && hasActiveSearch) {
      return (
        <div className="text-center py-12">
          <div className="text-secondary mb-4 md-body-large">No DSAs found</div>
          {q && (
            <div className="md-body-medium text-tertiary">
              Try adjusting your search terms or filters
            </div>
          )}
        </div>
      );
    }

    switch (viewMode) {
      case "list":
        return (
          <div className="md-elevated-card">
            {data.items.map((dsa) => (
              <DSAListView key={dsa.id} dsa={dsa} />
            ))}
          </div>
        );
      case "detail":
        return (
          <div className="space-y-6">
            {data.items.map((dsa) => (
              <DSADetailView key={dsa.id} dsa={dsa} />
            ))}
          </div>
        );
      default:
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {data.items.map((dsa) => (
              <DSACard key={dsa.id} dsa={dsa} />
            ))}
          </div>
        );
    }
  }

  return (
    <main className="min-h-screen bg-primary">
      {/* Hero */}
      <section className="w-full bg-primary py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4">
          <div className="max-w-3xl">
            <h1 className="md-display-large font-semibold tracking-tight">Data Sharing Agreements</h1>
            <p className="mt-4 text-secondary md-body-large leading-relaxed">
              {hasActiveSearch 
                ? "Search results for your query" 
                : "Search, view, and manage DSAs with version history, RBAC, and document attachments."
              }
            </p>
          </div>
          <div className="mt-10 flex flex-col items-center">
            <ModernSearchBar initial={q} placeholder="Search DSAs by title, summary, or office..." />
            <div className="mt-4 md-body-medium text-tertiary text-center">
              {hasActiveSearch ? (
                <span>{data.total} result{data.total === 1 ? "" : "s"}{q && ` for "${q}"`}</span>
              ) : (
                <span>Use natural language to find agreements, documents, and related content</span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Filter Chips - Show when there are active filters */}
      {hasActiveSearch && (
        <section className="bg-secondary py-4">
          <div className="mx-auto max-w-6xl px-4">
            <FilterChips />
          </div>
        </section>
      )}

      {/* Quick Links - Show only when no active search */}
      {!hasActiveSearch && (
        <section className="py-12 bg-primary">
          <div className="mx-auto max-w-6xl px-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Submit a new DSA */}
              <Link href="/submit" className="group md-outlined-card flex items-center gap-6 p-6 hover:bg-surface-container-low md-motion-easing-standard md-motion-duration-short4">
                <div className="bg-brand-light p-3 rounded-full">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-brand" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                </div>
                <div>
                  <h3 className="md-title-large font-semibold text-primary">Submit a new DSA</h3>
                  <p className="md-body-medium text-secondary mt-1">Create and submit a new agreement through the guided wizard.</p>
                </div>
              </Link>

              {/* Browse & Filter */}
              <button onClick={() => setSidebarOpen(true)} className="group md-outlined-card flex items-center gap-6 p-6 hover:bg-surface-container-low md-motion-easing-standard md-motion-duration-short4 text-left">
                <div className="bg-brand-light p-3 rounded-full">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-brand" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V19l-4 2v-5.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>
                </div>
                <div>
                  <h3 className="md-title-large font-semibold text-primary">Browse & Filter</h3>
                  <p className="md-body-medium text-secondary mt-1">Explore existing agreements using advanced filters and categories.</p>
                </div>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Main Content Area */}
      <section className="bg-primary py-8">
        <div className="mx-auto max-w-7xl px-4">
          {hasActiveSearch || sidebarOpen ? (
            /* Search Results Layout */
            <div className="flex gap-8">
              {/* Sidebar Filters */}
              <div className={`w-80 flex-shrink-0 ${sidebarOpen ? 'block' : 'hidden lg:block'}`}>
                <div className="sticky top-8">
                  <AdvancedFilters facets={facets} />
                </div>
              </div>

              {/* Results Area */}
              <div className="flex-1 min-w-0">
                {/* Search Controls */}
                <div className="mb-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="md-headline-large font-semibold">
                      {hasActiveSearch ? "Search Results" : "Browse DSAs"}
                    </h2>
                    <button
                      onClick={() => setSidebarOpen(!sidebarOpen)}
                      className="md-outlined-button md-label-medium"
                    >
                      {sidebarOpen ? 'Hide' : 'Show'} Filters
                    </button>
                  </div>
                  
                  {hasActiveSearch && <SearchSorting totalResults={data.total} />}
                  
                  <div className="flex items-center justify-between">
                    <div className="md-body-medium text-tertiary">
                      {hasActiveSearch && q && `Showing results for "${q}"`}
                      {!hasActiveSearch && "Explore all DSAs or use filters to narrow results"}
                    </div>
                    <ViewModeToggle value={viewMode} onChange={setViewMode} />
                  </div>
                </div>

                {/* Results */}
                <div className="space-y-6">
                  {renderResults()}
                </div>
              </div>
            </div>
          ) : (
            /* Landing Page Layout */
            <div>
              <div className="flex items-end justify-between mb-6">
                <h2 className="md-headline-large font-semibold">Latest Updates</h2>
              </div>
              
              {data.items.length === 0 ? (
                <div className="md-body-medium text-tertiary">No DSAs yet.</div>
              ) : (
                renderResults()
              )}
            </div>
          )}
        </div>
      </section>

      {/* Explore by category - Show only when no active search */}
      {!hasActiveSearch && (
        <section className="bg-secondary py-16">
          <div className="mx-auto max-w-6xl px-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="md-elevated-card">
                <h3 className="md-title-large font-semibold">By Submitting Office</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {facets.submitting_offices.slice(0, 12).map((o) => (
                    <Link key={o} href={`/?submitting_office=${encodeURIComponent(o)}`} className="md-shape-full px-3 py-1 border-brand text-brand hover:bg-brand hover:text-white md-motion-easing-standard md-motion-duration-short2 md-label-medium">
                      {o}
                    </Link>
                  ))}
                  {facets.submitting_offices.length === 0 && (
                    <div className="md-body-medium text-tertiary">No offices yet.</div>
                  )}
                </div>
              </div>
              <div className="md-elevated-card">
                <h3 className="md-title-large font-semibold">By DSA Type</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {facets.dsa_types.slice(0, 12).map((t) => (
                    <Link key={t} href={`/?dsa_type=${encodeURIComponent(t)}`} className="md-shape-full px-3 py-1 border-brand-gold text-brand-gold hover:bg-brand-gold hover:text-white md-motion-easing-standard md-motion-duration-short2 md-label-medium">
                      {t}
                    </Link>
                  ))}
                  {facets.dsa_types.length === 0 && (
                    <div className="md-body-medium text-tertiary">No types yet.</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
