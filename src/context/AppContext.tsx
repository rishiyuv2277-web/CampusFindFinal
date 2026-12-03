import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { authAPI, claimAPI, clearToken, getToken, reportAPI } from "@/services/campusApi";
import type {
  ClaimRequest,
  ClaimRequestPayload,
  ClaimStatus,
  ItemReport,
  LoginPayload,
  ReportRequestPayload,
  ServerStatus,
  SignUpPayload,
  StudentUser,
  ToastItem,
  ToastKind,
} from "@/types";

interface AppContextValue {
  user: StudentUser | null;
  booting: boolean;
  items: ItemReport[];
  mine: ItemReport[];
  claims: ClaimRequest[];
  loading: boolean;
  serverStatus: ServerStatus;
  apiError: string;
  toasts: ToastItem[];
  notify: (message: string, kind?: ToastKind) => void;
  dismissToast: (id: string) => void;
  clearApiError: () => void;
  refreshPublic: () => Promise<void>;
  refreshPrivate: () => Promise<void>;
  refreshAll: () => Promise<void>;
  login: (payload: LoginPayload) => Promise<StudentUser>;
  signup: (payload: SignUpPayload) => Promise<StudentUser>;
  logout: () => Promise<void>;
  createReport: (payload: ReportRequestPayload) => Promise<ItemReport>;
  updateReport: (id: string, payload: ReportRequestPayload) => Promise<ItemReport>;
  deleteReport: (id: string) => Promise<void>;
  createClaim: (payload: ClaimRequestPayload) => Promise<ClaimRequest>;
  decideClaim: (id: string, status: Exclude<ClaimStatus, "pending">) => Promise<ClaimRequest>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<StudentUser | null>(null);
  const [booting, setBooting] = useState(true);
  const [items, setItems] = useState<ItemReport[]>([]);
  const [mine, setMine] = useState<ItemReport[]>([]);
  const [claims, setClaims] = useState<ClaimRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [serverStatus, setServerStatus] = useState<ServerStatus>("checking");
  const [apiError, setApiError] = useState("");
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (message: string, kind: ToastKind = "success") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, kind, message }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 3600);
    },
    [dismissToast],
  );

  const refreshPublic = useCallback(async () => {
    setLoading(true);
    try {
      const data = await reportAPI.getAll();
      setItems(Array.isArray(data) ? data : []);
      setServerStatus("connected");
      setApiError("");
    } catch (err) {
      setServerStatus("offline");
      const msg = err instanceof Error ? err.message : "Unable to reach CampusFind backend.";
      setApiError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshPrivate = useCallback(async () => {
    if (!getToken()) {
      setMine([]);
      setClaims([]);
      return;
    }
    try {
      const [myList, claimList] = await Promise.all([reportAPI.getMine(), claimAPI.getAll()]);
      setMine(Array.isArray(myList) ? myList : []);
      setClaims(Array.isArray(claimList) ? claimList : []);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load account activity.";
      setApiError(msg);
    }
  }, []);

  const refreshAll = useCallback(async () => {
    await refreshPublic();
    if (getToken()) {
      await refreshPrivate();
    }
  }, [refreshPublic, refreshPrivate]);

  useEffect(() => {
    refreshPublic();
    if (getToken()) {
      authAPI
        .me()
        .then((me) => setUser(me))
        .catch(() => {
          clearToken();
          setUser(null);
        })
        .finally(() => setBooting(false));
    } else {
      setBooting(false);
    }
  }, [refreshPublic]);

  useEffect(() => {
    if (user) {
      refreshPrivate();
    } else {
      setMine([]);
      setClaims([]);
    }
  }, [user, refreshPrivate]);

  const login = useCallback(
    async (payload: LoginPayload) => {
      const res = await authAPI.login(payload);
      setUser(res.user);
      setApiError("");
      notify(`Welcome back, ${res.user.name.split(" ")[0]}!`, "success");
      return res.user;
    },
    [notify],
  );

  const signup = useCallback(
    async (payload: SignUpPayload) => {
      const res = await authAPI.signup(payload);
      setUser(res.user);
      setApiError("");
      notify("Student account created. Welcome to CampusFind!", "success");
      return res.user;
    },
    [notify],
  );

  const logout = useCallback(async () => {
    try {
      await authAPI.logout();
    } catch {
      // Clear local session even if backend logout fails
    }
    setUser(null);
    setMine([]);
    setClaims([]);
    notify("Signed out of CampusFind.", "info");
  }, [notify]);

  const createReport = useCallback(
    async (payload: ReportRequestPayload) => {
      const created = await reportAPI.create(payload);
      notify("Report dispatched to CampusFind.", "success");
      await Promise.all([refreshPublic(), refreshPrivate()]);
      return created;
    },
    [notify, refreshPublic, refreshPrivate],
  );

  const updateReport = useCallback(
    async (id: string, payload: ReportRequestPayload) => {
      const updated = await reportAPI.update(id, payload);
      notify("Report updated successfully.", "success");
      await Promise.all([refreshPublic(), refreshPrivate()]);
      return updated;
    },
    [notify, refreshPublic, refreshPrivate],
  );

  const deleteReport = useCallback(
    async (id: string) => {
      await reportAPI.delete(id);
      notify("Report withdrawn from campus feed.", "info");
      await Promise.all([refreshPublic(), refreshPrivate()]);
    },
    [notify, refreshPublic, refreshPrivate],
  );

  const createClaim = useCallback(
    async (payload: ClaimRequestPayload) => {
      const created = await claimAPI.create(payload);
      notify("Claim submitted for verification.", "success");
      await Promise.all([refreshPublic(), refreshPrivate()]);
      return created;
    },
    [notify, refreshPublic, refreshPrivate],
  );

  const decideClaim = useCallback(
    async (id: string, status: Exclude<ClaimStatus, "pending">) => {
      const updated = await claimAPI.updateStatus(id, status);
      notify(
        status === "approved"
          ? "Claim approved — item marked as returned!"
          : "Claim declined.",
        status === "approved" ? "success" : "info",
      );
      await Promise.all([refreshPublic(), refreshPrivate()]);
      return updated;
    },
    [notify, refreshPublic, refreshPrivate],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      user,
      booting,
      items,
      mine,
      claims,
      loading,
      serverStatus,
      apiError,
      toasts,
      notify,
      dismissToast,
      clearApiError: () => setApiError(""),
      refreshPublic,
      refreshPrivate,
      refreshAll,
      login,
      signup,
      logout,
      createReport,
      updateReport,
      deleteReport,
      createClaim,
      decideClaim,
    }),
    [
      user,
      booting,
      items,
      mine,
      claims,
      loading,
      serverStatus,
      apiError,
      toasts,
      notify,
      dismissToast,
      refreshPublic,
      refreshPrivate,
      refreshAll,
      login,
      signup,
      logout,
      createReport,
      updateReport,
      deleteReport,
      createClaim,
      decideClaim,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}
