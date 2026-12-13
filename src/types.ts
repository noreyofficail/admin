/** Shapes the Norey API returns (backend/src/routes/admin.ts). Dates are ISO strings. */

export type BookingStatus = "new" | "confirmed" | "done" | "cancelled";
export const STATUSES: BookingStatus[] = ["new", "confirmed", "done", "cancelled"];
export const STATUS_LABEL: Record<BookingStatus, string> = { new: "New", confirmed: "Confirmed", done: "Done", cancelled: "Cancelled" };

export type Booking = {
  id: string;
  ref: string;
  status: BookingStatus;
  weddingDate: string | null;
  venue: string;
  city: string;
  whoSitsDown: string;
  role: string;
  name: string;
  phone: string;
  packageName: string | null;
  priceBirr: number | null;
  adminNotes: string;
  alerts: Record<string, string>;
  createdAt: string;
};

export type Summary = { newCount: number; upcomingCount: number; nextWedding: string | null; today: string };

export type Package = {
  id: string;
  slug: string;
  name: string;
  priceBirr: number;
  sort: number;
  isPick: boolean;
  isActive: boolean;
  cameras: number;
  recordingMaxMin: number;
  episodeMinMin: number;
  episodeMaxMin: number;
  gimbal: boolean;
  gallery: boolean;
  driveWithNames: boolean;
  line: string;
  glance: string;
  filmLine: string;
  photoId: string | null;
  includes?: string;
};

export type Photo = { id: string; thumb: string; alt: string; name: string; width: number; height: number; createdAt: string };

export type Json = string | number | boolean | null | Json[] | { [k: string]: Json };
