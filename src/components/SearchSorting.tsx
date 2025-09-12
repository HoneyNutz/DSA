"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDownIcon } from "@heroicons/react/24/outline";

interface SearchSortingProps {
  totalResults: number;
  className?: string;
}

const SORT_OPTIONS = [
  { value: "relevance", label: "Best Match" },
  { value: "created_desc", label: "Newest First" },
  { value: "created_asc", label: "Oldest First" },
  { value: "title_asc", label: "Title A-Z" },
  { value: "title_desc", label: "Title Z-A" },
  { value: "office_asc", label: "Office A-Z" },
];

export default function SearchSorting({ totalResults, className = "" }: SearchSortingProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isOpen, setIsOpen] = useState(false);

  const currentSort = searchParams.get("sort") || "relevance";
  const currentSortLabel = SORT_OPTIONS.find(opt => opt.value === currentSort)?.label || "Best Match";

  const handleSortChange = (sortValue: string) => {
    const params = new URLSearchParams(searchParams.toString());
    
    if (sortValue === "relevance") {
      params.delete("sort");
    } else {
      params.set("sort", sortValue);
    }
    
    router.push(`/?${params.toString()}`);
    setIsOpen(false);
  };

  return (
    <div className={`flex items-center justify-between ${className}`}>
      <div className="md-body-medium text-secondary">
        <span className="font-medium">{totalResults.toLocaleString()}</span> result{totalResults === 1 ? "" : "s"}
      </div>

      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-4 py-2 border border-outline bg-surface md-shape-small hover:bg-surface-variant md-motion-easing-standard md-motion-duration-short2"
        >
          <span className="md-body-medium">Sort by: {currentSortLabel}</span>
          <ChevronDownIcon className={`w-4 h-4 md-motion-easing-standard md-motion-duration-short2 ${isOpen ? "rotate-180" : ""}`} />
        </button>

        {isOpen && (
          <div className="absolute right-0 top-full mt-1 w-48 bg-surface border border-outline md-shape-small md-elevation-2 z-40">
            {SORT_OPTIONS.map((option) => (
              <button
                key={option.value}
                onClick={() => handleSortChange(option.value)}
                className={`w-full text-left px-4 py-2 md-body-medium hover:bg-surface-variant md-motion-easing-standard md-motion-duration-short2 ${
                  currentSort === option.value ? "bg-brand/10 text-brand font-medium" : ""
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
