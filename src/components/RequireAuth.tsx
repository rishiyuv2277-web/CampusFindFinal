import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useApp } from "@/context/AppContext";

export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, booting } = useApp();
  const location = useLocation();

  if (booting) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center gap-3 text-sm text-slate-400">
        <Loader2 className="h-7 w-7 animate-spin text-cyan-400" />
        <span className="font-mono text-xs uppercase tracking-widest">
          Verifying Student Session…
        </span>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
}
