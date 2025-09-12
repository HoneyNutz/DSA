"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function SearchBar({
  initial,
  placeholder = "Search DSAs...",
}: {
  initial?: string;
  placeholder?: string;
}) {
  const [q, setQ] = useState(initial ?? "");
  const router = useRouter();

  function go() {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    router.push(`/search${params.toString() ? `?${params.toString()}` : ""}`);
  }

  return (
    <div className="flex w-full gap-2">
      <input
        type="text"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && go()}
        placeholder={placeholder}
        className="flex-1 rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-[var(--brand-primary)] transition-colors"
      />
      <button
        onClick={go}
        className="btn-primary"
      >
        Search
      </button>
    </div>
  );
}
