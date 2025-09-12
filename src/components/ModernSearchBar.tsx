"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";

interface ModernSearchBarProps {
  initial?: string;
  placeholder?: string;
  suggestions?: string[];
}

const SEARCH_SUGGESTIONS = [
  "data sharing agreements from last month",
  "agreements with healthcare data",
  "State Department agreements",
  "active DSAs by type",
  "expired agreements",
  "recent submissions"
];

export default function ModernSearchBar({ initial = "", placeholder = "Search DSAs with natural language...", suggestions = SEARCH_SUGGESTIONS }: ModernSearchBarProps) {
  const [query, setQuery] = useState(initial);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filteredSuggestions, setFilteredSuggestions] = useState<string[]>([]);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (query.length > 0) {
      const filtered = suggestions.filter(suggestion => 
        suggestion.toLowerCase().includes(query.toLowerCase())
      );
      setFilteredSuggestions(filtered.slice(0, 5));
    } else {
      setFilteredSuggestions([]);
    }
  }, [query, suggestions]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) {
      const params = new URLSearchParams();
      params.set("q", query.trim());
      router.push(`/?${params.toString()}`);
      setShowSuggestions(false);
    }
  }

  function handleSuggestionClick(suggestion: string) {
    setQuery(suggestion);
    const params = new URLSearchParams();
    params.set("q", suggestion);
    router.push(`/?${params.toString()}`);
    setShowSuggestions(false);
  }

  return (
    <div className="w-full max-w-4xl mx-auto" ref={containerRef}>
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative flex items-center">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-tertiary z-10">
            <MagnifyingGlassIcon className="h-5 w-5" aria-hidden="true" />
          </div>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setShowSuggestions(true)}
            placeholder={placeholder}
            className="search-bar-input w-full pl-14 pr-24 py-4 md-body-large md-shape-large md-elevation-1 md-motion-easing-standard md-motion-duration-medium2"
          />
          <button
            type="submit"
            className="absolute right-3 top-1/2 -translate-y-1/2 md-filled-button md-shape-medium bg-brand"
          >
            Search
          </button>
        </div>

        {/* Search Suggestions Dropdown */}
        {showSuggestions && query.length > 0 && filteredSuggestions.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-surface border border-outline md-shape-large md-elevation-2 z-50 max-h-64 overflow-y-auto">
            <div className="px-4 py-2 md-body-small text-tertiary border-b border-outline">
              Suggestions
            </div>
            {filteredSuggestions.map((suggestion, index) => (
              <button
                key={index}
                type="button"
                onClick={() => handleSuggestionClick(suggestion)}
                className="w-full text-left px-4 py-3 md-body-medium hover:bg-surface-variant md-motion-easing-standard md-motion-duration-short2 flex items-center gap-3"
              >
                <MagnifyingGlassIcon className="w-4 h-4 text-tertiary" />
                <span>{suggestion}</span>
              </button>
            ))}
          </div>
        )}
      </form>
    </div>
  );
}
