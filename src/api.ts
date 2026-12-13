import { redirect } from "react-router";
import { env } from "./env";

/** A failed API call. `message` comes from the API and is written to be shown as-is. */
export class ApiError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

const FALLBACK: Record<number, string> = {
  401: "Please sign in again.",
  404: "This no longer exists.",
  413: "That file is too large.",
  429: "Too many attempts. Wait a few minutes and try again.",
};

/**
 * Calls the Norey API with the session cookie. `json` is sent as a JSON body, `form` as
 * multipart (photo uploads). Throws ApiError on any failure, including no connection.
 */
export async function api<T = unknown>(path: string, init: { method?: string; json?: unknown; form?: FormData } = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(env.apiUrl + path, {
      method: init.method ?? "GET",
      credentials: "include",
      headers: init.json === undefined ? undefined : { "Content-Type": "application/json" },
      body: init.form ?? (init.json === undefined ? undefined : JSON.stringify(init.json)),
    });
  } catch {
    throw new ApiError(0, "Can't reach the server. Check your internet connection and try again.");
  }
  const data = (await res.json().catch(() => null)) as { message?: string } | null;
  if (!res.ok) throw new ApiError(res.status, data?.message || FALLBACK[res.status] || "Something went wrong. Please try again.");
  return data as T;
}

/** For page loaders: a 401 sends the browser to the sign-in page, then back here. */
export async function load<T>(path: string, request: Request): Promise<T> {
  try {
    return await api<T>(path);
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) {
      const { pathname, search } = new URL(request.url);
      throw redirect(pathname === "/" && !search ? "/login" : `/login?next=${encodeURIComponent(pathname + search)}`);
    }
    throw e;
  }
}
