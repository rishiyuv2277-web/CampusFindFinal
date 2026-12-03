import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  Clock,
  Compass,
  Edit3,
  Handshake,
  IdCard,
  Loader2,
  Mail,
  MapPin,
  PackageCheck,
  PlusCircle,
  Sparkles,
  Trash2,
  XCircle,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import type { ItemReport } from "@/types";
import { formatDateTime, formatReportDate } from "@/utils/format";
import { MetricCard } from "@/components/ui/MetricCard";
import {
  ClaimStatusBadge,
  ReportStatusBadge,
  TypeBadge,
} from "@/components/ui/StatusBadge";
import { MatchesModal } from "@/components/MatchesModal";
import { Modal } from "@/components/ui/Modal";

export default function DashboardPage() {
  const {
    user,
    items,
    mine,
    claims,
    deleteReport,
    decideClaim,
    notify,
  } = useApp();

  const [tab, setTab] = useState<"reports" | "claims">("reports");
  const [matchTarget, setMatchTarget] = useState<ItemReport | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ItemReport | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [claimDecisionTarget, setClaimDecisionTarget] = useState<{
    id: string;
    status: "approved" | "declined";
    itemName: string;
  } | null>(null);
  const [deciding, setDeciding] = useState(false);

  const activeReportsCount = useMemo(
    () => mine.filter((r) => String(r.status).toLowerCase() !== "returned").length,
    [mine],
  );
  const recoveredMineCount = useMemo(
    () => mine.filter((r) => String(r.status).toLowerCase() === "returned").length,
    [mine],
  );
  const pendingClaimsCount = useMemo(
    () => claims.filter((c) => c.status === "pending").length,
    [claims],
  );

  const itemById = useMemo(() => {
    const map = new Map<string, ItemReport>();
    items.forEach((it) => map.set(it.id, it));
    return map;
  }, [items]);

  const recentActivity = useMemo(() => {
    const reportEvents = mine.map((r) => ({
      id: `rep-${r.id}`,
      ts: r.createdAt || r.date,
      title: `Filed ${r.type} report: ${r.name}`,
      subtitle: `${r.location} · ${r.status}`,
      link: `/items/${encodeURIComponent(r.id)}`,
      kind: "report" as const,
    }));

    const claimEvents = claims.map((c) => ({
      id: `cl-${c.id}`,
      ts: c.createdAt,
      title: `Claim (${c.status}) from ${c.claimantName}`,
      subtitle: itemById.get(c.reportId)?.name || c.reportId,
      link: `/items/${encodeURIComponent(c.reportId)}`,
      kind: "claim" as const,
    }));

    return [...reportEvents, ...claimEvents]
      .sort((a, b) => (a.ts < b.ts ? 1 : a.ts > b.ts ? -1 : 0))
      .slice(0, 6);
  }, [mine, claims, itemById]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteReport(deleteTarget.id);
      setDeleteTarget(null);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to withdraw report.", "error");
    } finally {
      setDeleting(false);
    }
  };

  const handleConfirmClaimDecision = async () => {
    if (!claimDecisionTarget) return;
    setDeciding(true);
    try {
      await decideClaim(claimDecisionTarget.id, claimDecisionTarget.status);
      setClaimDecisionTarget(null);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to update claim.", "error");
    } finally {
      setDeciding(false);
    }
  };

  if (!user) return null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Welcome + Profile Banner */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="hud-panel gradient-border-glow relative overflow-hidden rounded-3xl p-6 sm:p-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-gradient-to-br from-blue-600/20 via-cyan-500/15 to-purple-600/20 blur-3xl"
        />

        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            <div className="chamfer-corner flex h-14 w-14 shrink-0 items-center justify-center bg-gradient-to-br from-blue-600 via-cyan-500 to-purple-600 font-display text-xl font-bold text-white shadow-[0_0_24px_-4px_rgba(34,211,238,0.8)]">
              {user.name?.[0]?.toUpperCase() || "S"}
            </div>
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-cyan-400">
                STUDENT COMMAND CENTER
              </p>
              <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
                Welcome back, {user.name.split(" ")[0]}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5 font-mono text-cyan-300">
                  <IdCard className="h-3.5 w-3.5" />
                  {user.rollNo}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5 text-purple-400" />
                  {user.department}
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-400">
                  <Mail className="h-3.5 w-3.5 text-blue-400" />
                  {user.email}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/report"
              className="chamfer-corner inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 via-cyan-500 to-purple-600 px-5 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-[0_0_24px_-6px_rgba(34,211,238,0.75)] transition hover:brightness-110"
            >
              <PlusCircle className="h-4 w-4" />
              New Report
            </Link>
            <Link
              to="/browse"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-xs font-semibold text-slate-200 transition hover:border-cyan-400/45 hover:text-white"
            >
              <Compass className="h-4 w-4 text-cyan-400" />
              Browse Feed
            </Link>
          </div>
        </div>
      </motion.section>

      {/* Metrics Grid */}
      <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="My Total Reports"
          value={mine.length}
          hint={`${items.length} CAMPUS`}
          icon={ClipboardList}
          tone="blue"
        />
        <MetricCard
          label="Active Reports"
          value={activeReportsCount}
          hint="IN PROGRESS"
          icon={Clock}
          tone="cyan"
        />
        <MetricCard
          label="Recovered Items"
          value={recoveredMineCount}
          hint="RETURNED"
          icon={PackageCheck}
          tone="emerald"
        />
        <MetricCard
          label="Pending Claims"
          value={pendingClaimsCount}
          hint={`${claims.length} TOTAL`}
          icon={Handshake}
          tone="amber"
        />
      </section>

      {/* Main Content Grid: My Reports / Claims + Recent Activity */}
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Left 8 cols: Tabbed Management */}
        <section className="hud-panel rounded-3xl p-6 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div className="inline-grid grid-cols-2 rounded-xl border border-white/10 bg-slate-950/60 p-1">
              <button
                type="button"
                onClick={() => setTab("reports")}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition ${
                  tab === "reports"
                    ? "bg-gradient-to-r from-blue-600/80 to-cyan-500/80 text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <ClipboardList className="h-3.5 w-3.5" />
                My Reports ({mine.length})
              </button>
              <button
                type="button"
                onClick={() => setTab("claims")}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition ${
                  tab === "claims"
                    ? "bg-gradient-to-r from-purple-600/80 to-blue-600/80 text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Handshake className="h-3.5 w-3.5" />
                Incoming Claims ({claims.length})
              </button>
            </div>

            <Link
              to="/report"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              File Report
            </Link>
          </div>

          {tab === "reports" ? (
            <div className="mt-5 space-y-3">
              {mine.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-10 text-center">
                  <ClipboardList className="mx-auto h-8 w-8 text-slate-500" />
                  <p className="mt-3 text-sm font-semibold text-white">
                    No personal reports yet
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    When you log a lost or found item, you can edit, track matches, or withdraw it here.
                  </p>
                  <Link
                    to="/report"
                    className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white"
                  >
                    Create Your First Report
                  </Link>
                </div>
              ) : (
                mine.map((r) => (
                  <div
                    key={r.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-slate-950/55 p-4 transition hover:border-cyan-400/35 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <TypeBadge type={r.type} />
                        <ReportStatusBadge status={r.status} />
                        <span className="font-mono text-[11px] text-slate-400">{r.id}</span>
                      </div>

                      <Link
                        to={`/items/${encodeURIComponent(r.id)}`}
                        className="mt-2 block truncate text-base font-bold text-white hover:text-cyan-300"
                      >
                        {r.name}
                      </Link>

                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-blue-400" />
                          {r.location}
                        </span>
                        <span>{formatReportDate(r.date)}</span>
                        <span>{r.category}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setMatchTarget(r)}
                        className="inline-flex items-center gap-1 rounded-lg border border-purple-400/30 bg-purple-500/10 px-2.5 py-1.5 text-xs font-semibold text-purple-200 transition hover:bg-purple-500/20"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        Matches
                      </button>

                      <Link
                        to={`/report/edit/${encodeURIComponent(r.id)}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-1.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </Link>

                      <button
                        type="button"
                        onClick={() => setDeleteTarget(r)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-400/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Withdraw
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {claims.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-10 text-center">
                  <Handshake className="mx-auto h-8 w-8 text-slate-500" />
                  <p className="mt-3 text-sm font-semibold text-white">
                    No claims on your found reports yet
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Claims submitted by students on items you reported as Found appear here for verification.
                  </p>
                </div>
              ) : (
                claims.map((c) => {
                  const targetReport = itemById.get(c.reportId);
                  return (
                    <div
                      key={c.id}
                      className="rounded-2xl border border-white/10 bg-slate-950/55 p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              to={`/items/${encodeURIComponent(c.reportId)}`}
                              className="text-sm font-bold text-white hover:text-cyan-300"
                            >
                              {targetReport?.name || c.reportId}
                            </Link>
                            <ClaimStatusBadge status={c.status} />
                          </div>
                          <p className="mt-1 text-xs text-slate-400">
                            Claimant: <strong className="text-slate-200">{c.claimantName}</strong> ·{" "}
                            {c.claimantEmail}
                          </p>
                        </div>
                        <span className="font-mono text-[11px] text-slate-500">
                          {formatDateTime(c.createdAt)}
                        </span>
                      </div>

                      <div className="mt-3 rounded-xl border border-cyan-400/20 bg-cyan-500/10 p-3">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-cyan-300">
                          Secret Identifying Detail
                        </span>
                        <p className="mt-1 text-xs text-white">{c.secretDetail}</p>
                      </div>

                      {c.message && (
                        <p className="mt-2 text-xs text-slate-300">
                          Message: {c.message}
                        </p>
                      )}

                      {c.status === "pending" && (
                        <div className="mt-3 flex flex-wrap justify-end gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setClaimDecisionTarget({
                                id: c.id,
                                status: "declined",
                                itemName: targetReport?.name || c.reportId,
                              })
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/35 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/20"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Decline
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setClaimDecisionTarget({
                                id: c.id,
                                status: "approved",
                                itemName: targetReport?.name || c.reportId,
                              })
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-200 transition hover:bg-emerald-500/25"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Approve &amp; Mark Returned
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </section>

        {/* Right 4 cols: Recent Activity */}
        <aside className="hud-panel rounded-3xl p-6 lg:col-span-4">
          <div className="flex items-center gap-2 border-b border-white/10 pb-4">
            <Activity className="h-4.5 w-4.5 text-cyan-400" />
            <h2 className="text-base font-bold text-white">Recent Activity</h2>
          </div>

          <div className="mt-4 space-y-3">
            {recentActivity.length === 0 ? (
              <p className="rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-5 text-center text-xs text-slate-400">
                No recent account activity yet.
              </p>
            ) : (
              recentActivity.map((act) => (
                <Link
                  key={act.id}
                  to={act.link}
                  className="group flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-slate-950/50 p-3.5 transition hover:border-cyan-400/40"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-white group-hover:text-cyan-300">
                      {act.title}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-slate-400">
                      {act.subtitle}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-slate-500">
                      {formatDateTime(act.ts)}
                    </p>
                  </div>
                  <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500 group-hover:text-cyan-300" />
                </Link>
              ))
            )}
          </div>
        </aside>
      </div>

      <MatchesModal item={matchTarget} onClose={() => setMatchTarget(null)} />

      {/* Withdraw Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Withdraw Report?"
        eyebrow="CONFIRM REMOVAL"
        maxWidthClass="max-w-md"
      >
        {deleteTarget && (
          <>
            <p className="text-sm text-slate-300">
              Withdraw <strong className="text-white">{deleteTarget.name}</strong> ({deleteTarget.id})? This permanently deletes the report from the backend.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500 disabled:opacity-60"
              >
                {deleting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Confirm Withdraw
              </button>
            </div>
          </>
        )}
      </Modal>

      {/* Claim Decision Confirmation Modal */}
      <Modal
        open={Boolean(claimDecisionTarget)}
        onClose={() => setClaimDecisionTarget(null)}
        title={
          claimDecisionTarget?.status === "approved"
            ? "Approve Ownership Claim?"
            : "Decline Claim?"
        }
        eyebrow="CLAIM VERIFICATION"
        maxWidthClass="max-w-md"
      >
        {claimDecisionTarget && (
          <>
            <p className="text-sm text-slate-300">
              {claimDecisionTarget.status === "approved" ? (
                <>
                  Approving this claim will mark{" "}
                  <strong className="text-white">{claimDecisionTarget.itemName}</strong> as{" "}
                  <strong className="text-emerald-300">Returned</strong>.
                </>
              ) : (
                <>
                  Are you sure you want to decline this claim for{" "}
                  <strong className="text-white">{claimDecisionTarget.itemName}</strong>?
                </>
              )}
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setClaimDecisionTarget(null)}
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deciding}
                onClick={handleConfirmClaimDecision}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white disabled:opacity-60 ${
                  claimDecisionTarget.status === "approved"
                    ? "bg-emerald-600 hover:bg-emerald-500"
                    : "bg-rose-600 hover:bg-rose-500"
                }`}
              >
                {deciding && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {claimDecisionTarget.status === "approved" ? "Approve Claim" : "Decline Claim"}
              </button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
