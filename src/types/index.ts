export type ReportType = "lost" | "found";

export type ReportStatus = "open" | "under-review" | "matched" | "returned" | string;

export type ClaimStatus = "pending" | "approved" | "declined";

export interface StudentUser {
  id: string;
  name: string;
  rollNo: string;
  department: string;
  email: string;
  demo?: boolean;
}

export interface AuthResponse {
  token: string;
  user: StudentUser;
}

export interface SignUpPayload {
  name: string;
  rollNo: string;
  department: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ItemReport {
  id: string;
  type: ReportType;
  name: string;
  category: string;
  description: string;
  date: string;
  time?: string | null;
  location: string;
  features: string;
  image?: string | null;
  status: ReportStatus;
  contact: string;
  reporterId: string;
  reporterName: string;
  createdAt: string;
  handover?: string | null;
  seed?: boolean;
}

export interface ReportRequestPayload {
  type: ReportType;
  name: string;
  category: string;
  description: string;
  date: string;
  time?: string;
  location: string;
  features: string;
  image?: string | null;
  status?: string;
  contact: string;
  handover?: string | null;
}

export interface ClaimRequest {
  id: string;
  reportId: string;
  claimantName: string;
  claimantEmail: string;
  secretDetail: string;
  message?: string | null;
  status: ClaimStatus;
  createdAt: string;
}

export interface ClaimRequestPayload {
  reportId: string;
  claimantName: string;
  claimantEmail: string;
  secretDetail: string;
  message?: string;
}

export interface MatchResult {
  report: ItemReport;
  score: number;
  strength: "strong" | "possible" | "weak" | string;
  reasons: string[];
}

export type ServerStatus = "checking" | "connected" | "offline";

export type ToastKind = "success" | "error" | "info";

export interface ToastItem {
  id: string;
  kind: ToastKind;
  message: string;
}
