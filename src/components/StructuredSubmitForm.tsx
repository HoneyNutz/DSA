"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/config";
import type { DSAContent, AmendmentItem } from "@/types/dsa";

// Type helpers for optional nested sections
type DataSection = NonNullable<DSAContent["data"]>;
type SharingSection = NonNullable<DSAContent["sharing"]>;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="md-elevated-card">
      <h3 className="md-title-medium font-semibold">{title}</h3>
      <div className="mt-3 grid grid-cols-1 gap-3">{children}</div>
    </div>
  );
}

export default function StructuredSubmitForm({ onCreated }: { onCreated?: (dsaId: string, content: DSAContent) => void }) {
  const router = useRouter();

  // Top-level DSA metadata
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [submittingOffice, setSubmittingOffice] = useState("");
  const [dsaType, setDsaType] = useState("");

  // Parties
  const [providerOrg, setProviderOrg] = useState("");
  const [recipientOrg, setRecipientOrg] = useState("");
  const [providerContact, setProviderContact] = useState({ name: "", email: "", phone: "", title: "" });
  const [recipientContact, setRecipientContact] = useState({ name: "", email: "", phone: "", title: "" });

  // Dates
  const [effectiveDate, setEffectiveDate] = useState("");
  const [expirationDate, setExpirationDate] = useState("");

  // Purpose & scope & legal
  const [purpose, setPurpose] = useState("");
  const [scope, setScope] = useState("");
  const [legalAuthority, setLegalAuthority] = useState("");

  // Data
  const [dataDescription, setDataDescription] = useState("");
  const [dataElements, setDataElements] = useState(""); // comma-separated
  const [dataSensitivity, setDataSensitivity] = useState("Confidential");
  const [dataCategories, setDataCategories] = useState(""); // comma-separated

  // Sharing
  const [sharingFrequency, setSharingFrequency] = useState("one-time");
  const [sharingFrequencyDetails, setSharingFrequencyDetails] = useState("");
  const [transmissionMethod, setTransmissionMethod] = useState("API");
  const [dataFlowDescription, setDataFlowDescription] = useState("");

  // Security
  const [encTransit, setEncTransit] = useState(true);
  const [encRest, setEncRest] = useState(true);
  const [authentication, setAuthentication] = useState("");
  const [accessControls, setAccessControls] = useState("");
  const [loggingMonitoring, setLoggingMonitoring] = useState("");

  // Privacy
  const [useLimitations, setUseLimitations] = useState("");
  const [reDisclosure, setReDisclosure] = useState("");
  const [privacyAct, setPrivacyAct] = useState(false);

  // Retention
  const [retentionPeriod, setRetentionPeriod] = useState("");
  const [disposalMethod, setDisposalMethod] = useState("");

  // Incident response
  const [incidentTimeline, setIncidentTimeline] = useState("");
  const [incidentEmail, setIncidentEmail] = useState("");

  // Terms
  const [termination, setTermination] = useState("");
  const [termsAmendments, setTermsAmendments] = useState("");

  // Approvals
  const [provSign, setProvSign] = useState({ name: "", title: "", date: "" });
  const [recSign, setRecSign] = useState({ name: "", title: "", date: "" });

  // Amendments (with optional related document IDs)
  type AmendmentDraft = {
    title: string;
    description: string;
    effective_date: string;
    related_doc_ids_text: string; // comma-separated doc IDs
  };
  const [amendmentsList, setAmendmentsList] = useState<AmendmentDraft[]>([]);
  const addAmendment = () => setAmendmentsList((a) => [...a, { title: "", description: "", effective_date: "", related_doc_ids_text: "" }]);
  const removeAmendment = (idx: number) => setAmendmentsList((a) => a.filter((_x: AmendmentDraft, i: number) => i !== idx));

  // Dev identity
  const [devEmail, setDevEmail] = useState("dev@example.com");
  const [devSub, setDevSub] = useState("dev-user");
  const [devName, setDevName] = useState("Developer");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const content: DSAContent = {
      parties: {
        provider_org: providerOrg || undefined,
        recipient_org: recipientOrg || undefined,
        provider_contact: providerContact,
        recipient_contact: recipientContact,
      },
      dates: { effective_date: effectiveDate || undefined, expiration_date: expirationDate || undefined },
      purpose: purpose || undefined,
      scope: scope || undefined,
      legal_authority: legalAuthority || undefined,
      data: {
        description: dataDescription || undefined,
        elements: dataElements
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        sensitivity: dataSensitivity as DataSection["sensitivity"],
        categories: dataCategories
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      },
      sharing: {
        frequency: sharingFrequency as SharingSection["frequency"],
        frequency_details: sharingFrequencyDetails || undefined,
        transmission_method: transmissionMethod as SharingSection["transmission_method"],
        data_flow_description: dataFlowDescription || undefined,
      },
      security: {
        encryption_in_transit: encTransit,
        encryption_at_rest: encRest,
        authentication: authentication || undefined,
        access_controls: accessControls || undefined,
        logging_monitoring: loggingMonitoring || undefined,
      },
      privacy: {
        use_limitations: useLimitations || undefined,
        re_disclosure: reDisclosure || undefined,
        privacy_act_applicability: privacyAct,
      },
      retention: { period: retentionPeriod || undefined, disposal_method: disposalMethod || undefined },
      incident_response: { notification_timeline: incidentTimeline || undefined, contact_email: incidentEmail || undefined },
      terms: { termination: termination || undefined, amendments: termsAmendments || undefined },
      approvals: { provider_signatory: provSign, recipient_signatory: recSign },
      amendments: amendmentsList.map<AmendmentItem>((a: AmendmentDraft) => ({
        title: a.title || undefined,
        description: a.description || undefined,
        effective_date: a.effective_date || undefined,
        related_document_ids: a.related_doc_ids_text
          .split(",")
          .map((s: string) => s.trim())
          .filter(Boolean),
      })),
    };

    setLoading(true);
    try {
      const res = await api("/api/dsas", {
        method: "POST",
        headers: {
          "x-dev-email": devEmail,
          "x-dev-sub": devSub,
          "x-dev-name": devName,
        },
        body: JSON.stringify({
          title,
          summary: summary || undefined,
          submitting_office: submittingOffice || undefined,
          dsa_type: dsaType || undefined,
          initial_version: {
            content_json: content as unknown as Record<string, unknown>,
            changelog: "initial",
          },
        }),
      });
      if (!res.ok) {
        const t = await res.text();
        throw new Error(`Failed (${res.status}): ${t}`);
      }
      const data = await res.json();
      if (onCreated) {
        onCreated(data.id as string, content);
      } else {
        router.push(`/dsas/${data.id}`);
      }
    } catch (err: any) {
      setError(err?.message ?? "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 grid grid-cols-1 gap-4">
      {error && (
        <div className="bg-error/10 border border-error/20 md-shape-small p-3 md-body-medium text-error">{error}</div>
      )}

      <Section title="Basic Info">
        <div>
          <label className="block md-label-large font-medium text-secondary">Title</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} required className="mt-1 w-full input" />
        </div>
        <div>
          <label className="block md-label-large font-medium text-secondary">Summary</label>
          <textarea value={summary} onChange={(e) => setSummary(e.target.value)} rows={3} className="mt-1 w-full input" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block md-label-large font-medium text-secondary">Submitting Office</label>
            <input value={submittingOffice} onChange={(e) => setSubmittingOffice(e.target.value)} className="mt-1 w-full input" />
          </div>
          <div>
            <label className="block md-label-large font-medium text-secondary">DSA Type</label>
            <input value={dsaType} onChange={(e) => setDsaType(e.target.value)} className="mt-1 w-full input" />
          </div>
        </div>
      </Section>

      <Section title="Parties">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block md-label-large font-medium text-secondary">Provider Organization</label>
            <input value={providerOrg} onChange={(e) => setProviderOrg(e.target.value)} className="mt-1 w-full input" />
          </div>
          <div>
            <label className="block md-label-large font-medium text-secondary">Recipient Organization</label>
            <input value={recipientOrg} onChange={(e) => setRecipientOrg(e.target.value)} className="mt-1 w-full input" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="card-nested">
            <div className="md-label-large font-medium text-primary">Provider Contact</div>
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input placeholder="Name" value={providerContact.name} onChange={(e) => setProviderContact({ ...providerContact, name: e.target.value })} className="input md-body-medium" />
              <input placeholder="Title" value={providerContact.title} onChange={(e) => setProviderContact({ ...providerContact, title: e.target.value })} className="input md-body-medium" />
              <input placeholder="Email" value={providerContact.email} onChange={(e) => setProviderContact({ ...providerContact, email: e.target.value })} className="input md-body-medium" />
              <input placeholder="Phone" value={providerContact.phone} onChange={(e) => setProviderContact({ ...providerContact, phone: e.target.value })} className="input md-body-medium" />
            </div>
          </div>
          <div className="card-nested">
            <div className="md-label-large font-medium text-primary">Recipient Contact</div>
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input placeholder="Name" value={recipientContact.name} onChange={(e) => setRecipientContact({ ...recipientContact, name: e.target.value })} className="input md-body-medium" />
              <input placeholder="Title" value={recipientContact.title} onChange={(e) => setRecipientContact({ ...recipientContact, title: e.target.value })} className="input md-body-medium" />
              <input placeholder="Email" value={recipientContact.email} onChange={(e) => setRecipientContact({ ...recipientContact, email: e.target.value })} className="input md-body-medium" />
              <input placeholder="Phone" value={recipientContact.phone} onChange={(e) => setRecipientContact({ ...recipientContact, phone: e.target.value })} className="input md-body-medium" />
            </div>
          </div>
        </div>
      </Section>

      <Section title="Dates">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block md-label-large font-medium text-secondary">Effective Date</label>
            <input type="date" value={effectiveDate} onChange={(e) => setEffectiveDate(e.target.value)} className="mt-1 w-full input" />
          </div>
          <div>
            <label className="block md-label-large font-medium text-secondary">Expiration Date</label>
            <input type="date" value={expirationDate} onChange={(e) => setExpirationDate(e.target.value)} className="mt-1 w-full input" />
          </div>
        </div>
      </Section>

      <Section title="Purpose & Scope">
        <div>
          <label className="block md-label-large font-medium text-secondary">Purpose</label>
          <textarea value={purpose} onChange={(e) => setPurpose(e.target.value)} rows={3} className="mt-1 w-full input" />
        </div>
        <div>
          <label className="block md-label-large font-medium text-secondary">Scope</label>
          <textarea value={scope} onChange={(e) => setScope(e.target.value)} rows={3} className="mt-1 w-full input" />
        </div>
        <div>
          <label className="block md-label-large font-medium text-secondary">Legal Authority</label>
          <textarea value={legalAuthority} onChange={(e) => setLegalAuthority(e.target.value)} rows={3} className="mt-1 w-full input" />
        </div>
      </Section>

      <Section title="Data Description">
        <div>
          <label className="block md-label-large font-medium text-secondary">Data Description</label>
          <textarea value={dataDescription} onChange={(e) => setDataDescription(e.target.value)} rows={3} className="mt-1 w-full input" />
        </div>
        <div>
          <label className="block md-label-large font-medium text-secondary">Data Elements</label>
          <input placeholder="Comma-separated list" value={dataElements} onChange={(e) => setDataElements(e.target.value)} className="mt-1 w-full input" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block md-label-large font-medium text-secondary">Data Sensitivity</label>
            <select value={dataSensitivity} onChange={(e) => setDataSensitivity(e.target.value)} className="mt-1 w-full input">
              <option>Public</option>
              <option>Confidential</option>
              <option>PII</option>
              <option>PHI</option>
              <option>CUI</option>
              <option>Other</option>
            </select>
          </div>
          <div>
            <label className="block md-label-large font-medium text-secondary">Data Categories</label>
            <textarea value={dataCategories} onChange={(e) => setDataCategories(e.target.value)} rows={3} className="mt-1 w-full input" />
          </div>
        </div>
      </Section>

      <Section title="Sharing & Transfer">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block md-label-large font-medium text-secondary">Frequency</label>
            <select value={sharingFrequency} onChange={(e) => setSharingFrequency(e.target.value)} className="mt-1 w-full input">
              <option value="one-time">one-time</option>
              <option value="recurring">recurring</option>
            </select>
          </div>
          <div>
            <label className="block md-label-large font-medium text-secondary">Sharing Method</label>
            <select value={transmissionMethod} onChange={(e) => setTransmissionMethod(e.target.value)} className="mt-1 w-full input">
              <option>API</option>
              <option>SFTP</option>
              <option>Secure Email</option>
              <option>Portal</option>
              <option>Other</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block md-label-large font-medium text-secondary">Frequency Details</label>
          <input value={sharingFrequencyDetails} onChange={(e) => setSharingFrequencyDetails(e.target.value)} className="mt-1 w-full input" />
        </div>
        <div>
          <label className="block md-label-large font-medium text-secondary">Data Flow Description</label>
          <textarea value={dataFlowDescription} onChange={(e) => setDataFlowDescription(e.target.value)} rows={3} className="mt-1 w-full input" />
        </div>
      </Section>

      <Section title="Security">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="inline-flex items-center gap-2 md-label-large">
            <input type="checkbox" checked={encTransit} onChange={(e) => setEncTransit(e.target.checked)} />
            Encryption in transit
          </label>
          <label className="inline-flex items-center gap-2 md-label-large">
            <input type="checkbox" checked={encRest} onChange={(e) => setEncRest(e.target.checked)} />
            Encryption at rest
          </label>
        </div>
        <div>
          <label className="block md-label-large font-medium text-secondary">Authentication</label>
          <input value={authentication} onChange={(e) => setAuthentication(e.target.value)} className="mt-1 w-full input" />
        </div>
        <div>
          <label className="block md-label-large font-medium text-secondary">Access Controls</label>
          <textarea value={accessControls} onChange={(e) => setAccessControls(e.target.value)} rows={3} className="mt-1 w-full input" />
        </div>
        <div>
          <label className="block md-label-large font-medium text-secondary">Logging & Monitoring</label>
          <input value={loggingMonitoring} onChange={(e) => setLoggingMonitoring(e.target.value)} className="mt-1 w-full input" />
        </div>
      </Section>

      <Section title="Privacy">
        <label className="inline-flex items-center gap-2 md-label-large">
          <input type="checkbox" checked={privacyAct} onChange={(e) => setPrivacyAct(e.target.checked)} />
          Privacy Act applies
        </label>
        <div>
          <label className="block md-label-large font-medium text-secondary">Use Limitations</label>
          <textarea value={useLimitations} onChange={(e) => setUseLimitations(e.target.value)} rows={3} className="mt-1 w-full input" />
        </div>
        <div>
          <label className="block md-label-large font-medium text-secondary">Privacy Safeguards</label>
          <textarea value={reDisclosure} onChange={(e) => setReDisclosure(e.target.value)} rows={3} className="mt-1 w-full input" />
        </div>
      </Section>

      <Section title="Retention & Disposal">
        <div>
          <label className="block md-label-large font-medium text-secondary">Retention Period</label>
          <input value={retentionPeriod} onChange={(e) => setRetentionPeriod(e.target.value)} className="mt-1 w-full input" />
        </div>
        <div>
          <label className="block md-label-large font-medium text-secondary">Disposal Method</label>
          <input value={disposalMethod} onChange={(e) => setDisposalMethod(e.target.value)} className="mt-1 w-full input" />
        </div>
      </Section>

      <Section title="Incident Response">
        <div>
          <label className="block md-label-large font-medium text-secondary">Notification Timeline</label>
          <input value={incidentTimeline} onChange={(e) => setIncidentTimeline(e.target.value)} className="mt-1 w-full input" />
        </div>
        <div>
          <label className="block md-label-large font-medium text-secondary">Contact Email</label>
          <input value={incidentEmail} onChange={(e) => setIncidentEmail(e.target.value)} className="mt-1 w-full input" />
        </div>
      </Section>

      <Section title="Terms">
        <div>
          <label className="block md-label-large font-medium text-secondary">Termination</label>
          <textarea value={termination} onChange={(e) => setTermination(e.target.value)} rows={3} className="mt-1 w-full input" />
        </div>
        <div>
          <label className="block md-label-large font-medium text-secondary">Amendments (text)</label>
          <textarea value={termsAmendments} onChange={(e) => setTermsAmendments(e.target.value)} rows={3} className="mt-1 w-full input" />
        </div>
      </Section>

      <Section title="Amendments (with optional attachments)">
        <div className="space-y-3">
          {amendmentsList.map((a: AmendmentDraft, idx: number) => (
            <div key={idx} className="md-elevated-card">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block md-label-large font-medium text-secondary">Amendment Title</label>
                  <input
                    value={a.title}
                    onChange={(e) => {
                      const updated = [...amendmentsList];
                      updated[idx].title = e.target.value;
                      setAmendmentsList(updated);
                    }}
                    className="mt-1 w-full input"
                  />
                </div>
                <div>
                  <label className="block md-label-large font-medium text-secondary">Effective Date</label>
                  <input
                    type="date"
                    value={a.effective_date}
                    onChange={(e) => {
                      const updated = [...amendmentsList];
                      updated[idx].effective_date = e.target.value;
                      setAmendmentsList(updated);
                    }}
                    className="mt-1 w-full input"
                  />
                </div>
              </div>
              <div>
                <label className="block md-label-large font-medium text-secondary">Amendment Description</label>
                <textarea
                  value={a.description}
                  onChange={(e) => {
                    const updated = [...amendmentsList];
                    updated[idx].description = e.target.value;
                    setAmendmentsList(updated);
                  }}
                  rows={2}
                  className="mt-1 w-full input"
                />
              </div>
              <div>
                <label className="block md-label-large font-medium text-secondary">Related Document IDs</label>
                <input
                  placeholder="Comma-separated list"
                  value={a.related_doc_ids_text}
                  onChange={(e) => {
                    const updated = [...amendmentsList];
                    updated[idx].related_doc_ids_text = e.target.value;
                    setAmendmentsList(updated);
                  }}
                  className="mt-1 w-full input"
                />
              </div>
              <div className="mt-2">
                <button type="button" onClick={() => removeAmendment(idx)} className="md-text-button text-error hover:bg-error/10 md-label-large">
                  Remove
                </button>
              </div>
            </div>
          ))}
          <button type="button" onClick={addAmendment} className="md-outlined-button md-label-large">+ Add amendment</button>
        </div>
      </Section>

      <Section title="Approvals">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="card-nested">
            <div className="md-label-large font-medium text-primary">Provider Signatory</div>
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input placeholder="Name" value={provSign.name} onChange={(e) => setProvSign({ ...provSign, name: e.target.value })} className="input md-body-medium" />
              <input placeholder="Title" value={provSign.title} onChange={(e) => setProvSign({ ...provSign, title: e.target.value })} className="input md-body-medium" />
              <input type="date" placeholder="Date" value={provSign.date} onChange={(e) => setProvSign({ ...provSign, date: e.target.value })} className="input md-body-medium" />
            </div>
          </div>
          <div className="card-nested">
            <div className="md-label-large font-medium text-primary">Recipient Signatory</div>
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input placeholder="Name" value={recSign.name} onChange={(e) => setRecSign({ ...recSign, name: e.target.value })} className="input md-body-medium" />
              <input placeholder="Title" value={recSign.title} onChange={(e) => setRecSign({ ...recSign, title: e.target.value })} className="input md-body-medium" />
              <input type="date" placeholder="Date" value={recSign.date} onChange={(e) => setRecSign({ ...recSign, date: e.target.value })} className="input md-body-medium" />
            </div>
          </div>
        </div>
      </Section>

      <div className="rounded-md border border-yellow-200 bg-yellow-50 p-3">
        <div className="md-label-medium text-secondary">Dev identity (for development mode):</div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input placeholder="Email" value={devEmail} onChange={(e) => setDevEmail(e.target.value)} className="input md-body-small" />
          <input placeholder="Sub" value={devSub} onChange={(e) => setDevSub(e.target.value)} className="input md-body-small" />
          <input placeholder="Name" value={devName} onChange={(e) => setDevName(e.target.value)} className="input md-body-small" />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button type="submit" disabled={loading} className="md-filled-button w-full md-label-large">
          {loading ? "Creating..." : "Create DSA"}
        </button>
      </div>
    </form>
  );
}
