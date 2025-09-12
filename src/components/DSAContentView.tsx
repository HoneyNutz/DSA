"use client";

import type { DSAContent } from "@/types/dsa";
import { api } from "@/lib/config";
import { useEffect, useState } from "react";
import type { DocumentOut } from "@/types/dsa";

function Row({ label, value }: { label: string; value?: string | string[] | boolean | null }) {
  if (value === undefined || value === null || value === "" || (Array.isArray(value) && value.length === 0)) return null;
  const display = Array.isArray(value) ? value.join(", ") : typeof value === "boolean" ? (value ? "Yes" : "No") : value;
  return (
    <div className="grid grid-cols-12 gap-2 text-sm">
      <div className="col-span-4 md:col-span-3 text-secondary">{label}</div>
      <div className="col-span-8 md:col-span-9 text-primary">{display}</div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="card">
      <h3 className="text-base font-semibold">{title}</h3>
      <div className="mt-3 space-y-2">{children}</div>
    </div>
  );
}

export default function DSAContentView({ content, dsaId }: { content: unknown; dsaId?: string }) {
  let c: DSAContent | null = null;
  try {
    c = content as DSAContent;
  } catch {
    c = null;
  }

  if (!c || !c.parties) {
    // Fallback: show JSON
    return (
      <pre className="mt-3 rounded bg-tertiary p-3 text-sm overflow-auto text-primary">{JSON.stringify(content, null, 2)}</pre>
    );
  }

  async function download(documentId: string) {
    const res = await api(`/api/documents/${documentId}/download_url`, { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    window.open(data.download_url, "_blank");
  }

  // Optional: load document metadata for friendly display when we know the DSA
  const [docsMap, setDocsMap] = useState<Record<string, DocumentOut>>({});
  useEffect(() => {
    let cancelled = false;
    async function loadDocs() {
      if (!dsaId) return;
      try {
        const res = await api(`/api/dsas/${dsaId}/documents`, { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        const items = (data?.items || []) as DocumentOut[];
        const map: Record<string, DocumentOut> = {};
        for (const d of items) map[d.id] = d;
        if (!cancelled) setDocsMap(map);
      } catch {
        // ignore
      }
    }
    loadDocs();
    return () => { cancelled = true; };
  }, [dsaId]);

  return (
    <div className="grid grid-cols-1 gap-4">
      <Card title="Parties">
        <Row label="Provider Organization" value={c.parties.provider_org} />
        <Row label="Recipient Organization" value={c.parties.recipient_org} />
        {c.parties.provider_contact && (
          <>
            <Row label="Provider Contact Name" value={c.parties.provider_contact.name} />
            <Row label="Provider Contact Title" value={c.parties.provider_contact.title} />
            <Row label="Provider Contact Email" value={c.parties.provider_contact.email} />
            <Row label="Provider Contact Phone" value={c.parties.provider_contact.phone} />
          </>
        )}
        {c.parties.recipient_contact && (
          <>
            <Row label="Recipient Contact Name" value={c.parties.recipient_contact.name} />
            <Row label="Recipient Contact Title" value={c.parties.recipient_contact.title} />
            <Row label="Recipient Contact Email" value={c.parties.recipient_contact.email} />
            <Row label="Recipient Contact Phone" value={c.parties.recipient_contact.phone} />
          </>
        )}
      </Card>

      <Card title="Key Dates">
        <Row label="Effective Date" value={c.dates?.effective_date} />
        <Row label="Expiration Date" value={c.dates?.expiration_date} />
      </Card>

      <Card title="Purpose & Scope">
        <Row label="Purpose" value={c.purpose} />
        <Row label="Scope" value={c.scope} />
        <Row label="Legal Authority" value={c.legal_authority} />
      </Card>

      <Card title="Data Description">
        <Row label="Description" value={c.data?.description} />
        <Row label="Elements" value={c.data?.elements} />
        <Row label="Sensitivity" value={c.data?.sensitivity} />
        <Row label="Categories" value={c.data?.categories} />
      </Card>

      <Card title="Sharing & Transfer">
        <Row label="Frequency" value={c.sharing?.frequency} />
        <Row label="Frequency Details" value={c.sharing?.frequency_details} />
        <Row label="Transmission Method" value={c.sharing?.transmission_method} />
        <Row label="Data Flow" value={c.sharing?.data_flow_description} />
      </Card>

      <Card title="Security">
        <Row label="Encryption in Transit" value={c.security?.encryption_in_transit ?? undefined} />
        <Row label="Encryption at Rest" value={c.security?.encryption_at_rest ?? undefined} />
        <Row label="Authentication" value={c.security?.authentication} />
        <Row label="Access Controls" value={c.security?.access_controls} />
        <Row label="Logging & Monitoring" value={c.security?.logging_monitoring} />
      </Card>

      <Card title="Privacy">
        <Row label="Use Limitations" value={c.privacy?.use_limitations} />
        <Row label="Re-disclosure" value={c.privacy?.re_disclosure} />
        <Row label="Privacy Act Applies" value={c.privacy?.privacy_act_applicability ?? undefined} />
      </Card>

      <Card title="Retention & Disposal">
        <Row label="Retention Period" value={c.retention?.period} />
        <Row label="Disposal Method" value={c.retention?.disposal_method} />
      </Card>

      <Card title="Attachments (this version)">
        {c.signed_agreement_document_id ? (
          <div className="text-sm">
            <div className="text-secondary">Signed agreement</div>
            <div className="mt-1 flex items-center gap-3 flex-wrap">
              <code className="bg-tertiary px-2 py-1 rounded border border-secondary text-xs text-primary">{c.signed_agreement_document_id}</code>
              {docsMap[c.signed_agreement_document_id] && (
                <span className="text-primary">
                  {docsMap[c.signed_agreement_document_id].filename} · {new Date(docsMap[c.signed_agreement_document_id].created_at).toLocaleString()}
                </span>
              )}
              <button className="link-brand" onClick={() => download(c!.signed_agreement_document_id!)}>
                Download
              </button>
              <button
                className="link-brand"
                onClick={async () => {
                  try { await navigator.clipboard.writeText(c!.signed_agreement_document_id!); } catch {}
                }}
              >
                Copy ID
              </button>
            </div>
          </div>
        ) : (
          <div className="text-sm text-secondary">No signed agreement attached.</div>
        )}

        <div className="mt-3">
          <div className="text-sm text-secondary">Supporting documents</div>
          {Array.isArray(c.supporting_document_ids) && c.supporting_document_ids.length > 0 ? (
            <ul className="mt-1 space-y-1 text-sm">
              {c.supporting_document_ids.map((id) => (
                <li key={id} className="flex items-center gap-3 flex-wrap">
                  <code className="bg-tertiary px-2 py-1 rounded border border-secondary text-xs text-primary">{id}</code>
                  {docsMap[id] && (
                    <span className="text-primary">
                      {docsMap[id].filename} · {new Date(docsMap[id].created_at).toLocaleString()}
                    </span>
                  )}
                  <button className="link-brand" onClick={() => download(id)}>
                    Download
                  </button>
                  <button
                    className="link-brand"
                    onClick={async () => { try { await navigator.clipboard.writeText(id); } catch {} }}
                  >
                    Copy ID
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-sm text-secondary">None</div>
          )}
        </div>
      </Card>

      <Card title="Incident Response">
        <Row label="Notification Timeline" value={c.incident_response?.notification_timeline} />
        <Row label="Incident Contact Email" value={c.incident_response?.contact_email} />
      </Card>

      <Card title="Terms">
        <Row label="Termination" value={c.terms?.termination} />
        <Row label="Amendments" value={c.terms?.amendments} />
      </Card>

      <Card title="Approvals">
        {c.approvals?.provider_signatory && (
          <>
            <Row label="Provider Signatory Name" value={c.approvals.provider_signatory.name} />
            <Row label="Provider Signatory Title" value={c.approvals.provider_signatory.title} />
            <Row label="Provider Signatory Date" value={c.approvals.provider_signatory.date} />
          </>
        )}
        {c.approvals?.recipient_signatory && (
          <>
            <Row label="Recipient Signatory Name" value={c.approvals.recipient_signatory.name} />
            <Row label="Recipient Signatory Title" value={c.approvals.recipient_signatory.title} />
            <Row label="Recipient Signatory Date" value={c.approvals.recipient_signatory.date} />
          </>
        )}
      </Card>

      {Array.isArray(c.amendments) && c.amendments.length > 0 && (
        <Card title="Amendments">
          <div className="space-y-3">
            {c.amendments.map((a, idx) => (
              <div key={idx} className="card-nested">
                <Row label="Title" value={a.title} />
                <Row label="Effective Date" value={a.effective_date} />
                <Row label="Description" value={a.description} />
                <Row label="Related Document IDs" value={a.related_document_ids || []} />
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
