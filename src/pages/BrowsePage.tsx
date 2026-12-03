import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  AlertCircle,
  Filter,
  MapPin,
  PlusCircle,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import type { ItemReport } from "@/types";
import { REPORT_CATEGORIES, REPORT_STATUS_OPTIONS } from "@/utils/format";
import { ItemCard } from "@/components/ui/ItemCard";
import { ItemCardSkeleton } from "@/components/ui/Skeletons";
import { MatchesModal } from "@/components/MatchesModal";

export default function BrowsePage() {
  const { items, loading, apiError, refreshPublic } = useApp();

  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "lost" | "found">("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [locationFilter, setLocationFilter] = useState("all");
  const [matchTarget, setMatchTarget] = useState<ItemReport | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>(REPORT_CATEGORIES);
    items.forEach((item) => {
      if (item.category) set.add(item.category);
    });
    return Array.from(set);
  }, [items]);

  const locations = useMemo(() => {
    const set = new Set<string>();
    items.forEach((item) => {
      if (item.location?.trim()) set.add(item.location.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const itemType = String(item.type || "").toLowerCase();
      if (typeFilter !== "all" && itemType !== typeFilter) return false;
      if (categoryFilter !== "all" && item.category !== categoryFilter) return false;
      if (
        statusFilter !== "all" &&
        String(item.status || "").toLowerCase() !== statusFilter
      ) {
        return false;
      }
      if (
        locationFilter !== "all" &&
        String(item.location || "").trim() !== locationFilter
      ) {
        return false;
      }
      if (!q) return true;
      return [
        item.name,
        item.description,
        item.features,
        item.location,
        item.category,
        item.reporterName,
        item.id,
      ].some((val) => String(val || "").toLowerCase().includes(q));
    });
  }, [items, query, typeFilter, categoryFilter, statusFilter, locationFilter]);

  const hasActiveFilters =
    query !== "" ||
    typeFilter !== "all" ||
    categoryFilter !== "all" ||
    statusFilter !== "all" ||
    locationFilter !== "all";

  const resetFilters = () => {
    setQuery("");
    setTypeFilter("all");
    setCategoryFilter("all");
    setStatusFilter("all");
    setLocationFilter("all");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
      >
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
            DISCOVERY SCANNER
          </p>
          <h1 className="mt-1.5 text-3xl font-bold text-white sm:text-4xl">
            Explore Campus Items
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Search live lost and found reports across campus zones, filter by category or status, and open any listing to claim.
          </p>
        </div>

        <Link
          to="/report"
          className="chamfer-corner inline-flex shrink-0 items-center justify-center gap-2 bg-gradient-to-r from-blue-600 via-cyan-500 to-purple-600 px-5 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-[0_0_24px_-6px_rgba(34,211,238,0.75)] transition hover:brightness-110"
        >
          <PlusCircle className="h-4 w-4" />
          Report Item
        </Link>
      </motion.div>

      {/* Filter HUD Panel */}
      <div className="hud-panel mt-7 rounded-2xl p-4 sm:p-5">
        {/* Type Pills + Search */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="inline-grid grid-cols-3 rounded-xl border border-white/10 bg-slate-950/60 p-1 sm:w-auto">
            {(["all", "lost", "found"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`rounded-lg px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider transition ${
                  typeFilter === t
                    ? t === "lost"
                      ? "bg-rose-500/25 text-rose-200 ring-1 ring-rose-400/50"
                      : t === "found"
                        ? "bg-cyan-500/25 text-cyan-200 ring-1 ring-cyan-400/50"
                        : "bg-blue-500/25 text-white ring-1 ring-blue-400/50"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {t === "all" ? `All (${items.length})` : t}
              </button>
            ))}
          </div>

          <div className="flex flex-1 items-center gap-2.5 rounded-xl border border-white/15 bg-slate-950/70 px-3.5 transition focus-within:border-cyan-400 focus-within:ring-2 focus-within:ring-cyan-400/20">
            <Search className="h-4 w-4 shrink-0 text-cyan-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by item name, location, description, features, or ID…"
              className="w-full bg-transparent py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Secondary Dropdown Filters */}
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2 text-xs text-slate-300">
            <Filter className="h-3.5 w-3.5 shrink-0 text-purple-400" />
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full bg-transparent text-xs font-medium text-white focus:outline-none [&>option]:bg-slate-900"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2 text-xs text-slate-300">
            <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-transparent text-xs font-medium text-white focus:outline-none [&>option]:bg-slate-900"
            >
              <option value="all">All Statuses</option>
              {REPORT_STATUS_OPTIONS.map((st) => (
                <option key={st.value} value={st.value}>
                  {st.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2 text-xs text-slate-300">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-blue-400" />
            <select
              aria-label="Filter by location"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="w-full bg-transparent text-xs font-medium text-white focus:outline-none [&>option]:bg-slate-900"
            >
              <option value="all">All Campus Locations</option>
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-950/40 px-3.5 py-2">
            <span className="font-mono text-xs text-slate-400">
              Showing <strong className="text-cyan-300">{filtered.length}</strong> results
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-300 transition hover:text-white"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {apiError && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-400/35 bg-rose-500/10 p-4 text-sm text-rose-200">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-4.5 w-4.5 shrink-0" />
            <span>{apiError}</span>
          </div>
          <button
            type="button"
            onClick={refreshPublic}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300/35 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      )}

      {/* Results Grid */}
      <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {loading && items.length === 0 ? (
          [0, 1, 2, 3, 4, 5].map((idx) => <ItemCardSkeleton key={idx} />)
        ) : filtered.length > 0 ? (
          filtered.map((item, idx) => (
            <ItemCard
              key={item.id}
              item={item}
              index={idx}
              onQuickMatches={setMatchTarget}
            />
          ))
        ) : (
          <div className="hud-panel col-span-full rounded-2xl p-12 text-center">
            <Search className="mx-auto h-9 w-9 text-slate-500" />
            <h2 className="mt-3 text-lg font-bold text-white">No matching items found</h2>
            <p className="mt-1 text-sm text-slate-400">
              Try broadening your search terms or clearing active category/location filters.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 inline-flex items-center gap-2 rounded-xl border border-cyan-400/35 bg-cyan-500/15 px-4 py-2 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/25"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset All Filters
              </button>
            )}
          </div>
        )}
      </div>

      <MatchesModal item={matchTarget} onClose={() => setMatchTarget(null)} />
    </div>
  );
}
