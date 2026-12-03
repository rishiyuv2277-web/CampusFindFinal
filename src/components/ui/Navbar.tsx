import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  Compass,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  PlusCircle,
  Radar,
  RefreshCw,
  Search,
  UserPlus,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";

export function Navbar() {
  const { user, serverStatus, refreshAll, logout } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const handleSync = async () => {
    setSyncing(true);
    try {
      await refreshAll();
    } finally {
      setSyncing(false);
    }
  };

  const navItems = [
    { to: "/", label: "Hub", icon: Radar },
    { to: "/browse", label: "Explore Items", icon: Compass },
    { to: "/report", label: "Report Item", icon: PlusCircle },
    ...(user ? [{ to: "/dashboard", label: "Dashboard", icon: LayoutDashboard }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-cyan-400/15 bg-[#060913]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="group flex items-center gap-2.5">
          <div className="chamfer-corner flex h-9 w-9 items-center justify-center bg-gradient-to-br from-blue-500 via-cyan-400 to-purple-500 text-slate-950 shadow-[0_0_20px_-4px_rgba(34,211,238,0.85)] transition-transform group-hover:scale-105">
            <Search className="h-4.5 w-4.5 stroke-[2.5]" />
          </div>
          <div className="leading-none">
            <span className="font-display text-lg font-bold tracking-tight text-white">
              CAMPUS<span className="text-cyan-400">FIND</span>
            </span>
            <span className="block font-mono text-[9px] uppercase tracking-[0.22em] text-slate-400">
              Recovery Grid
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1 md:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `relative flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold tracking-wide transition-colors ${
                    isActive ? "text-white" : "text-slate-400 hover:text-slate-100"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="navbar-active-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-lg border border-cyan-400/35 bg-gradient-to-r from-blue-600/25 via-cyan-500/20 to-purple-600/25 shadow-[0_0_20px_-6px_rgba(34,211,238,0.5)]"
                      />
                    )}
                    <Icon className="relative z-10 h-3.5 w-3.5 text-cyan-400" />
                    <span className="relative z-10">{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          {/* Backend telemetry status */}
          <button
            type="button"
            onClick={handleSync}
            title="Sync with CampusFind Java API"
            className="hidden items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 font-mono text-[11px] text-slate-300 transition hover:border-cyan-400/40 hover:text-white lg:flex"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                serverStatus === "connected"
                  ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]"
                  : serverStatus === "offline"
                    ? "bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.9)]"
                    : "animate-pulse bg-amber-400"
              }`}
            />
            <span>
              {serverStatus === "connected"
                ? "API ONLINE"
                : serverStatus === "offline"
                  ? "API OFFLINE"
                  : "SYNCING"}
            </span>
            <RefreshCw className={`h-3 w-3 text-slate-400 ${syncing ? "animate-spin text-cyan-300" : ""}`} />
          </button>

          {user ? (
            <div className="relative hidden md:block" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                className="flex items-center gap-2.5 rounded-xl border border-cyan-400/25 bg-slate-900/80 py-1.5 pl-2 pr-3 text-left transition hover:border-cyan-400/50"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 font-display text-xs font-bold text-white">
                  {user.name?.[0]?.toUpperCase() || "S"}
                </span>
                <span className="hidden leading-tight lg:block">
                  <span className="block text-xs font-semibold text-white">
                    {user.name.split(" ")[0]}
                  </span>
                  <span className="block font-mono text-[10px] text-cyan-300">
                    {user.rollNo}
                  </span>
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
                    menuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ duration: 0.16 }}
                    className="hud-panel absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl p-2"
                  >
                    <div className="border-b border-white/10 px-3 py-2.5">
                      <p className="truncate text-sm font-bold text-white">{user.name}</p>
                      <p className="truncate font-mono text-[11px] text-cyan-300">
                        {user.rollNo} · {user.department}
                      </p>
                      <p className="truncate text-xs text-slate-400">{user.email}</p>
                    </div>
                    <div className="mt-1 space-y-1">
                      <button
                        type="button"
                        onClick={() => navigate("/dashboard")}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-cyan-500/15 hover:text-white"
                      >
                        <LayoutDashboard className="h-4 w-4 text-cyan-400" />
                        Student Dashboard
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate("/report")}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-blue-500/15 hover:text-white"
                      >
                        <PlusCircle className="h-4 w-4 text-blue-400" />
                        File New Report
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await logout();
                          navigate("/");
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-rose-300 transition hover:bg-rose-500/15 hover:text-rose-200"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-cyan-400/45 hover:text-white"
              >
                <LogIn className="h-3.5 w-3.5 text-cyan-400" />
                Sign In
              </Link>
              <Link
                to="/signup"
                className="chamfer-corner inline-flex items-center gap-1.5 bg-gradient-to-r from-blue-600 via-cyan-500 to-purple-600 px-4 py-2 text-xs font-bold text-white shadow-[0_0_24px_-6px_rgba(34,211,238,0.75)] transition hover:brightness-110"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Join Hub
              </Link>
            </div>
          )}

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 transition hover:border-cyan-400/40 md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-white/10 bg-[#080d1e]/95 backdrop-blur-xl md:hidden"
          >
            <div className="space-y-2 px-4 py-4">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === "/"}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                        isActive
                          ? "border border-cyan-400/35 bg-cyan-500/15 text-white"
                          : "text-slate-300 hover:bg-white/5"
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 text-cyan-400" />
                    {item.label}
                  </NavLink>
                );
              })}

              <div className="border-t border-white/10 pt-3">
                {user ? (
                  <div className="space-y-2">
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                      <p className="text-sm font-bold text-white">{user.name}</p>
                      <p className="font-mono text-xs text-cyan-300">
                        {user.rollNo} · {user.department}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await logout();
                        navigate("/");
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 py-2.5 text-sm font-semibold text-rose-200"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to="/login"
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 py-2.5 text-sm font-semibold text-white"
                    >
                      <LogIn className="h-4 w-4 text-cyan-400" />
                      Sign In
                    </Link>
                    <Link
                      to="/signup"
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 py-2.5 text-sm font-bold text-white"
                    >
                      <UserPlus className="h-4 w-4" />
                      Sign Up
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
