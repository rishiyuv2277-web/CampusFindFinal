import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Loader2, MapPin, Sparkles } from "lucide-react";
import { reportAPI } from "@/services/campusApi";
import type { ItemReport, MatchResult } from "@/types";
import { Modal } from "@/components/ui/Modal";
import { TypeBadge } from "@/components/ui/StatusBadge";
import { formatReportDate, prettyLabel } from "@/utils/format";

interface MatchesModalProps {
  item: ItemReport | null;
  onClose: () => void;
}

export function MatchesModal({ item, onClose }: MatchesModalProps) {
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!item) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    reportAPI
      .getMatches(item.id)
      .then((res) => {
        if (!cancelled) setMatches(Array.isArray(res) ? res : []);
      })
      .catch((err) => {
        if (!cancelled) {
          setMatches([]);
          setError(err instanceof Error ? err.message : "Could not scan matches.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [item]);

  return (
    <Modal
      open={Boolean(item)}
      onClose={onClose}
      title={item ? `Smart Matches · ${item.name}` : "Smart Matches"}
      eyebrow="SMART MATCHING ENGINE"
      maxWidthClass="max-w-xl"
    >
      {item && (
        <div className="space-y-4">
          <p className="text-sm text-slate-400">
            Comparing <span className="font-semibold text-white">{item.name}</span> ({item.type}) against opposite campus listings.
          </p>

          {loading ? (
            <div className="flex items-center justify-center gap-2.5 py-10 text-sm text-cyan-300">
              <Loader2 className="h-5 w-5 animate-spin" />
              Scanning campus database for matches…
            </div>
          ) : error ? (
            <div className="rounded-xl border border-rose-400/35 bg-rose-500/10 p-4 text-sm text-rose-200">
              {error}
            </div>
          ) : matches.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-8 text-center">
              <Sparkles className="mx-auto h-7 w-7 text-slate-500" />
              <p className="mt-2 text-sm font-medium text-slate-300">
                No matching reports detected yet.
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Matches appear automatically when a complementary lost or found item shares category, location, or keywords.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {matches.map((m, idx) => {
                const target = m.report;
                return (
                  <div
                    key={target.id || idx}
                    className="rounded-xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-cyan-400/40"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <TypeBadge type={target.type} />
                        <span className="font-semibold text-white">{target.name}</span>
                      </div>
                      <span className="rounded-md border border-purple-400/35 bg-purple-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase text-purple-200">
                        {prettyLabel(m.strength)} · Score {m.score}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-cyan-400" />
                        {target.location}
                      </span>
                      <span>{formatReportDate(target.date)}</span>
                    </div>

                    {m.reasons?.length > 0 && (
                      <ul className="mt-2.5 flex flex-wrap gap-1.5">
                        {m.reasons.map((reason) => (
                          <li
                            key={reason}
                            className="rounded-md border border-cyan-400/20 bg-cyan-500/10 px-2 py-0.5 text-[11px] text-cyan-200"
                          >
                            {reason}
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-3 flex justify-end">
                      <Link
                        to={`/items/${encodeURIComponent(target.id)}`}
                        onClick={onClose}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
                      >
                        Inspect Item
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
