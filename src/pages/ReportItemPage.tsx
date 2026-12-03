import { useEffect, useState, type DragEvent, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Clock,
  ImagePlus,
  Loader2,
  MapPin,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { reportAPI } from "@/services/campusApi";
import type { ReportType } from "@/types";
import {
  compressImageToDataUrl,
  HANDOVER_OPTIONS,
  REPORT_CATEGORIES,
  REPORT_STATUS_OPTIONS,
} from "@/utils/format";

export default function ReportItemPage() {
  const { id } = useParams<{ id: string }>();
  const isEditMode = Boolean(id);

  const { user, items, createReport, updateReport, notify } = useApp();
  const navigate = useNavigate();

  const [loadingExisting, setLoadingExisting] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [imageMode, setImageMode] = useState<"upload" | "url">("upload");

  const [form, setForm] = useState({
    type: "lost" as ReportType,
    name: "",
    category: "Electronics",
    description: "",
    date: new Date().toISOString().slice(0, 10),
    time: "",
    location: "",
    features: "",
    image: "",
    status: "open",
    contact: user?.email || "",
    handover: "with-student",
  });

  useEffect(() => {
    if (!isEditMode && user?.email && !form.contact) {
      setForm((prev) => ({ ...prev, contact: user.email }));
    }
  }, [user, isEditMode, form.contact]);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    const cached = items.find((r) => r.id === id);
    const populate = (r: typeof cached) => {
      if (!r || cancelled) return;
      if (user && r.reporterId !== user.id) {
        setError("You can only edit your own reports.");
      }
      setForm({
        type: (String(r.type).toLowerCase() === "found" ? "found" : "lost") as ReportType,
        name: r.name || "",
        category: r.category || "Electronics",
        description: r.description || "",
        date: r.date ? String(r.date).slice(0, 10) : new Date().toISOString().slice(0, 10),
        time: r.time || "",
        location: r.location || "",
        features: r.features || "",
        image: r.image || "",
        status: r.status || "open",
        contact: r.contact || user?.email || "",
        handover: r.handover || "with-student",
      });
      if (r.image && /^https?:\/\//i.test(r.image)) {
        setImageMode("url");
      }
      setLoadingExisting(false);
    };

    if (cached) {
      populate(cached);
    } else {
      reportAPI
        .getById(id)
        .then(populate)
        .catch((err) => {
          if (!cancelled) {
            setError(err instanceof Error ? err.message : "Report not found.");
            setLoadingExisting(false);
          }
        });
    }

    return () => {
      cancelled = true;
    };
  }, [id, items, user]);

  const setField = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (error) setError("");
  };

  const handleImageFile = async (file: File | null | undefined) => {
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setField("image", dataUrl);
      notify("Image attached and optimized.", "info");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not process image.");
    }
  };

  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    void handleImageFile(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!form.name.trim()) return setError("Item name is required.");
    if (!form.description.trim()) return setError("Description is required.");
    if (!form.date) return setError("Date is required.");
    if (!form.location.trim()) return setError("Campus location is required.");
    if (!form.features.trim()) return setError("Distinguishing features are required.");
    if (!form.contact.trim()) return setError("Contact email is required.");

    const payload = {
      type: form.type,
      name: form.name.trim(),
      category: form.category,
      description: form.description.trim(),
      date: form.date,
      time: form.time.trim() || undefined,
      location: form.location.trim(),
      features: form.features.trim(),
      image: form.image.trim() || null,
      status: form.status || "open",
      contact: form.contact.trim(),
      handover:
        form.type === "found"
          ? (form.handover.trim().slice(0, 30) || "with-student")
          : null,
    };

    setSubmitting(true);
    try {
      const saved = isEditMode && id
        ? await updateReport(id, payload)
        : await createReport(payload);
      navigate(`/items/${encodeURIComponent(saved.id)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save report.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingExisting) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-slate-400">
        <Loader2 className="h-7 w-7 animate-spin text-cyan-400" />
        <span className="font-mono text-xs uppercase tracking-widest">
          Loading Report Blueprint…
        </span>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to={isEditMode && id ? `/items/${encodeURIComponent(id)}` : "/browse"}
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 transition hover:text-cyan-300"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {isEditMode ? "Back to Item Details" : "Back to Explore"}
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="mt-4"
      >
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
          {isEditMode ? `MODIFY SIGNAL // ${id}` : "NEW CAMPUS SIGNAL"}
        </p>
        <h1 className="mt-1.5 text-3xl font-bold text-white">
          {isEditMode ? "Update Item Report" : "Report a Lost or Found Item"}
        </h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Provide accurate details so the CampusFind matching engine can connect belongings with their rightful owners.
        </p>
      </motion.div>

      {error && (
        <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-rose-400/40 bg-rose-500/15 p-4 text-sm text-rose-200">
          <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-7 space-y-6">
        {/* SECTION 1: TYPE & IDENTITY */}
        <section className="hud-panel rounded-2xl p-6">
          <div className="mb-5 flex items-center gap-2 border-b border-white/10 pb-3">
            <Sparkles className="h-4 w-4 text-cyan-400" />
            <h2 className="text-base font-bold text-white">1. Signal Type &amp; Identity</h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setField("type", "lost")}
              className={`rounded-xl border p-4 text-left transition ${
                form.type === "lost"
                  ? "border-rose-400/60 bg-rose-500/15 shadow-[0_0_24px_-8px_rgba(244,63,94,0.6)]"
                  : "border-white/10 bg-slate-950/40 hover:border-white/25"
              }`}
            >
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-rose-300">
                TYPE // LOST
              </span>
              <p className="mt-1 text-sm font-bold text-white">I Lost an Item</p>
              <p className="mt-0.5 text-xs text-slate-400">
                Log missing gear to alert finders and scan matches.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setField("type", "found")}
              className={`rounded-xl border p-4 text-left transition ${
                form.type === "found"
                  ? "border-cyan-400/60 bg-cyan-500/15 shadow-[0_0_24px_-8px_rgba(34,211,238,0.6)]"
                  : "border-white/10 bg-slate-950/40 hover:border-white/25"
              }`}
            >
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-cyan-300">
                TYPE // FOUND
              </span>
              <p className="mt-1 text-sm font-bold text-white">I Found an Item</p>
              <p className="mt-0.5 text-xs text-slate-400">
                Post discovered items so owners can verify &amp; claim.
              </p>
            </button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                Item Name *
              </label>
              <input
                type="text"
                required
                maxLength={150}
                placeholder="e.g. Sony WH-1000XM5 Headphones"
                value={form.name}
                onChange={(e) => setField("name", e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-slate-950/65 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                Category *
              </label>
              <select
                value={form.category}
                onChange={(e) => setField("category", e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-slate-950/65 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 [&>option]:bg-slate-900"
              >
                {REPORT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-300">
              Description *
            </label>
            <textarea
              required
              rows={3}
              maxLength={1000}
              placeholder="Describe the item, condition, and context around when it was lost or found…"
              value={form.description}
              onChange={(e) => setField("description", e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-slate-950/65 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
            />
          </div>
        </section>

        {/* SECTION 2: TIME, LOCATION & FEATURES */}
        <section className="hud-panel rounded-2xl p-6">
          <div className="mb-5 flex items-center gap-2 border-b border-white/10 pb-3">
            <MapPin className="h-4 w-4 text-blue-400" />
            <h2 className="text-base font-bold text-white">2. Location, Time &amp; Traits</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                <Calendar className="h-3.5 w-3.5 text-cyan-400" />
                Date *
              </label>
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => setField("date", e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-slate-950/65 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
              />
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                <Clock className="h-3.5 w-3.5 text-purple-400" />
                Approximate Time
              </label>
              <input
                type="time"
                value={form.time}
                onChange={(e) => setField("time", e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-slate-950/65 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setField("status", e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-slate-950/65 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 [&>option]:bg-slate-900"
              >
                {REPORT_STATUS_OPTIONS.map((st) => (
                  <option key={st.value} value={st.value}>
                    {st.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-300">
              Campus Location *
            </label>
            <input
              type="text"
              required
              maxLength={180}
              placeholder="e.g. Central Library 2nd Floor, Auditorium Lobby, Block C Lab 3"
              value={form.location}
              onChange={(e) => setField("location", e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-slate-950/65 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
            />
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-300">
              Identifying Features *
            </label>
            <textarea
              required
              rows={2}
              maxLength={1000}
              placeholder="Color, brand, stickers, engravings, keychain, scratches…"
              value={form.features}
              onChange={(e) => setField("features", e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-slate-950/65 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
            />
          </div>
        </section>

        {/* SECTION 3: IMAGE, CONTACT & HANDOVER */}
        <section className="hud-panel rounded-2xl p-6">
          <div className="mb-5 flex items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <ImagePlus className="h-4 w-4 text-purple-400" />
              <h2 className="text-base font-bold text-white">3. Evidence Photo &amp; Contact</h2>
            </div>

            <div className="inline-flex rounded-lg border border-white/10 bg-slate-950/60 p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setImageMode("upload")}
                className={`rounded-md px-2.5 py-1 font-semibold transition ${
                  imageMode === "upload" ? "bg-cyan-500/20 text-cyan-200" : "text-slate-400"
                }`}
              >
                Upload File
              </button>
              <button
                type="button"
                onClick={() => setImageMode("url")}
                className={`rounded-md px-2.5 py-1 font-semibold transition ${
                  imageMode === "url" ? "bg-cyan-500/20 text-cyan-200" : "text-slate-400"
                }`}
              >
                Image URL
              </button>
            </div>
          </div>

          {imageMode === "upload" ? (
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition ${
                dragging
                  ? "border-cyan-400 bg-cyan-500/10"
                  : "border-white/15 bg-slate-950/40 hover:border-cyan-400/45"
              }`}
            >
              <UploadCloud className="h-8 w-8 text-cyan-400" />
              <p className="mt-2 text-sm font-semibold text-white">
                Drag &amp; drop an item photo, or click to browse
              </p>
              <p className="mt-1 text-xs text-slate-400">
                PNG, JPG, or WebP — automatically resized for fast backend storage.
              </p>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => void handleImageFile(e.target.files?.[0])}
              />
            </label>
          ) : (
            <div>
              <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                Image URL (Optional)
              </label>
              <input
                type="url"
                placeholder="https://example.com/item-photo.jpg"
                value={form.image}
                onChange={(e) => setField("image", e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-slate-950/65 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
              />
            </div>
          )}

          {form.image && (
            <div className="mt-4 flex items-center gap-4 rounded-xl border border-white/10 bg-slate-950/60 p-3">
              <img
                src={form.image}
                alt="Preview"
                className="h-20 w-28 rounded-lg object-cover"
              />
              <div className="flex-1">
                <p className="text-xs font-semibold text-emerald-300">Photo Ready</p>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  Attached to this report payload.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setField("image", "")}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-400/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/20"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
          )}

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                Contact Email *
              </label>
              <input
                type="email"
                required
                maxLength={190}
                value={form.contact}
                onChange={(e) => setField("contact", e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-slate-950/65 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
              />
            </div>

            {form.type === "found" && (
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                  Handover Status
                </label>
                <select
                  value={form.handover}
                  onChange={(e) => setField("handover", e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-slate-950/65 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 [&>option]:bg-slate-900"
                >
                  {HANDOVER_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <Link
            to={isEditMode && id ? `/items/${encodeURIComponent(id)}` : "/browse"}
            className="rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="chamfer-corner inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 via-cyan-500 to-purple-600 px-7 py-3 text-sm font-bold text-white shadow-[0_0_28px_-6px_rgba(34,211,238,0.8)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {isEditMode ? "Saving Changes…" : "Dispatching Report…"}
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                {isEditMode ? "Save Report Changes" : "Submit Report"}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
