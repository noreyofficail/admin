import { ApiError } from "./api";

export const birr = (n: number) => n.toLocaleString("en-US");

export const longDate = (d: string | null) =>
  d ? new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "No date yet";

export const addisTime = (iso: string, opts: Intl.DateTimeFormatOptions) => new Date(iso).toLocaleString("en-GB", { timeZone: "Africa/Addis_Ababa", ...opts });

/** Phone number as WhatsApp wants it: country code and digits only. */
export function whatsappDigits(phone: string): string {
  const d = phone.replace(/\D/g, "");
  if (d.startsWith("251")) return d;
  if (d.length === 10 && d.startsWith("0")) return "251" + d.slice(1);
  if (d.length === 9 && /^[79]/.test(d)) return "251" + d;
  return d;
}

export const errorText = (e: unknown) => (e instanceof ApiError ? e.message : "Something went wrong. Please try again.");

