import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useApp } from "@/context/AppContext";

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => {
          const Icon =
            toast.kind === "error"
              ? AlertCircle
              : toast.kind === "info"
                ? Info
                : CheckCircle2;

          const accent =
            toast.kind === "error"
              ? "border-rose-400/40 text-rose-200 shadow-[0_0_24px_-6px_rgba(244,63,94,0.45)]"
              : toast.kind === "info"
                ? "border-blue-400/40 text-blue-100 shadow-[0_0_24px_-6px_rgba(59,130,246,0.45)]"
                : "border-cyan-400/45 text-cyan-100 shadow-[0_0_24px_-6px_rgba(34,211,238,0.45)]";

          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 18, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.95 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className={`pointer-events-auto flex items-center gap-3 rounded-xl border bg-[#0b1124]/95 px-4 py-3 text-sm backdrop-blur-xl ${accent}`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="flex-1 font-medium leading-snug text-slate-100">
                {toast.message}
              </span>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="rounded-md p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
