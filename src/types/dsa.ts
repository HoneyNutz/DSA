export interface DSAVersionOut {
  id: string;
  version_number: number;
  content_json: Record<string, unknown>;
  changelog?: string | null;
  created_by: string;
  created_at: string; // ISO string
}

export interface DSAOut {
  id: string;
  title: string;
  summary?: string | null;
  submitting_office?: string | null;
  dsa_type?: string | null;
  status: string;
  created_by: string;
  created_at: string; // ISO
  updated_at: string; // ISO
}

export interface DSAWithLatestOut extends DSAOut {
  latest_version?: DSAVersionOut | null;
}

export interface DSAListResponse {
  items: DSAWithLatestOut[];
  total: number;
}

export interface DSAVersionsListResponse {
  items: DSAVersionOut[];
  total: number;
}

export interface DSAFacetsResponse {
  submitting_offices: string[];
  dsa_types: string[];
  age_counts: {
    last30: number;
    last90: number;
    last365: number;
    older365: number;
  };
}

// Documents
export interface DocumentPresignOut {
  upload_url: string;
  storage_key: string;
}

export interface DocumentOut {
  id: string;
  dsa_id?: string | null;
  appendix_id?: string | null;
  filename: string;
  mime_type?: string | null;
  storage_key: string;
  uploaded_by: string;
  created_at: string;
}

export interface DocumentListResponse {
  items: DocumentOut[];
  total: number;
}

export interface DocumentVersionOut {
  id: string;
  version_number: number;
  storage_key: string;
  checksum?: string | null;
  created_at: string;
}

export interface DownloadUrlResponse {
  download_url: string;
}

// Structured content JSON captured from the DSA form
export interface DSAContent {
  parties: {
    provider_org?: string;
    recipient_org?: string;
    provider_contact?: { name?: string; email?: string; phone?: string; title?: string };
    recipient_contact?: { name?: string; email?: string; phone?: string; title?: string };
  };
  dates?: { effective_date?: string; expiration_date?: string };
  purpose?: string;
  scope?: string;
  legal_authority?: string;
  data?: {
    description?: string;
    elements?: string[];
    sensitivity?: "Public" | "Confidential" | "PII" | "PHI" | "CUI" | "Other";
    categories?: string[];
  };
  sharing?: {
    frequency?: "one-time" | "recurring";
    frequency_details?: string;
    transmission_method?: "API" | "SFTP" | "Secure Email" | "Portal" | "Other";
    data_flow_description?: string;
  };
  security?: {
    encryption_in_transit?: boolean;
    encryption_at_rest?: boolean;
    authentication?: string;
    access_controls?: string;
    logging_monitoring?: string;
  };
  privacy?: {
    use_limitations?: string;
    re_disclosure?: string;
    privacy_act_applicability?: boolean;
  };
  retention?: { period?: string; disposal_method?: string };
  incident_response?: { notification_timeline?: string; contact_email?: string };
  terms?: { termination?: string; amendments?: string };
  // Attachments associated with this version
  signed_agreement_document_id?: string;
  supporting_document_ids?: string[];
  amendments?: AmendmentItem[];
  approvals?: {
    provider_signatory?: { name?: string; title?: string; date?: string };
    recipient_signatory?: { name?: string; title?: string; date?: string };
  };
}

export interface AmendmentItem {
  title?: string;
  description?: string;
  effective_date?: string;
  related_document_ids?: string[]; // Document IDs uploaded to this DSA and associated with the amendment
}
// Appendices
export interface AppendixVersionOut {
  id: string;
  version_number: number;
  content_json: Record<string, unknown>;
  changelog?: string | null;
  created_by: string;
  created_at: string;
}

export interface AppendixWithLatestOut {
  id: string;
  dsa_id: string;
  title: string;
  summary?: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
  latest_version?: AppendixVersionOut | null;
}

export interface AppendixListResponse {
  items: AppendixWithLatestOut[];
  total: number;
}

// Data Endpoints
export interface DataEndpointOut {
  id: string;
  name: string;
  uri?: string | null;
  description?: string | null;
  created_at: string;
}

export interface DataEndpointListResponse {
  items: DataEndpointOut[];
  total: number;
}
