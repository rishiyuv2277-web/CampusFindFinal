import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Compass,
  PlusCircle,
  Radar,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import type { ItemReport } from "@/types";
import { HeroFloatingItems } from "@/components/ui/HeroFloatingItems";
import { ItemCard } from "@/components/ui/ItemCard";
import { ItemCardSkeleton } from "@/components/ui/Skeletons";
import { MatchesModal } from "@/components/MatchesModal";

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Log a Campus Signal",
    desc: "File a lost or found report in seconds with campus location, time, distinguishing traits, and an optional photo.",
    icon: Radar,
    accent: "text-cyan-300 border-cyan-400/35 bg-cyan-500/10",
  },
  {
    step: "02",
    title: "Smart Match Detection",
    desc: "CampusFind automatically compares categories, campus zones, item names, and unique details across opposite reports.",
    icon: Sparkles,
    accent: "text-purple-300 border-purple-400/35 bg-purple-500/10",
  },
  {
    step: "03",
    title: "Verify & Recover",
    desc: "Owners submit a private identifying detail to claim found items. Finders verify and mark items safely returned.",
    icon: ShieldCheck,
    accent: "text-emerald-300 border-emerald-400/35 bg-emerald-500/10",
  },
];

export default function LandingPage() {
  const { items, loading, apiError, refreshPublic, user } = useApp();
  const [matchTarget, setMatchTarget] = useState<ItemReport | null>(null);

  const lostCount = items.filter((i) => String(i.type).toLowerCase() === "lost").length;
  const foundCount = items.filter((i) => String(i.type).toLowerCase() === "found").length;
  const returnedCount = items.filter(
    (i) => String(i.status).toLowerCase() === "returned",
  ).length;
  const recentItems = items.slice(0, 6);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* HERO SECTION */}
      <section className="hud-panel gradient-border-glow relative overflow-hidden rounded-3xl p-6 sm:p-10 lg:p-14">
        {/* Animated gradient mesh inside hero */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-gradient-to-br from-blue-600/25 via-cyan-500/15 to-purple-600/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-gradient-to-tr from-purple-600/20 via-blue-600/15 to-transparent blur-3xl"
        />

        <div className="relative z-10 grid items-center gap-10 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />
              CampusFind // Smart Recovery Hub
            </div>

            <h1 className="mt-5 font-display text-4xl font-bold leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-6xl">
              LOST SOMETHING?{" "}
              <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-purple-400 bg-clip-text text-transparent">
                LET&apos;S FIND IT.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Your campus recovery hub. Connecting lost belongings with their rightful owners.
            </p>

            {/* Primary Hero CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/browse"
                className="chamfer-corner group inline-flex items-center gap-2.5 bg-gradient-to-r from-blue-600 via-cyan-500 to-purple-600 px-6 py-3.5 text-sm font-bold text-white shadow-[0_0_30px_-6px_rgba(34,211,238,0.85)] transition hover:scale-[1.02] hover:brightness-110"
              >
                <Compass className="h-4.5 w-4.5" />
                Explore Items
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <Link
                to={user ? "/report" : "/login"}
                state={user ? undefined : { from: "/report" }}
                className="inline-flex items-center gap-2.5 rounded-xl border border-cyan-400/35 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:border-cyan-300 hover:bg-cyan-500/15 hover:shadow-[0_0_24px_-8px_rgba(34,211,238,0.55)]"
              >
                <PlusCircle className="h-4.5 w-4.5 text-cyan-300" />
                Report an Item
              </Link>
            </div>

            {/* Real-time Telemetry Strip */}
            <div className="mt-9 grid grid-cols-3 gap-3 border-t border-white/10 pt-6 sm:max-w-lg">
              <div>
                <p className="font-mono text-2xl font-bold text-white">{lostCount}</p>
                <p className="text-[11px] font-medium uppercase tracking-wider text-rose-300/90">
                  Lost Signals
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl font-bold text-white">{foundCount}</p>
                <p className="text-[11px] font-medium uppercase tracking-wider text-cyan-300/90">
                  Found Items
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl font-bold text-white">{returnedCount}</p>
                <p className="text-[11px] font-medium uppercase tracking-wider text-emerald-300/90">
                  Returned
                </p>
              </div>
            </div>
          </motion.div>

          {/* 3D Floating Objects Showcase */}
          <div className="lg:col-span-6">
            <HeroFloatingItems />
          </div>
        </div>
      </section>

      {/* HOW CAMPUSFIND WORKS */}
      <section className="mt-16">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
              OPERATIONAL WORKFLOW
            </p>
            <h2 className="mt-1.5 text-2xl font-bold text-white sm:text-3xl">
              How CampusFind Works
            </h2>
          </div>
          <p className="max-w-md text-sm text-slate-400">
            Built for fast campus reporting, transparent ownership verification, and zero guesswork.
          </p>
        </div>

        <div className="mt-7 grid gap-5 md:grid-cols-3">
          {HOW_IT_WORKS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.08 }}
                whileHover={{ y: -4 }}
                className="hud-panel hud-panel-hover relative overflow-hidden rounded-2xl p-6"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl border ${item.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-2xl font-bold text-white/15">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {item.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* RECENT LOST & FOUND ITEMS FROM BACKEND */}
      <section className="mt-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-purple-400">
              LIVE CAMPUS FEED
            </p>
            <h2 className="mt-1.5 text-2xl font-bold text-white sm:text-3xl">
              Recent Lost &amp; Found Reports
            </h2>
          </div>

          <Link
            to="/browse"
            className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/30 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-200 transition hover:border-cyan-300 hover:bg-cyan-500/20"
          >
            View All Listings
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300/35 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-500/25"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry Sync
            </button>
          </div>
        )}

        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {loading && items.length === 0 ? (
            [0, 1, 2, 3, 4, 5].map((idx) => <ItemCardSkeleton key={idx} />)
          ) : recentItems.length > 0 ? (
            recentItems.map((item, idx) => (
              <ItemCard
                key={item.id}
                item={item}
                index={idx}
                onQuickMatches={setMatchTarget}
              />
            ))
          ) : (
            <div className="hud-panel col-span-full rounded-2xl p-10 text-center">
              <CheckCircle2 className="mx-auto h-9 w-9 text-cyan-400/70" />
              <h3 className="mt-3 text-lg font-bold text-white">No reports logged yet</h3>
              <p className="mt-1 text-sm text-slate-400">
                Be the first to report a lost or found item on campus.
              </p>
              <Link
                to="/report"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 text-xs font-bold text-white"
              >
                <PlusCircle className="h-4 w-4" />
                Report an Item
              </Link>
            </div>
          )}
        </div>
      </section>

      <MatchesModal item={matchTarget} onClose={() => setMatchTarget(null)} />
    </div>
  );
}
