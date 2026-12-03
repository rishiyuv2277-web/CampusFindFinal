import {
  BookOpen,
  Headphones,
  KeyRound,
  PackageSearch,
  Shirt,
  Smartphone,
  Sparkles,
  Wallet,
  Briefcase,
  type LucideIcon,
} from "lucide-react";

export const REPORT_CATEGORIES = [
  "Electronics",
  "Accessories",
  "Documents",
  "Books & notes",
  "Personal items",
  "Clothing",
  "Other",
] as const;

export const HANDOVER_OPTIONS = [
  { value: "with-student", label: "With Finder (Student)" },
  { value: "handed-over", label: "Handed to Campus Center" },
] as const;

export const REPORT_STATUS_OPTIONS = [
  { value: "open", label: "Open" },
  { value: "under-review", label: "Under Review" },
  { value: "matched", label: "Matched" },
  { value: "returned", label: "Returned" },
] as const;

export function prettyLabel(value: string | null | undefined): string {
  const raw = String(value ?? "").trim();
  if (!raw) return "Unknown";
  return raw
    .replaceAll("-", " ")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function formatReportDate(dateStr?: string | null): string {
  if (!dateStr) return "Date not specified";
  const parsed = new Date(`${String(dateStr).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return String(dateStr);
  return parsed.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(iso?: string | null): string {
  if (!iso) return "Just now";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return String(iso);
  return parsed.toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function iconForCategory(category?: string | null): LucideIcon {
  const normalized = String(category ?? "").toLowerCase();
  if (normalized.includes("electr") || normalized.includes("phone")) return Smartphone;
  if (normalized.includes("audio") || normalized.includes("headphone")) return Headphones;
  if (normalized.includes("doc") || normalized.includes("id") || normalized.includes("key")) {
    return KeyRound;
  }
  if (normalized.includes("book") || normalized.includes("note")) return BookOpen;
  if (normalized.includes("access") || normalized.includes("wallet")) return Wallet;
  if (normalized.includes("cloth")) return Shirt;
  if (normalized.includes("bag")) return Briefcase;
  if (normalized.includes("personal")) return Sparkles;
  return PackageSearch;
}

/**
 * Converts a local File into a compact data URL (max 960px dimension)
 * compatible with the backend `ItemReport.image` TEXT/LONGTEXT column.
 */
export function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Please choose a valid image file (PNG, JPG, WebP)."));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read the selected image."));
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (!result) {
        reject(new Error("Empty image data."));
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(result);
      img.onload = () => {
        const maxSide = 960;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL("image/jpeg", 0.82);
        resolve(compressed.length < result.length ? compressed : result);
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}
