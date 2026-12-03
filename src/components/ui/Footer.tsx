import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-cyan-400/15 bg-[#050812]/90">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-white">
            CAMPUS<span className="text-cyan-400">FIND</span>
          </span>
          <span className="text-slate-600">|</span>
          <span className="inline-flex items-center gap-1.5 text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-cyan-400" />
            Smart Campus Lost &amp; Found Recovery Hub
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <Link to="/browse" className="transition hover:text-cyan-300">
            Explore Items
          </Link>
          <Link to="/report" className="transition hover:text-cyan-300">
            Report Lost / Found
          </Link>
          <Link to="/dashboard" className="transition hover:text-cyan-300">
            Student Dashboard
          </Link>
          <span className="font-mono text-[11px] text-slate-500">
            © {new Date().getFullYear()} CampusFind
          </span>
        </div>
      </div>
    </footer>
  );
}
