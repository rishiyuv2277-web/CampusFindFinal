import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Edit3,
  HandHelping,
  Loader2,
  Lock,
  Mail,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Tag,
  Trash2,
  User,
  XCircle,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { reportAPI } from "@/services/campusApi";
import type { ItemReport, MatchResult } from "@/types";
import {
  formatDateTime,
  formatReportDate,
  iconForCategory,
  prettyLabel,
} from "@/utils/format";
import {
  ClaimStatusBadge,
  ReportStatusBadge,
  TypeBadge,
} from "@/components/ui/StatusBadge";
import { Modal } from "@/components/ui/Modal";

export default function ItemDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    user,
    items,
    claims,
    createClaim,
    decideClaim,
    deleteReport,
    notify,
  } = useApp();

  const [item, setItem] = useState<ItemReport | null>(
    () => items.find((r) => r.id === id) ?? null,
  );
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [loading, setLoading] = useState(!item);
  const [loadingMatches, setLoadingMatches] = useState(true);
  const [error, setError] = useState("");
  const [imgFailed, setImgFailed] = useState(false);

  // Claim form state
  const [claimForm, setClaimForm] = useState({
    claimantName: user?.name || "",
    claimantEmail: user?.email || "",
    secretDetail: "",
    message: "",
  });
  const [claimBusy, setClaimBusy] = useState(false);
  const [claimError, setClaimError] = useState("");
  const [claimSuccess, setClaimSuccess] = useState(false);

  // Confirmation modal states
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [claimActionBusy, setClaimActionBusy] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setClaimForm((prev) => ({
        ...prev,
        claimantName: prev.claimantName || user.name,
        claimantEmail: prev.claimantEmail || user.email,
      }));
    }
  }, [user]);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setImgFailed(false);
    setClaimSuccess(false);
    setClaimError("");

    const fromCache = items.find((r) => r.id === id);
    if (fromCache) {
      setItem(fromCache);
      setLoading(false);
    } else {
      setLoading(true);
    }

    reportAPI
      .getById(id)
      .then((fresh) => {
        if (!cancelled) {
          setItem(fresh);
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled && !fromCache) {
          setError(err instanceof Error ? err.message : "Could not load item details.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    setLoadingMatches(true);
    reportAPI
      .getMatches(id)
      .then((res) => {
        if (!cancelled) setMatches(Array.isArray(res) ? res : []);
      })
      .catch(() => {
        if (!cancelled) setMatches([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingMatches(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, items]);

  const itemClaims = useMemo(
    () => (item ? claims.filter((c) => c.reportId === item.id) : []),
    [claims, item],
  );

  const isOwner = Boolean(user && item && user.id === item.reporterId);
  const isFound = item ? String(item.type).toLowerCase() === "found" : false;
  const isReturned = item ? String(item.status).toLowerCase() === "returned" : false;

  const handleClaimSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!item) return;
    setClaimError("");

    if (!claimForm.secretDetail.trim()) {
      setClaimError("Please enter a private identifying detail only the owner would know.");
      return;
    }

    setClaimBusy(true);
    try {
      await createClaim({
        reportId: item.id,
        claimantName: claimForm.claimantName.trim(),
        claimantEmail: claimForm.claimantEmail.trim(),
        secretDetail: claimForm.secretDetail.trim(),
        message: claimForm.message.trim(),
      });
      setClaimSuccess(true);
      setClaimForm((prev) => ({ ...prev, secretDetail: "", message: "" }));
    } catch (err) {
      setClaimError(err instanceof Error ? err.message : "Claim submission failed.");
    } finally {
      setClaimBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!item) return;
    setDeleting(true);
    try {
      await deleteReport(item.id);
      setConfirmDelete(false);
      navigate("/dashboard");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to withdraw report.", "error");
    } finally {
      setDeleting(false);
    }
  };

  const handleDecideClaim = async (claimId: string, status: "approved" | "declined") => {
    setClaimActionBusy(claimId);
    try {
      await decideClaim(claimId, status);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to update claim status.", "error");
    } finally {
      setClaimActionBusy(null);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-6 w-32 animate-pulse rounded bg-slate-800" />
        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          <div className="h-96 animate-pulse rounded-3xl bg-slate-800/70 lg:col-span-6" />
          <div className="h-96 animate-pulse rounded-3xl bg-slate-800/70 lg:col-span-6" />
        </div>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <div className="hud-panel rounded-3xl p-10">
          <AlertCircle className="mx-auto h-10 w-10 text-rose-400" />
          <h1 className="mt-4 text-2xl font-bold text-white">Signal Not Found</h1>
          <p className="mt-2 text-sm text-slate-400">
            {error || "This report may have been withdrawn or the ID is invalid."}
          </p>
          <Link
            to="/browse"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 text-xs font-bold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to Explore Items
          </Link>
        </div>
      </div>
    );
  }

  const Icon = iconForCategory(item.category);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/browse"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 transition hover:text-cyan-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Explore Items
        </Link>

        {isOwner && (
          <div className="flex items-center gap-2">
            <Link
              to={`/report/edit/${encodeURIComponent(item.id)}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-cyan-500/10 px-3.5 py-2 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Edit Report
            </Link>
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/35 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/20"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Withdraw
            </button>
          </div>
        )}
      </div>

      {/* Main Two-Column Detail Grid */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="mt-5 grid gap-7 lg:grid-cols-12"
      >
        {/* Left: Visual & Metadata */}
        <div className="space-y-6 lg:col-span-7">
          <div className="hud-panel gradient-border-glow overflow-hidden rounded-3xl">
            <div className="relative h-72 w-full bg-slate-900 sm:h-96">
              {item.image && !imgFailed ? (
                <img
                  src={item.image}
                  alt={item.name}
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-[#0d1530] to-blue-950/70">
                  <div className="cyber-grid absolute inset-0 opacity-60" />
                  <div className="relative flex h-24 w-24 items-center justify-center rounded-3xl border border-cyan-400/35 bg-cyan-500/15 text-cyan-300 shadow-[0_0_40px_-8px_rgba(34,211,238,0.6)]">
                    <Icon className="h-12 w-12" />
                  </div>
                  <span className="relative mt-3 font-mono text-xs text-slate-400">
                    No photograph uploaded
                  </span>
                </div>
              )}

              <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                <TypeBadge type={item.type} />
                <ReportStatusBadge status={item.status} />
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-slate-400">
                <span className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-cyan-300">
                  {item.id}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5 text-purple-400" />
                  {item.category}
                </span>
                <span>Logged {formatDateTime(item.createdAt)}</span>
              </div>

              <h1 className="mt-4 text-2xl font-bold text-white sm:text-3xl">
                {item.name}
              </h1>

              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-300">
                {item.description}
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-slate-950/50 p-3.5">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    Campus Location
                  </span>
                  <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-white">
                    <MapPin className="h-4 w-4 text-blue-400" />
                    {item.location}
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-slate-950/50 p-3.5">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    Date &amp; Time
                  </span>
                  <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-white">
                    <Calendar className="h-4 w-4 text-cyan-400" />
                    {formatReportDate(item.date)}
                    {item.time ? ` · ${item.time}` : ""}
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-slate-950/50 p-3.5">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    Reported By
                  </span>
                  <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-white">
                    <User className="h-4 w-4 text-purple-400" />
                    {item.reporterName}
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-slate-950/50 p-3.5">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    Contact Email
                  </span>
                  <a
                    href={`mailto:${item.contact}`}
                    className="mt-1 flex items-center gap-2 truncate text-sm font-semibold text-cyan-300 hover:underline"
                  >
                    <Mail className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.contact}</span>
                  </a>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-purple-400/25 bg-purple-500/10 p-4">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-purple-300">
                  Distinguishing Features
                </span>
                <p className="mt-1 text-sm text-slate-200">{item.features}</p>
              </div>

              {isFound && item.handover && (
                <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-200">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  Handover Custody: <strong>{prettyLabel(item.handover)}</strong>
                </div>
              )}
            </div>
          </div>

          {/* Smart Matches Section */}
          <div className="hud-panel rounded-3xl p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4.5 w-4.5 text-purple-400" />
                <h2 className="text-lg font-bold text-white">Smart Match Scan</h2>
              </div>
              <span className="font-mono text-[11px] text-slate-400">
                {loadingMatches ? "Scanning…" : `${matches.length} found`}
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {loadingMatches ? (
                <div className="flex items-center gap-2 py-4 text-xs text-slate-400">
                  <Loader2 className="h-4 w-4 animate-spin text-cyan-400" />
                  Comparing against opposite campus reports…
                </div>
              ) : matches.length === 0 ? (
                <p className="rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-4 text-xs text-slate-400">
                  No automatic matches detected yet for this report.
                </p>
              ) : (
                matches.map((m, idx) => (
                  <Link
                    key={m.report.id || idx}
                    to={`/items/${encodeURIComponent(m.report.id)}`}
                    className="block rounded-xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-cyan-400/45 hover:bg-cyan-500/5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <TypeBadge type={m.report.type} />
                        <span className="text-sm font-bold text-white">{m.report.name}</span>
                      </div>
                      <span className="rounded-md border border-purple-400/35 bg-purple-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-purple-200">
                        {prettyLabel(m.strength)} · Score {m.score}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-400">
                      {m.report.location} · {formatReportDate(m.report.date)}
                    </p>
                    {m.reasons?.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {m.reasons.map((r) => (
                          <span
                            key={r}
                            className="rounded bg-cyan-500/10 px-2 py-0.5 text-[11px] text-cyan-200"
                          >
                            {r}
                          </span>
                        ))}
                      </div>
                    )}
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-cyan-300">
                      Open matched listing <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right: Claim System or Owner Claim Moderation */}
        <div className="space-y-6 lg:col-span-5">
          {isOwner && isFound ? (
            <div className="hud-panel gradient-border-glow rounded-3xl p-6">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-cyan-400" />
                <h2 className="text-lg font-bold text-white">
                  Incoming Claims ({itemClaims.length})
                </h2>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Verify the claimant&apos;s private identifying detail before approving handover.
              </p>

              <div className="mt-5 space-y-3">
                {itemClaims.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-6 text-center text-xs text-slate-400">
                    No claims submitted on this found item yet.
                  </div>
                ) : (
                  itemClaims.map((claim) => (
                    <div
                      key={claim.id}
                      className="rounded-2xl border border-white/10 bg-slate-950/60 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-white">{claim.claimantName}</p>
                          <p className="text-xs text-slate-400">{claim.claimantEmail}</p>
                        </div>
                        <ClaimStatusBadge status={claim.status} />
                      </div>

                      <div className="mt-3 rounded-xl border border-cyan-400/20 bg-cyan-500/10 p-3">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-cyan-300">
                          Secret Identifying Detail
                        </span>
                        <p className="mt-1 text-xs text-white">{claim.secretDetail}</p>
                      </div>

                      {claim.message && (
                        <p className="mt-2.5 text-xs text-slate-300">
                          Note: {claim.message}
                        </p>
                      )}

                      {claim.status === "pending" && (
                        <div className="mt-4 grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            disabled={claimActionBusy === claim.id}
                            onClick={() => handleDecideClaim(claim.id, "approved")}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/15 py-2 text-xs font-bold text-emerald-200 transition hover:bg-emerald-500/25 disabled:opacity-50"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Approve
                          </button>
                          <button
                            type="button"
                            disabled={claimActionBusy === claim.id}
                            onClick={() => handleDecideClaim(claim.id, "declined")}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-400/40 bg-rose-500/15 py-2 text-xs font-bold text-rose-200 transition hover:bg-rose-500/25 disabled:opacity-50"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Decline
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : isFound ? (
            <div className="hud-panel gradient-border-glow rounded-3xl p-6">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <HandHelping className="h-5 w-5 text-cyan-400" />
                  <h2 className="text-lg font-bold text-white">Claim This Found Item</h2>
                </div>
                <span className="rounded-md border border-cyan-400/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] text-cyan-200">
                  {item.id}
                </span>
              </div>

              {isReturned ? (
                <div className="mt-5 rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-5 text-center">
                  <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-300" />
                  <p className="mt-2 text-sm font-bold text-white">
                    Item Already Returned
                  </p>
                  <p className="mt-1 text-xs text-slate-300">
                    This item has already been verified and returned to its rightful owner.
                  </p>
                </div>
              ) : !user ? (
                <div className="mt-5 rounded-2xl border border-white/10 bg-slate-950/60 p-6 text-center">
                  <Lock className="mx-auto h-8 w-8 text-cyan-400" />
                  <p className="mt-3 text-sm font-bold text-white">
                    Sign in to submit a claim
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Student authentication ensures verified ownership requests.
                  </p>
                  <Link
                    to="/login"
                    state={{ from: `/items/${encodeURIComponent(item.id)}` }}
                    className="chamfer-corner mt-4 inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 text-xs font-bold text-white"
                  >
                    Sign In to Claim
                  </Link>
                </div>
              ) : claimSuccess ? (
                <div className="mt-5 rounded-2xl border border-cyan-400/40 bg-cyan-500/10 p-6 text-center">
                  <CheckCircle2 className="mx-auto h-9 w-9 text-cyan-300" />
                  <h3 className="mt-3 text-base font-bold text-white">
                    Claim Request Sent
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                    The finder will review your secret detail and update the claim status. You can also contact them at{" "}
                    <span className="font-semibold text-cyan-200">{item.contact}</span>.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleClaimSubmit} className="mt-5 space-y-4">
                  <p className="text-xs leading-relaxed text-slate-400">
                    Share a private identifying detail that only the true owner would know so the finder can verify ownership.
                  </p>

                  {claimError && (
                    <div className="flex items-start gap-2 rounded-xl border border-rose-400/40 bg-rose-500/15 p-3 text-xs text-rose-200">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{claimError}</span>
                    </div>
                  )}

                  <div>
                    <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                      Report ID
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={item.id}
                      className="w-full cursor-not-allowed rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 font-mono text-xs text-cyan-300"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={claimForm.claimantName}
                      onChange={(e) =>
                        setClaimForm((prev) => ({ ...prev, claimantName: e.target.value }))
                      }
                      className="w-full rounded-xl border border-white/15 bg-slate-950/65 px-3 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                      Your Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={claimForm.claimantEmail}
                      onChange={(e) =>
                        setClaimForm((prev) => ({ ...prev, claimantEmail: e.target.value }))
                      }
                      className="w-full rounded-xl border border-white/15 bg-slate-950/65 px-3 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                      Secret Identifying Detail *
                    </label>
                    <textarea
                      required
                      rows={3}
                      maxLength={1000}
                      placeholder="e.g. Lockscreen wallpaper, sticker inside flap, serial digits, unique scratch…"
                      value={claimForm.secretDetail}
                      onChange={(e) =>
                        setClaimForm((prev) => ({ ...prev, secretDetail: e.target.value }))
                      }
                      className="w-full rounded-xl border border-white/15 bg-slate-950/65 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                      Message (Optional)
                    </label>
                    <textarea
                      rows={2}
                      maxLength={1000}
                      placeholder="Where/when you can meet on campus…"
                      value={claimForm.message}
                      onChange={(e) =>
                        setClaimForm((prev) => ({ ...prev, message: e.target.value }))
                      }
                      className="w-full rounded-xl border border-white/15 bg-slate-950/65 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={claimBusy}
                    className="chamfer-corner flex w-full items-center justify-center gap-2 bg-gradient-to-r from-blue-600 via-cyan-500 to-purple-600 py-3 text-sm font-bold text-white shadow-[0_0_24px_-6px_rgba(34,211,238,0.75)] transition hover:brightness-110 disabled:opacity-60"
                  >
                    {claimBusy ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Submitting Claim…
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="h-4 w-4" />
                        Submit Ownership Claim
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          ) : (
            <div className="hud-panel rounded-3xl p-6">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-rose-400" />
                <h2 className="text-lg font-bold text-white">Lost Item Protocol</h2>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Claims can only be filed on <strong>Found</strong> items. If you have spotted or recovered this missing belonging:
              </p>
              <div className="mt-5 space-y-3">
                <Link
                  to="/report"
                  className="chamfer-corner flex w-full items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-500 py-3 text-xs font-bold uppercase tracking-wider text-white"
                >
                  Log a Found Report
                </Link>
                <a
                  href={`mailto:${item.contact}?subject=${encodeURIComponent(`CampusFind: Regarding lost ${item.name} (${item.id})`)}`}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] py-3 text-xs font-semibold text-slate-200 transition hover:border-cyan-400/45 hover:text-white"
                >
                  <Mail className="h-4 w-4 text-cyan-400" />
                  Contact Reporter ({item.contact})
                </a>
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Withdraw Confirmation Modal */}
      <Modal
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Withdraw Report?"
        eyebrow="CONFIRM ACTION"
        maxWidthClass="max-w-md"
      >
        <p className="text-sm text-slate-300">
          Are you sure you want to withdraw{" "}
          <strong className="text-white">{item.name}</strong> ({item.id})? This action removes it permanently from the CampusFind registry.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setConfirmDelete(false)}
            className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-rose-500 disabled:opacity-60"
          >
            {deleting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Withdraw Report
          </button>
        </div>
      </Modal>
    </div>
  );
}
