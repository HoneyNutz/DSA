"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDownIcon, ChevronUpIcon, XMarkIcon } from "@heroicons/react/24/outline";

interface AdvancedFiltersProps {
  facets: {
    submitting_offices: string[];
    dsa_types: string[];
  };
  onFiltersChange?: (filters: Record<string, string | undefined>) => void;
}

interface FilterSection {
  id: string;
  title: string;
  options: string[];
  selectedValues: string[];
  isExpanded: boolean;
}

export default function AdvancedFilters({ facets, onFiltersChange }: AdvancedFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [sections, setSections] = useState<FilterSection[]>([
    {
      id: "submitting_office",
      title: "Submitting Office",
      options: facets.submitting_offices,
      selectedValues: searchParams.get("submitting_office")?.split(",").filter(Boolean) || [],
      isExpanded: true,
    },
    {
      id: "dsa_type",
      title: "DSA Type",
      options: facets.dsa_types,
      selectedValues: searchParams.get("dsa_type")?.split(",").filter(Boolean) || [],
      isExpanded: true,
    },
  ]);

  const [ageRange, setAgeRange] = useState({
    min: searchParams.get("min_age_days") || "",
    max: searchParams.get("max_age_days") || "",
  });

  useEffect(() => {
    setSections(prev => prev.map(section => ({
      ...section,
      options: section.id === "submitting_office" ? facets.submitting_offices : facets.dsa_types,
    })));
  }, [facets]);

  const toggleSection = (sectionId: string) => {
    setSections(prev => prev.map(section => 
      section.id === sectionId 
        ? { ...section, isExpanded: !section.isExpanded }
        : section
    ));
  };

  const toggleFilter = (sectionId: string, value: string) => {
    setSections(prev => prev.map(section => {
      if (section.id === sectionId) {
        const isSelected = section.selectedValues.includes(value);
        const newSelectedValues = isSelected
          ? section.selectedValues.filter(v => v !== value)
          : [...section.selectedValues, value];
        
        // Apply filter immediately
        setTimeout(() => {
          const params = new URLSearchParams(searchParams.toString());
          
          // Clear existing filter params
          params.delete("submitting_office");
          params.delete("dsa_type");
          
          // Apply new filters from all sections
          const updatedSections = prev.map(s => 
            s.id === sectionId ? { ...s, selectedValues: newSelectedValues } : s
          );
          
          updatedSections.forEach(s => {
            if (s.selectedValues.length > 0) {
              params.set(s.id, s.selectedValues.join(","));
            }
          });
          
          // Preserve age range filters
          if (ageRange.min) params.set("min_age_days", ageRange.min);
          if (ageRange.max) params.set("max_age_days", ageRange.max);
          
          router.push(`/?${params.toString()}`);
        }, 0);
        
        return { ...section, selectedValues: newSelectedValues };
      }
      return section;
    }));
  };

  const clearSection = (sectionId: string) => {
    setSections(prev => prev.map(section => {
      if (section.id === sectionId) {
        // Apply filter immediately
        setTimeout(() => {
          const params = new URLSearchParams(searchParams.toString());
          params.delete(sectionId);
          router.push(`/?${params.toString()}`);
        }, 0);
        
        return { ...section, selectedValues: [] };
      }
      return section;
    }));
  };

  const clearAllFilters = () => {
    setSections(prev => prev.map(section => ({ ...section, selectedValues: [] })));
    setAgeRange({ min: "", max: "" });
    
    // Apply immediately
    setTimeout(() => {
      router.push("/");
    }, 0);
  };

  const applyFilters = () => {
    const params = new URLSearchParams(searchParams.toString());
    
    // Clear existing filter params
    params.delete("submitting_office");
    params.delete("dsa_type");
    params.delete("min_age_days");
    params.delete("max_age_days");
    
    // Apply new filters
    sections.forEach(section => {
      if (section.selectedValues.length > 0) {
        params.set(section.id, section.selectedValues.join(","));
      }
    });
    
    if (ageRange.min) params.set("min_age_days", ageRange.min);
    if (ageRange.max) params.set("max_age_days", ageRange.max);
    
    router.push(`/?${params.toString()}`);
  };

  const hasActiveFilters = sections.some(s => s.selectedValues.length > 0) || ageRange.min || ageRange.max;

  return (
    <div className="md-elevated-card p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="md-title-large font-semibold">Filter Results</h3>
        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="md-text-button md-label-medium text-brand-accent"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Age Range Filter */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="md-title-medium font-medium">Age Range (Days)</h4>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="md-body-small text-tertiary">Min Days</label>
            <input
              type="number"
              value={ageRange.min}
              onChange={(e) => setAgeRange(prev => ({ ...prev, min: e.target.value }))}
              placeholder="0"
              className="w-full mt-1 px-3 py-2 md-shape-small border border-outline bg-surface text-primary md-body-medium focus:border-brand focus:outline-none"
            />
          </div>
          <div>
            <label className="md-body-small text-tertiary">Max Days</label>
            <input
              type="number"
              value={ageRange.max}
              onChange={(e) => setAgeRange(prev => ({ ...prev, max: e.target.value }))}
              placeholder="365"
              className="w-full mt-1 px-3 py-2 md-shape-small border border-outline bg-surface text-primary md-body-medium focus:border-brand focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Dynamic Filter Sections */}
      {sections.map((section) => (
        <div key={section.id} className="space-y-3">
          <div className="flex items-center justify-between">
            <button
              onClick={() => toggleSection(section.id)}
              className="flex items-center gap-2 md-title-medium font-medium hover:text-brand md-motion-easing-standard md-motion-duration-short2"
            >
              {section.title}
              {section.isExpanded ? (
                <ChevronUpIcon className="w-4 h-4" />
              ) : (
                <ChevronDownIcon className="w-4 h-4" />
              )}
            </button>
            {section.selectedValues.length > 0 && (
              <button
                onClick={() => clearSection(section.id)}
                className="md-text-button md-label-small text-brand-accent"
              >
                Clear ({section.selectedValues.length})
              </button>
            )}
          </div>

          {section.isExpanded && (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {section.options.length === 0 ? (
                <div className="md-body-medium text-tertiary py-2">No options available</div>
              ) : (
                section.options.map((option) => (
                  <label
                    key={option}
                    className="flex items-center gap-3 cursor-pointer hover:bg-surface-variant md-shape-small p-2 md-motion-easing-standard md-motion-duration-short2"
                  >
                    <input
                      type="checkbox"
                      checked={section.selectedValues.includes(option)}
                      onChange={() => toggleFilter(section.id, option)}
                      className="w-4 h-4 text-brand bg-surface border-outline rounded focus:ring-brand focus:ring-2"
                    />
                    <span className="md-body-medium flex-1">{option}</span>
                    <span className="md-body-small text-tertiary">
                      ({Math.floor(Math.random() * 50) + 1})
                    </span>
                  </label>
                ))
              )}
            </div>
          )}
        </div>
      ))}

      {/* Age Range Apply Button */}
      <div className="pt-4 border-t border-outline">
        <button
          onClick={applyFilters}
          className="w-full md-filled-button md-label-large bg-brand"
        >
          Apply Age Range
        </button>
      </div>
    </div>
  );
}
