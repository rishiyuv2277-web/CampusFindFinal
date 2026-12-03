import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, Calendar, MapPin, Sparkles, User } from "lucide-react";
import type { ItemReport } from "@/types";
import { formatReportDate, iconForCategory } from "@/utils/format";
import { ReportStatusBadge, TypeBadge } from "@/components/ui/StatusBadge";

interface ItemCardProps {
  item: ItemReport;
  onQuickMatches?: (item: ItemReport) => void;
  index?: number;
}

export function ItemCard({ item, onQuickMatches, index = 0 }: ItemCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const Icon = iconForCategory(item.category);
  const isFound = String(item.type).toLowerCase() === "found";

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.35,
        delay: Math.min(index * 0.045, 0.28),
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -5 }}
      className="group hud-panel hud-panel-hover gradient-border-glow flex flex-col overflow-hidden rounded-2xl"
    >
      {/* Visual Header */}
      <Link
        to={`/items/${encodeURIComponent(item.id)}`}
        className="relative block h-44 w-full overflow-hidden bg-slate-900/80"
      >
        {item.image && !imgFailed ? (
          <img
            src={item.image}
            alt={item.name}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div
            className={`relative flex h-full w-full items-center justify-center overflow-hidden ${
              isFound
                ? "bg-gradient-to-br from-cyan-950/80 via-slate-900 to-blue-950/80"
                : "bg-gradient-to-br from-purple-950/70 via-slate-900 to-rose-950/50"
            }`}
          >
            <div className="cyber-grid absolute inset-0 opacity-60" />
            <div
              className={`relative flex h-16 w-16 items-center justify-center rounded-2xl border backdrop-blur-md transition-transform duration-300 group-hover:scale-110 ${
                isFound
                  ? "border-cyan-400/35 bg-cyan-500/15 text-cyan-300 shadow-[0_0_28px_-6px_rgba(34,211,238,0.6)]"
                  : "border-purple-400/35 bg-purple-500/15 text-purple-200 shadow-[0_0_28px_-6px_rgba(168,85,247,0.55)]"
              }`}
            >
              <Icon className="h-8 w-8" />
            </div>
          </div>
        )}

        {/* Top gradient scrim */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080d1d] via-transparent to-black/35" />

        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <TypeBadge type={item.type} />
          <ReportStatusBadge status={item.status} />
        </div>

        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] font-mono text-slate-300">
          <span className="rounded bg-black/50 px-2 py-0.5 backdrop-blur-sm">
            {item.id}
          </span>
          <span className="rounded bg-black/50 px-2 py-0.5 text-cyan-300 backdrop-blur-sm">
            {item.category}
          </span>
        </div>
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Calendar className="h-3.5 w-3.5 text-cyan-400/80" />
          <span>
            {formatReportDate(item.date)}
            {item.time ? ` · ${item.time}` : ""}
          </span>
        </div>

        <Link
          to={`/items/${encodeURIComponent(item.id)}`}
          className="mt-2 block text-base font-bold text-white transition-colors group-hover:text-cyan-300"
        >
          {item.name}
        </Link>

        <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-400">
          {item.description}
        </p>

        <div className="mt-4 flex items-center gap-2 text-xs text-slate-300">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-blue-400" />
          <span className="truncate">{item.location}</span>
        </div>

        {/* Footer */}
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3.5">
          <span className="flex min-w-0 items-center gap-1.5 text-xs text-slate-400">
            <User className="h-3.5 w-3.5 shrink-0 text-slate-500" />
            <span className="truncate">{item.reporterName || "Campus Student"}</span>
          </span>

          <div className="flex shrink-0 items-center gap-1.5">
            {onQuickMatches && (
              <button
                type="button"
                onClick={() => onQuickMatches(item)}
                title="Scan smart matches"
                className="inline-flex items-center gap-1 rounded-lg border border-purple-400/30 bg-purple-500/10 px-2.5 py-1.5 text-xs font-medium text-purple-200 transition hover:border-purple-400/60 hover:bg-purple-500/20"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Matches</span>
              </button>
            )}
            <Link
              to={`/items/${encodeURIComponent(item.id)}`}
              className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/35 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition hover:border-cyan-300 hover:bg-cyan-500/25 hover:text-white"
            >
              {isFound && item.status !== "returned" ? "View / Claim" : "Inspect"}
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
