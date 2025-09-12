"use client";

import { useState } from "react";

export type ViewMode = "cards" | "list" | "detail";

interface ViewModeToggleProps {
  value: ViewMode;
  onChange: (mode: ViewMode) => void;
}

export default function ViewModeToggle({ value, onChange }: ViewModeToggleProps) {
  return (
    <div className="flex rounded-lg border border-gray-200 bg-white p-1">
      <button
        type="button"
        onClick={() => onChange("cards")}
        className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
          value === "cards"
            ? "bg-[var(--brand-primary)] text-white"
            : "text-gray-600 hover:text-gray-900"
        }`}
      >
        <svg className="w-4 h-4 inline mr-1" fill="currentColor" viewBox="0 0 20 20">
          <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
        Cards
      </button>
      <button
        type="button"
        onClick={() => onChange("list")}
        className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
          value === "list"
            ? "bg-[var(--brand-primary)] text-white"
            : "text-gray-600 hover:text-gray-900"
        }`}
      >
        <svg className="w-4 h-4 inline mr-1" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
        </svg>
        List
      </button>
      <button
        type="button"
        onClick={() => onChange("detail")}
        className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
          value === "detail"
            ? "bg-[var(--brand-primary)] text-white"
            : "text-gray-600 hover:text-gray-900"
        }`}
      >
        <svg className="w-4 h-4 inline mr-1" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 0v12h8V4H6z" clipRule="evenodd" />
        </svg>
        Detail
      </button>
    </div>
  );
}
