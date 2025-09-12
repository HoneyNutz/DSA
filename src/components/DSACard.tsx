import Link from "next/link";
import { memo } from "react";
import type { DSAWithLatestOut } from "@/types/dsa";

const DSACard = memo(function DSACard({ dsa }: { dsa: DSAWithLatestOut }) {
  return (
    <div className="md-elevated-card md-motion-easing-standard md-motion-duration-short4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="md-title-large">
            <Link href={`/dsas/${dsa.id}`} className="link-brand">
              {dsa.title}
            </Link>
          </h3>
          {dsa.summary && (
            <p className="mt-1 md-body-medium text-secondary line-clamp-2">{dsa.summary}</p>
          )}
        </div>
        <div className="text-right md-label-small text-tertiary whitespace-nowrap">
          <div>Updated: {new Date(dsa.updated_at).toLocaleDateString()}</div>
          {dsa.latest_version && (
            <div>v{dsa.latest_version.version_number}</div>
          )}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2 md-label-small">
        {dsa.submitting_office && (
          <span className="brand-badge md-label-medium">{dsa.submitting_office}</span>
        )}
        {dsa.dsa_type && (
          <span className="brand-gold-badge md-label-medium">
            {dsa.dsa_type}
          </span>
        )}
        <span className={`md-shape-full px-3 py-1 md-label-medium ${
          dsa.status === 'active' ? 'status-success' :
          dsa.status === 'draft' ? 'status-warning' :
          dsa.status === 'expired' ? 'status-error' :
          'bg-tertiary text-secondary'
        }`}>Status: {dsa.status}</span>
      </div>
    </div>
  );
});

export default DSACard;
