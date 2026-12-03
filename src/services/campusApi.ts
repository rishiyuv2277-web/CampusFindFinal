import {
  authAPI as rawAuthAPI,
  claimAPI as rawClaimAPI,
  clearToken,
  getToken,
  reportAPI as rawReportAPI,
} from "@/api";
import type {
  AuthResponse,
  ClaimRequest,
  ClaimRequestPayload,
  ClaimStatus,
  ItemReport,
  LoginPayload,
  MatchResult,
  ReportRequestPayload,
  SignUpPayload,
  StudentUser,
} from "@/types";

export { getToken, clearToken };

export const authAPI = {
  signup: (payload: SignUpPayload): Promise<AuthResponse> => rawAuthAPI.signup(payload),
  login: (payload: LoginPayload): Promise<AuthResponse> => rawAuthAPI.login(payload),
  logout: (): Promise<{ message: string } | null> => rawAuthAPI.logout(),
  me: (): Promise<StudentUser> => rawAuthAPI.me(),
};

export const reportAPI = {
  getAll: (): Promise<ItemReport[]> => rawReportAPI.getAll(),
  getMine: (): Promise<ItemReport[]> => rawReportAPI.getMine(),
  getById: (id: string): Promise<ItemReport> => rawReportAPI.getById(id),
  getMatches: (id: string): Promise<MatchResult[]> => rawReportAPI.getMatches(id),
  create: (payload: ReportRequestPayload): Promise<ItemReport> => rawReportAPI.create(payload),
  update: (id: string, payload: ReportRequestPayload): Promise<ItemReport> =>
    rawReportAPI.update(id, payload),
  delete: (id: string): Promise<{ message: string } | null> => rawReportAPI.delete(id),
};

export const claimAPI = {
  getAll: (): Promise<ClaimRequest[]> => rawClaimAPI.getAll(),
  create: (payload: ClaimRequestPayload): Promise<ClaimRequest> => rawClaimAPI.create(payload),
  updateStatus: (id: string, status: Exclude<ClaimStatus, "pending">): Promise<ClaimRequest> =>
    rawClaimAPI.updateStatus(id, status),
};
