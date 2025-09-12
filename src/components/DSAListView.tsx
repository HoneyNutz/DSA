import Link from "next/link";
import { memo } from "react";
import type { DSAWithLatestOut } from "@/types/dsa";

interface DSAListViewProps {
  dsa: DSAWithLatestOut;
}

const DSAListView = memo(function DSAListView({ dsa }: DSAListViewProps) {
  return (
    <div className="flex items-center justify-between py-4 border-b border-gray-100 hover:bg-gray-50 transition-colors">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3">
          <Link href={`/dsas/${dsa.id}`} className="text-lg font-medium link-brand truncate">
            {dsa.title}
          </Link>
          <div className="flex gap-1">
            {dsa.submitting_office && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-[var(--brand-primary)]/10 text-[var(--brand-primary)]">
                {dsa.submitting_office}
              </span>
            )}
            {dsa.dsa_type && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-[var(--brand-secondary)]/10 text-[var(--brand-secondary)]">
                {dsa.dsa_type}
              </span>
            )}
          </div>
        </div>
        {dsa.summary && (
          <p className="mt-1 text-sm text-gray-600 line-clamp-1">{dsa.summary}</p>
        )}
      </div>
      <div className="flex items-center gap-4 text-xs text-gray-500">
        <div>Updated: {new Date(dsa.updated_at).toLocaleDateString()}</div>
        {dsa.latest_version && (
          <div className="font-medium">v{dsa.latest_version.version_number}</div>
        )}
        <div className="px-2 py-1 rounded-full bg-gray-100 text-gray-700">
          {dsa.status}
        </div>
      </div>
    </div>
  );
});

export default DSAListView;
