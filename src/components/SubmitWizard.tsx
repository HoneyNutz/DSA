"use client";

import { useCallback, useMemo, useState } from "react";
import ModernSubmitForm from "@/components/ModernSubmitForm";
import { API_URL } from "@/lib/config";
import type { DSAContent, DocumentOut, DocumentPresignOut } from "@/types/dsa";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="md-elevated-card">
      <h3 className="md-title-large mb-4">{title}</h3>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

export default function SubmitWizard() {
  const [step, setStep] = useState<"form" | "upload" | "done">("form");
  const [dsaId, setDsaId] = useState<string>("");
  const [initialContent, setInitialContent] = useState<DSAContent | null>(null);

  const [signedFile, setSignedFile] = useState<File | null>(null);
  const [supportingFiles, setSupportingFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Dev headers for AUTH_DEV_MODE
  const devHeaders = useMemo(
    () => ({
      "x-dev-email": "dev@example.com",
      "x-dev-sub": "dev-user",
      "x-dev-name": "Developer",
    }),
    []
  );

  const onCreated = useCallback((id: string, content: DSAContent) => {
    setDsaId(id);
    setInitialContent(content);
    setStep("upload");
  }, []);

  function slugify(s: string) {
    return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");
  }

  function logicalName(prefix: string, f: File) {
    const dt = new Date().toISOString().replace(/[:.]/g, "-");
    const ext = f.name.includes(".") ? f.name.split(".").pop() : "bin";
    const baseNoExt = f.name.replace(/\.[^/.]+$/, "");
    const safeBase = slugify(baseNoExt).slice(0, 50);
    // Traceable logical filename: includes DSA id, category, timestamp, and hint of original name
    const base = `dsa-${dsaId}-${prefix}-${dt}-${safeBase}.${ext}`;
    return base;
  }

  async function uploadOne(file: File): Promise<DocumentOut> {
    // 1) Presign
    const presignRes = await fetch(`${API_URL}/api/dsas/${dsaId}/documents/presign`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...devHeaders,
      },
      // Pass original filename; backend will enforce global logical naming using DSA metadata
      body: JSON.stringify({ filename: file.name, mime_type: file.type || undefined }),
    });
    if (!presignRes.ok) {
      const t = await presignRes.text();
      throw new Error(`Presign failed (${presignRes.status}): ${t}`);
    }
    const presign = (await presignRes.json()) as DocumentPresignOut;

    // 2) Upload
    const putRes = await fetch(presign.upload_url, {
      method: "PUT",
      headers: file.type ? { "content-type": file.type } : undefined,
      body: file,
    });
    if (!putRes.ok) {
      const t = await putRes.text();
      throw new Error(`Upload failed (${putRes.status}): ${t}`);
    }

    // 3) Create document
    const createRes = await fetch(`${API_URL}/api/dsas/${dsaId}/documents`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...devHeaders,
      },
      body: JSON.stringify({ filename: file.name, mime_type: file.type || undefined, storage_key: presign.storage_key }),
    });
    if (!createRes.ok) {
      const t = await createRes.text();
      throw new Error(`Create failed (${createRes.status}): ${t}`);
    }
    const doc = (await createRes.json()) as DocumentOut;
    return doc;
  }

  async function finalizeVersion(signedId?: string, supportingIds?: string[]) {
    const content = { ...(initialContent || {}) } as Record<string, any>;
    if (signedId) content.signed_agreement_document_id = signedId;
    if (supportingIds && supportingIds.length > 0) content.supporting_document_ids = supportingIds;

    const res = await fetch(`${API_URL}/api/dsas/${dsaId}/versions`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...devHeaders,
      },
      body: JSON.stringify({ content_json: content, changelog: "Add signed agreement and supporting documents" }),
    });
    if (!res.ok) {
      const t = await res.text();
      throw new Error(`Create version failed (${res.status}): ${t}`);
    }
  }

  async function onUploadAndFinish() {
    setUploading(true);
    setError(null);
    try {
      let signedId: string | undefined = undefined;
      const supportingIds: string[] = [];

      if (signedFile) {
        const doc = await uploadOne(signedFile);
        signedId = doc.id;
      }
      for (const f of supportingFiles) {
        const doc = await uploadOne(f);
        supportingIds.push(doc.id);
      }

      if (signedId || supportingIds.length > 0) {
        await finalizeVersion(signedId, supportingIds);
      }

      setStep("done");
      window.location.href = `/dsas/${dsaId}`;
    } catch (err: any) {
      setError(err?.message ?? "Unknown error");
    } finally {
      setUploading(false);
    }
  }

  if (step === "form") {
    return <ModernSubmitForm onCreated={onCreated} />;
  }

  if (step === "upload") {
    return (
      <div className="grid grid-cols-1 gap-4">
        <Section title="Attach Documents (Optional)">
          <div>
            <label className="block md-label-large font-medium text-secondary mb-2">Signed Agreement</label>
            <input
              type="file"
              onChange={(e) => setSignedFile(e.target.files && e.target.files[0] ? e.target.files[0] : null)}
            />
            {signedFile && (
              <div className="md-body-medium text-secondary mt-2 p-3 bg-info/10 md-shape-small">
                Selected: {signedFile.name}
              </div>
            )}
          </div>
          <div>
            <label className="block md-label-large font-medium text-secondary mb-2">Supporting Documents</label>
            <input
              type="file"
              multiple
              onChange={(e) => setSupportingFiles(e.target.files ? Array.from(e.target.files) : [])}
            />
            {supportingFiles.length > 0 && (
              <div className="md-body-medium text-secondary mt-2 p-3 bg-info/10 md-shape-small">
                {supportingFiles.length} file(s) selected: {supportingFiles.map(f => f.name).join(", ")}
              </div>
            )}
          </div>
          {error && (
            <div className="status-error md-shape-small p-3 md-body-medium">{error}</div>
          )}
          <div className="flex items-center gap-4 pt-4">
            <button
              className="md-filled-button md-label-large bg-brand"
              disabled={!signedFile && supportingFiles.length === 0}
              onClick={onUploadAndFinish}
            >
              {uploading ? "Uploading..." : "Finish & Upload Documents"}
            </button>
            <button
              className="md-outlined-button"
              disabled={uploading}
              onClick={() => {
                setStep("done");
                window.location.href = `/dsas/${dsaId}`;
              }}
            >
              Skip attachments
            </button>
          </div>
        </Section>
      </div>
    );
  }

  return (
    <div className="md-elevated-card text-center">
      <div className="md-title-large font-medium text-success mb-2">Submission Complete!</div>
      <div className="md-body-large text-secondary">Your DSA has been created successfully.</div>
    </div>
  );
}
