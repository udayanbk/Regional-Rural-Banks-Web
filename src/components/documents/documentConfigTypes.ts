export type DocumentKey =
  | "candidatePhoto"
  | "candidateSignature"
  | "panCard"
  | "addressProof"
  | "educationProof"
  | "employeeIdCard"
  | "otherDocument";

export type BackendDocumentType =
  | "candidate_photo"
  | "candidate_signature"
  | "pan_card"
  | "address_proof"
  | "education_proof"
  | "emp_id_card"
  | "other_doc";

export type DocumentConfig = {
  key: DocumentKey;
  backendType: BackendDocumentType;
  label: string;
  mandatory: boolean;
  maxSize: number;
  allowedExtensions?: string[];
  description: string;
};

export type UploadedDocument = {
  id?: number;
  documentType?: string;
  fileName?: string | null;
  actualFileName?: string | null;
  mimeType?: string | null;
  createdAt?: string | null;
  uploaded?: boolean;
} | null;

export type DocumentStatus = {
  applicationId: number;
  totalDocuments: number;
  uploadedCount: number;
  pendingCount: number;
  optionalPendingCount: number;
  allMandatoryUploaded: boolean;
  canSubmit: boolean;
  documents: Record<string, UploadedDocument> | UploadedDocument[];
};
const KB = 1024;
export const documentConfigs: DocumentConfig[] = [
  {
    key: "candidatePhoto",
    backendType: "candidate_photo",
    label: "Candidate Photo",
    mandatory: true,
    maxSize: 100 * KB,
    allowedExtensions: [".jpg", ".jpeg"],
    description: "JPG / JPEG only, maximum 100 KB",
  },
  {
    key: "candidateSignature",
    backendType: "candidate_signature",
    label: "Candidate Signature",
    mandatory: true,
    maxSize: 100 * KB,
    allowedExtensions: [".jpg", ".jpeg"],
    description: "JPG / JPEG only, maximum 100 KB",
  },
  {
    key: "panCard",
    backendType: "pan_card",
    label: "PAN Card",
    mandatory: true,
    maxSize: 500 * KB,
    description: "JPG / JPEG / PNG / PDF, maximum 500 KB",
  },
  {
    key: "addressProof",
    backendType: "address_proof",
    label: "Address Proof",
    mandatory: true,
    maxSize: 500 * KB,
    description: "JPG / JPEG / PNG / PDF, maximum 500 KB",
  },
  {
    key: "educationProof",
    backendType: "education_proof",
    label: "Education Proof",
    mandatory: true,
    maxSize: 500 * KB,
    description: "JPG / JPEG / PNG / PDF, maximum 500 KB",
  },
  {
    key: "employeeIdCard",
    backendType: "emp_id_card",
    label: "Employee ID Card",
    mandatory: true,
    maxSize: 500 * KB,
    description: "JPG / JPEG / PNG / PDF, maximum 500 KB",
  },
  {
    key: "otherDocument",
    backendType: "other_doc",
    label: "Other / Extra Document",
    mandatory: false,
    maxSize: 500 * KB,
    description: "Optional · JPG / JPEG / PNG / PDF, maximum 500 KB",
  },
];

export const documentKeyByBackendType: Record<BackendDocumentType, DocumentKey> = {
  candidate_photo: "candidatePhoto",
  candidate_signature: "candidateSignature",
  pan_card: "panCard",
  address_proof: "addressProof",
  education_proof: "educationProof",
  emp_id_card: "employeeIdCard",
  other_doc: "otherDocument",
};

export const emptyUploadedDocuments = (): Record<DocumentKey, UploadedDocument> => ({
  candidatePhoto: null,
  candidateSignature: null,
  panCard: null,
  addressProof: null,
  educationProof: null,
  employeeIdCard: null,
  otherDocument: null,
});