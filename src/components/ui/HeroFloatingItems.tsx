import { motion } from "framer-motion";
import { BookOpen, Briefcase, Headphones, KeyRound, Smartphone, ShieldCheck } from "lucide-react";

const FLOATING_ITEMS = [
  {
    id: "headphones",
    label: "Headphones",
    tag: "AUDIO // FOUND",
    loc: "Library Wing B",
    icon: Headphones,
    accent: "from-cyan-400/30 to-blue-600/30 border-cyan-400/45 text-cyan-200",
    glow: "shadow-[0_20px_45px_-12px_rgba(34,211,238,0.45)]",
    pos: "left-2 top-4 sm:left-6 sm:top-6",
    delay: 0,
    rotate: -4,
  },
  {
    id: "phone",
    label: "Smartphone",
    tag: "TECH // MATCHED",
    loc: "Tech Block C",
    icon: Smartphone,
    accent: "from-blue-500/30 to-purple-600/30 border-blue-400/45 text-blue-200",
    glow: "shadow-[0_20px_45px_-12px_rgba(59,130,246,0.45)]",
    pos: "right-2 top-2 sm:right-6 sm:top-4",
    delay: 0.6,
    rotate: 5,
  },
  {
    id: "bag",
    label: "Campus Bag",
    tag: "GEAR // ACTIVE",
    loc: "Main Cafeteria",
    icon: Briefcase,
    accent: "from-purple-500/30 to-indigo-600/30 border-purple-400/45 text-purple-200",
    glow: "shadow-[0_20px_45px_-12px_rgba(168,85,247,0.45)]",
    pos: "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20",
    delay: 0.3,
    rotate: 0,
    featured: true,
  },
  {
    id: "keys",
    label: "Dorm Keys",
    tag: "ACCESS // OPEN",
    loc: "Parking Gate 2",
    icon: KeyRound,
    accent: "from-emerald-400/25 to-cyan-600/25 border-emerald-400/45 text-emerald-200",
    glow: "shadow-[0_20px_45px_-12px_rgba(16,185,129,0.4)]",
    pos: "bottom-4 left-4 sm:bottom-6 sm:left-8",
    delay: 1.1,
    rotate: 4,
  },
  {
    id: "books",
    label: "Textbooks",
    tag: "STUDY // VERIFIED",
    loc: "Auditorium Hall",
    icon: BookOpen,
    accent: "from-sky-400/25 to-violet-600/25 border-sky-400/45 text-sky-200",
    glow: "shadow-[0_20px_45px_-12px_rgba(56,189,248,0.4)]",
    pos: "bottom-3 right-3 sm:bottom-5 sm:right-6",
    delay: 1.5,
    rotate: -5,
  },
];

export function HeroFloatingItems() {
  return (
    <div className="relative mx-auto h-[360px] w-full max-w-[490px] select-none sm:h-[420px]">
      {/* Tactical radar rings behind 3D cards */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="h-72 w-72 rounded-full border border-cyan-400/15 bg-blue-500/5 blur-[1px]" />
        <div className="absolute h-52 w-52 rounded-full border border-purple-400/20" />
        <div className="absolute h-88 w-88 rounded-full border border-dashed border-blue-400/15" />
      </div>

      {FLOATING_ITEMS.map((card) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.id}
            initial={{ opacity: 0, scale: 0.88, y: 18 }}
            animate={{
              opacity: 1,
              scale: 1,
              y: [0, -8, 0],
            }}
            transition={{
              opacity: { duration: 0.45, delay: card.delay * 0.25 },
              scale: { duration: 0.45, delay: card.delay * 0.25 },
              y: {
                duration: 4.5 + card.delay,
                repeat: Infinity,
                ease: "easeInOut",
              },
            }}
            whileHover={{
              scale: 1.07,
              rotate: 0,
              zIndex: 30,
              transition: { duration: 0.2 },
            }}
            style={{ rotate: card.rotate }}
            className={`absolute ${card.pos} ${
              card.featured ? "w-48 sm:w-52" : "w-38 sm:w-44"
            } cursor-default rounded-2xl border bg-[#0b1328]/90 p-3.5 backdrop-blur-xl ${card.accent} ${card.glow}`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-gradient-to-br from-white/15 to-white/5 shadow-inner">
                <Icon className="h-5 w-5" />
              </div>
              <span className="font-mono text-[9px] font-semibold uppercase tracking-wider opacity-85">
                {card.tag}
              </span>
            </div>
            <div className="mt-3">
              <p className="font-display text-sm font-bold text-white">
                {card.label}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-300/80">{card.loc}</p>
            </div>
            {card.featured && (
              <div className="mt-2.5 flex items-center gap-1.5 rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-2 py-1 text-[10px] font-medium text-emerald-200">
                <ShieldCheck className="h-3.5 w-3.5" />
                Verified Handover Ready
              </div>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
