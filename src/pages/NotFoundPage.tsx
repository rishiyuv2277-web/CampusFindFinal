import { Link } from "react-router-dom";
import { Compass, Home, Radar } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-2xl items-center justify-center px-4 py-16">
      <div className="hud-panel gradient-border-glow w-full rounded-3xl p-10 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/35 bg-cyan-500/15 text-cyan-300">
          <Radar className="h-7 w-7" />
        </div>
        <p className="mt-5 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-cyan-400">
          ERROR 404 // SIGNAL LOST
        </p>
        <h1 className="mt-2 text-3xl font-bold text-white">Sector Not Found</h1>
        <p className="mt-2 text-sm text-slate-400">
          The requested page coordinates do not exist on CampusFind.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="chamfer-corner inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 text-xs font-bold text-white"
          >
            <Home className="h-4 w-4" />
            Return to Hub
          </Link>
          <Link
            to="/browse"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-semibold text-slate-200 hover:text-white"
          >
            <Compass className="h-4 w-4 text-cyan-400" />
            Explore Items
          </Link>
        </div>
      </div>
    </div>
  );
}
