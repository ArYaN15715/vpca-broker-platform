import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

// ─── Currency ─────────────────────────────────────────────────────────────────

/**
 * Formats a number as Indian Rupees.
 * Values >= 1 Crore shown as ₹X.XXCr, >= 1 Lakh as ₹X.XXL, else ₹X,XXX
 */
export function formatCurrency(value: number): string {
  if (value >= 10_000_000) {
    return `₹${(value / 10_000_000).toFixed(2)}Cr`;
  }
  if (value >= 100_000) {
    return `₹${(value / 100_000).toFixed(2)}L`;
  }
  return `₹${value.toLocaleString("en-IN")}`;
}

// ─── Date ─────────────────────────────────────────────────────────────────────

/**
 * Formats an ISO date string to a readable format.
 */
export function formatDate(
  iso: string,
  format: "short" | "long" | "time" = "short",
): string {
  const date = new Date(iso);
  if (format === "short") {
    return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  }
  if (format === "long") {
    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

/**
 * Returns relative time string e.g. "2 hours ago", "3 days ago"
 */
export function timeAgo(iso: string): string {
  const now = new Date();
  const then = new Date(iso);
  const diffMs = now.getTime() - then.getTime();
  const diffMins = Math.floor(diffMs / 60_000);
  const diffHours = Math.floor(diffMs / 3_600_000);
  const diffDays = Math.floor(diffMs / 86_400_000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(iso, "short");
}

// ─── Text ─────────────────────────────────────────────────────────────────────

/** Returns the initials from a full name (up to 2 chars). */
export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

/** Masks the middle 4 digits of a phone number. "9876543210" → "9876****10" */
export function maskPhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, "");
  if (cleaned.length < 6) return phone;
  return `${cleaned.slice(0, 4)}****${cleaned.slice(-2)}`;
}

/** Truncates a string to maxLength characters, appending "..." if truncated. */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trimEnd()}...`;
}

/** Formats area in sq ft. */
export function formatArea(sqft: number): string {
  return `${sqft.toLocaleString("en-IN")} sq.ft`;
}

/** Returns a consistent color class for a given string. */
const AVATAR_COLORS = [
  "bg-blue-500",
  "bg-emerald-500",
  "bg-amber-500",
  "bg-rose-500",
  "bg-purple-500",
  "bg-cyan-500",
];
export function getAvatarColor(name: string): string {
  const idx = name.charCodeAt(0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[idx];
}
