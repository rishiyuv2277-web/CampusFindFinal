import { prettyLabel } from "@/utils/format";

export function TypeBadge({ type }: { type: string }) {
  const isFound = String(type).toLowerCase() === "found";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider backdrop-blur-md ${
        isFound
          ? "border-cyan-400/40 bg-cyan-500/15 text-cyan-200 shadow-[0_0_14px_-4px_rgba(34,211,238,0.55)]"
          : "border-rose-400/40 bg-rose-500/15 text-rose-200 shadow-[0_0_14px_-4px_rgba(244,63,94,0.5)]"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isFound ? "bg-cyan-300" : "bg-rose-400"
        }`}
      />
      {isFound ? "Found" : "Lost"}
    </span>
  );
}

export function ReportStatusBadge({ status }: { status?: string | null }) {
  const normalized = String(status ?? "open").toLowerCase();

  let style =
    "border-blue-400/35 bg-blue-500/15 text-blue-200";
  if (normalized === "returned") {
    style =
      "border-emerald-400/40 bg-emerald-500/15 text-emerald-200 shadow-[0_0_14px_-4px_rgba(16,185,129,0.5)]";
  } else if (normalized === "under-review") {
    style =
      "border-amber-400/40 bg-amber-500/15 text-amber-200";
  } else if (normalized === "matched") {
    style =
      "border-purple-400/40 bg-purple-500/15 text-purple-200";
  } else if (normalized === "found") {
    style =
      "border-cyan-400/40 bg-cyan-500/15 text-cyan-200";
  }

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider backdrop-blur-md ${style}`}
    >
      {prettyLabel(normalized)}
    </span>
  );
}

export function ClaimStatusBadge({ status }: { status?: string | null }) {
  const normalized = String(status ?? "pending").toLowerCase();

  let style = "border-amber-400/40 bg-amber-500/15 text-amber-200";
  if (normalized === "approved") {
    style = "border-emerald-400/45 bg-emerald-500/15 text-emerald-200";
  } else if (normalized === "declined") {
    style = "border-rose-400/40 bg-rose-500/15 text-rose-200";
  }

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider ${style}`}
    >
      {prettyLabel(normalized)}
    </span>
  );
}
