import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

interface MetricCardProps {
  label: string;
  value: number | string;
  hint?: string;
  icon: LucideIcon;
  tone?: "blue" | "cyan" | "purple" | "emerald" | "amber";
}

const TONE_MAP = {
  blue: {
    iconBox: "border-blue-400/35 bg-blue-500/15 text-blue-300",
    glow: "group-hover:shadow-[0_0_24px_-6px_rgba(59,130,246,0.55)]",
    bar: "from-blue-500 via-cyan-400 to-transparent",
  },
  cyan: {
    iconBox: "border-cyan-400/35 bg-cyan-500/15 text-cyan-300",
    glow: "group-hover:shadow-[0_0_24px_-6px_rgba(34,211,238,0.55)]",
    bar: "from-cyan-400 via-blue-500 to-transparent",
  },
  purple: {
    iconBox: "border-purple-400/35 bg-purple-500/15 text-purple-300",
    glow: "group-hover:shadow-[0_0_24px_-6px_rgba(168,85,247,0.55)]",
    bar: "from-purple-500 via-blue-400 to-transparent",
  },
  emerald: {
    iconBox: "border-emerald-400/35 bg-emerald-500/15 text-emerald-300",
    glow: "group-hover:shadow-[0_0_24px_-6px_rgba(16,185,129,0.55)]",
    bar: "from-emerald-400 via-cyan-400 to-transparent",
  },
  amber: {
    iconBox: "border-amber-400/35 bg-amber-500/15 text-amber-300",
    glow: "group-hover:shadow-[0_0_24px_-6px_rgba(245,158,11,0.55)]",
    bar: "from-amber-400 via-orange-400 to-transparent",
  },
};

export function MetricCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "blue",
}: MetricCardProps) {
  const style = TONE_MAP[tone];

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className={`group hud-panel hud-panel-hover relative overflow-hidden rounded-2xl p-5 ${style.glow}`}
    >
      <div className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${style.bar} opacity-70`} />
      <div className="flex items-start justify-between gap-3">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl border ${style.iconBox}`}
        >
          <Icon className="h-5 w-5" />
        </div>
        {hint && (
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
            {hint}
          </span>
        )}
      </div>

      <div className="mt-4">
        <p className="font-mono text-3xl font-bold tracking-tight text-white">
          {value}
        </p>
        <p className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-400">
          {label}
        </p>
      </div>
    </motion.div>
  );
}
