import type { LoaderFunctionArgs } from "react-router";
import { load } from "./api";
import type { Booking, Json, Package, Photo, Summary } from "./types";

/** Data for each page, loaded before the page shows. A lost session goes to sign-in. */

export const panelLoader = async ({ request }: LoaderFunctionArgs) => {
  const [me, summary] = await Promise.all([load<{ email: string }>("/v1/auth/me", request), load<Summary>("/v1/admin/summary", request)]);
  return { me, summary };
};

export const bookingsLoader = async ({ request }: LoaderFunctionArgs) => {
  const status = new URL(request.url).searchParams.get("status") ?? "";
  const [{ bookings }, summary] = await Promise.all([
    load<{ bookings: Booking[] }>(`/v1/admin/bookings${status ? `?status=${encodeURIComponent(status)}` : ""}`, request),
    load<Summary>("/v1/admin/summary", request),
  ]);
  return { bookings, summary, status };
};

export const bookingLoader = async ({ request, params }: LoaderFunctionArgs) =>
  (await load<{ booking: Booking }>(`/v1/admin/bookings/${encodeURIComponent(params.id ?? "")}`, request)).booking;

export const calendarLoader = async ({ request }: LoaderFunctionArgs) => {
  const m = new URL(request.url).searchParams.get("m") ?? "";
  const valid = /^\d{4}-(0[1-9]|1[0-2])$/.test(m);
  const data = await load<{ bookings: Pick<Booking, "id" | "name" | "status" | "weddingDate">[]; blocked: { day: string; reason: string }[]; today: string }>(
    `/v1/admin/calendar${valid ? `?month=${m}` : ""}`,
    request,
  );
  return { ...data, month: valid ? m : data.today.slice(0, 7) };
};

export const packagesLoader = async ({ request }: LoaderFunctionArgs) => (await load<{ packages: Package[] }>("/v1/admin/packages", request)).packages;

export const packageLoader = async ({ request, params }: LoaderFunctionArgs) => {
  const id = params.id ?? "";
  const [pkg, { photos }] = await Promise.all([
    id === "new" ? null : load<{ package: Package }>(`/v1/admin/packages/${encodeURIComponent(id)}`, request).then((r) => r.package),
    load<{ photos: Photo[] }>("/v1/admin/photos", request),
  ]);
  return { pkg, photos };
};

export const photosLoader = async ({ request }: LoaderFunctionArgs) => (await load<{ photos: Photo[] }>("/v1/admin/photos", request)).photos;

export const textLoader = async ({ request, params }: LoaderFunctionArgs) => {
  const key = params.key ?? "";
  const [content, { photos }] = await Promise.all([
    load<{ value: Json; tokens: Record<string, string> | null }>(`/v1/admin/content/${encodeURIComponent(key)}`, request),
    load<{ photos: Photo[] }>("/v1/admin/photos", request),
  ]);
  return { key, ...content, photos };
};
