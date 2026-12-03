import { motion } from "framer-motion";

const PARTICLES = [
  { id: 1, left: "8%", top: "18%", size: 3, duration: 9, delay: 0 },
  { id: 2, left: "22%", top: "68%", size: 2, duration: 11, delay: 1.4 },
  { id: 3, left: "38%", top: "28%", size: 3, duration: 13, delay: 0.6 },
  { id: 4, left: "56%", top: "76%", size: 2, duration: 10, delay: 2.1 },
  { id: 5, left: "72%", top: "22%", size: 4, duration: 12, delay: 0.9 },
  { id: 6, left: "88%", top: "60%", size: 3, duration: 14, delay: 1.8 },
  { id: 7, left: "93%", top: "15%", size: 2, duration: 11, delay: 0.3 },
  { id: 8, left: "14%", top: "86%", size: 3, duration: 12, delay: 2.4 },
];

export function GamingBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#060913]"
    >
      {/* Subtle tactical grid */}
      <div className="cyber-grid absolute inset-0 opacity-70" />

      {/* Top-left electric blue aura */}
      <div
        className="animate-pulse-glow absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full blur-[130px]"
        style={{
          background:
            "radial-gradient(circle, rgba(37, 99, 235, 0.28) 0%, rgba(6, 182, 212, 0.08) 55%, transparent 75%)",
        }}
      />

      {/* Mid-right neon purple aura */}
      <div
        className="animate-pulse-glow absolute -right-40 top-1/4 h-[540px] w-[540px] rounded-full blur-[140px]"
        style={{
          animationDelay: "2.2s",
          background:
            "radial-gradient(circle, rgba(139, 92, 246, 0.22) 0%, rgba(59, 130, 246, 0.08) 55%, transparent 75%)",
        }}
      />

      {/* Bottom cyan floor glow */}
      <div
        className="absolute -bottom-48 left-1/3 h-[420px] w-[620px] rounded-full blur-[150px]"
        style={{
          background:
            "radial-gradient(circle, rgba(6, 182, 212, 0.14) 0%, transparent 70%)",
        }}
      />

      {/* Sparse floating cyber particles */}
      {PARTICLES.map((p) => (
        <motion.span
          key={p.id}
          className="absolute rounded-full bg-cyan-300/60 shadow-[0_0_10px_rgba(34,211,238,0.8)]"
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
          }}
          animate={{
            y: [-10, 14, -10],
            opacity: [0.25, 0.75, 0.25],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Vignette edge polish */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 30%, transparent 35%, rgba(4, 6, 15, 0.65) 100%)",
        }}
      />
    </div>
  );
}
