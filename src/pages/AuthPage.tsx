import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  IdCard,
  Loader2,
  Lock,
  Mail,
  Radar,
  Search,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useApp } from "@/context/AppContext";

interface AuthPageProps {
  initialMode: "login" | "signup";
}

export default function AuthPage({ initialMode }: AuthPageProps) {
  const { user, login, signup } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget =
    (location.state as { from?: string } | null)?.from || "/dashboard";

  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    rollNo: "",
    department: "",
    email: "",
    password: "",
  });

  useEffect(() => {
    setMode(initialMode);
    setError("");
  }, [initialMode]);

  useEffect(() => {
    if (user) {
      navigate(redirectTarget, { replace: true });
    }
  }, [user, navigate, redirectTarget]);

  const setField = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (error) setError("");
  };

  const isSignup = mode === "signup";

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    const email = form.email.trim();
    if (!email || !email.includes("@")) {
      setError("Please enter a valid college email address.");
      return;
    }

    if (isSignup) {
      if (form.name.trim().length < 3) {
        setError("Full name must be at least 3 characters.");
        return;
      }
      if (form.rollNo.trim().length < 3) {
        setError("Roll number must be at least 3 characters.");
        return;
      }
      if (!form.department.trim()) {
        setError("Please enter your department.");
        return;
      }
      if (form.password.length < 8) {
        setError("Password must be at least 8 characters long.");
        return;
      }
    } else if (!form.password) {
      setError("Please enter your password.");
      return;
    }

    setBusy(true);
    try {
      if (isSignup) {
        await signup({
          name: form.name.trim(),
          rollNo: form.rollNo.trim().toUpperCase(),
          department: form.department.trim(),
          email,
          password: form.password,
        });
      } else {
        await login({
          email,
          password: form.password,
        });
      }
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isSignup
            ? "Could not create your student account."
            : "Sign in failed. Check your credentials.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl items-center px-4 py-10 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="hud-panel gradient-border-glow grid w-full overflow-hidden rounded-3xl lg:grid-cols-12"
      >
        {/* Left Animated Visual Panel */}
        <div className="relative flex flex-col justify-between overflow-hidden border-b border-white/10 bg-gradient-to-br from-blue-950/80 via-[#0b1228] to-purple-950/75 p-8 sm:p-10 lg:col-span-5 lg:border-b-0 lg:border-r">
          <div className="cyber-grid absolute inset-0 opacity-60" />
          <motion.div
            animate={{ scale: [1, 1.08, 1], opacity: [0.35, 0.65, 0.35] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-cyan-500/20 blur-3xl"
          />

          <div className="relative z-10">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="chamfer-corner flex h-10 w-10 items-center justify-center bg-gradient-to-br from-blue-500 via-cyan-400 to-purple-500 text-slate-950 shadow-[0_0_24px_-4px_rgba(34,211,238,0.85)]">
                <Search className="h-5 w-5 stroke-[2.5]" />
              </div>
              <span className="font-display text-xl font-bold tracking-tight text-white">
                CAMPUS<span className="text-cyan-400">FIND</span>
              </span>
            </Link>

            <p className="mt-8 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-cyan-300">
              STUDENT ACCESS TERMINAL
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold leading-tight text-white sm:text-4xl">
              Recover what matters on campus.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Authenticate with your student credentials to file lost or found signals, review smart matches, and verify item claims.
            </p>
          </div>

          <div className="relative z-10 mt-8 space-y-3">
            <div className="flex items-center gap-3 rounded-2xl border border-cyan-400/25 bg-white/[0.04] p-3.5 backdrop-blur-md">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300">
                <Radar className="h-4.5 w-4.5" />
              </div>
              <div>
                <p className="text-xs font-bold text-white">Real-Time Backend Sync</p>
                <p className="text-[11px] text-slate-400">
                  Connected directly to the CampusFind Spring Boot &amp; MySQL registry.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-purple-400/25 bg-white/[0.04] p-3.5 backdrop-blur-md">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-500/15 text-purple-300">
                <ShieldCheck className="h-4.5 w-4.5" />
              </div>
              <div>
                <p className="text-xs font-bold text-white">Secret-Detail Verification</p>
                <p className="text-[11px] text-slate-400">
                  Bearer-authenticated sessions protect your reports and claim approvals.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-7">
          <div className="mx-auto w-full max-w-md">
            {/* Mode Switcher */}
            <div className="mb-7 grid grid-cols-2 rounded-xl border border-white/10 bg-white/[0.03] p-1">
              <Link
                to="/login"
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
                className={`rounded-lg py-2 text-center text-xs font-bold uppercase tracking-wider transition ${
                  !isSignup
                    ? "bg-gradient-to-r from-blue-600/80 to-cyan-500/80 text-white shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                onClick={() => {
                  setMode("signup");
                  setError("");
                }}
                className={`rounded-lg py-2 text-center text-xs font-bold uppercase tracking-wider transition ${
                  isSignup
                    ? "bg-gradient-to-r from-blue-600/80 to-purple-600/80 text-white shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Sign Up
              </Link>
            </div>

            <h2 className="text-2xl font-bold text-white">
              {isSignup ? "Create Student Account" : "Welcome Back, Agent"}
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              {isSignup
                ? "Register with your roll number and college email."
                : "Enter your registered email and password to continue."}
            </p>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-400/40 bg-rose-500/15 px-3.5 py-3 text-sm text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {isSignup && (
                <>
                  <div>
                    <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                      Full Name
                    </label>
                    <div className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-slate-950/60 px-3.5 transition focus-within:border-cyan-400 focus-within:ring-2 focus-within:ring-cyan-400/20">
                      <UserRound className="h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        required
                        minLength={3}
                        maxLength={120}
                        placeholder="e.g. Aarav Sharma"
                        value={form.name}
                        onChange={(e) => setField("name", e.target.value)}
                        className="w-full bg-transparent py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                        Roll Number
                      </label>
                      <div className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-slate-950/60 px-3.5 transition focus-within:border-cyan-400 focus-within:ring-2 focus-within:ring-cyan-400/20">
                        <IdCard className="h-4 w-4 text-slate-400" />
                        <input
                          type="text"
                          required
                          minLength={3}
                          maxLength={50}
                          placeholder="e.g. 22CSE041"
                          value={form.rollNo}
                          onChange={(e) => setField("rollNo", e.target.value)}
                          className="w-full bg-transparent py-3 font-mono text-sm uppercase text-white placeholder:normal-case placeholder:text-slate-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                        Department
                      </label>
                      <div className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-slate-950/60 px-3.5 transition focus-within:border-cyan-400 focus-within:ring-2 focus-within:ring-cyan-400/20">
                        <Building2 className="h-4 w-4 text-slate-400" />
                        <input
                          type="text"
                          required
                          maxLength={120}
                          placeholder="e.g. CSE"
                          value={form.department}
                          onChange={(e) => setField("department", e.target.value)}
                          className="w-full bg-transparent py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                  College Email
                </label>
                <div className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-slate-950/60 px-3.5 transition focus-within:border-cyan-400 focus-within:ring-2 focus-within:ring-cyan-400/20">
                  <Mail className="h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    maxLength={190}
                    autoComplete="email"
                    placeholder="student@college.edu"
                    value={form.email}
                    onChange={(e) => setField("email", e.target.value)}
                    className="w-full bg-transparent py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                  Password
                </label>
                <div className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-slate-950/60 px-3.5 transition focus-within:border-cyan-400 focus-within:ring-2 focus-within:ring-cyan-400/20">
                  <Lock className="h-4 w-4 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={isSignup ? 8 : 1}
                    maxLength={100}
                    autoComplete={isSignup ? "new-password" : "current-password"}
                    placeholder={isSignup ? "Minimum 8 characters" : "Enter your password"}
                    value={form.password}
                    onChange={(e) => setField("password", e.target.value)}
                    className="w-full bg-transparent py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="rounded-md p-1 text-slate-400 transition hover:text-cyan-300"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="chamfer-corner mt-2 flex w-full items-center justify-center gap-2 bg-gradient-to-r from-blue-600 via-cyan-500 to-purple-600 py-3.5 text-sm font-bold text-white shadow-[0_0_28px_-6px_rgba(34,211,238,0.75)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busy ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {isSignup ? "Creating Account…" : "Authenticating…"}
                  </>
                ) : (
                  <>
                    {isSignup ? "Create Student Account" : "Sign In to CampusFind"}
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
