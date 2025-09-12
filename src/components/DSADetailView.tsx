import Link from "next/link";
import type { DSAWithLatestOut } from "@/types/dsa";

interface DSADetailViewProps {
  dsa: DSAWithLatestOut;
}

export default function DSADetailView({ dsa }: DSADetailViewProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <Link href={`/dsas/${dsa.id}`} className="text-xl font-semibold link-brand hover:underline">
            {dsa.title}
          </Link>
          {dsa.summary && (
            <p className="mt-2 text-gray-600 line-clamp-3">{dsa.summary}</p>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            {dsa.submitting_office && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] border border-[var(--brand-primary)]/20">
                {dsa.submitting_office}
              </span>
            )}
            {dsa.dsa_type && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-[var(--brand-secondary)]/10 text-[var(--brand-secondary)] border border-[var(--brand-secondary)]/20">
                {dsa.dsa_type}
              </span>
            )}
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-700">
              Status: {dsa.status}
            </span>
          </div>
        </div>
        <div className="text-right text-sm text-gray-500 space-y-1">
          <div>Created: {new Date(dsa.created_at).toLocaleDateString()}</div>
          <div>Updated: {new Date(dsa.updated_at).toLocaleDateString()}</div>
          {dsa.latest_version && (
            <div className="font-medium text-[var(--brand-primary)]">
              Version {dsa.latest_version.version_number}
            </div>
          )}
        </div>
      </div>
      
      {dsa.latest_version?.content_json && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Latest Content Preview</h4>
          <div className="text-sm text-gray-600 bg-gray-50 rounded-md p-3">
            {typeof dsa.latest_version.content_json === 'object' ? (
              <pre className="whitespace-pre-wrap text-xs">
                {JSON.stringify(dsa.latest_version.content_json, null, 2).slice(0, 200)}
                {JSON.stringify(dsa.latest_version.content_json, null, 2).length > 200 && '...'}
              </pre>
            ) : (
              <span>{String(dsa.latest_version.content_json).slice(0, 200)}...</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
