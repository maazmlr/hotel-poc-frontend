import "server-only";

import type { Paginated } from "@/types/api";

/** Thrown for any failed Django call. `status` is 0 for network failures. */
export class DjangoError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "DjangoError";
    this.status = status;
  }
}

function baseUrl(): string {
  const url = process.env.DJANGO_API_URL;
  if (!url) {
    throw new DjangoError("DJANGO_API_URL is not configured", 0);
  }
  return url.replace(/\/+$/, "");
}

async function request(url: string): Promise<unknown> {
  let res: Response;
  try {
    res = await fetch(url, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    throw new DjangoError("Could not reach the booking service", 0);
  }
  if (!res.ok) {
    throw new DjangoError(`Django responded with ${res.status}`, res.status);
  }
  try {
    return await res.json();
  } catch {
    throw new DjangoError("Django returned a non-JSON response", res.status);
  }
}

const MAX_PAGES = 50;

/**
 * Django builds `next` from the Host header it sees, which may differ from
 * DJANGO_API_URL (localhost vs 127.0.0.1, proxies). Only the /api/ path and
 * query are trusted; the request is always rebuilt on the configured origin,
 * so a foreign or look-alike host is never contacted.
 */
function resolveNext(next: string, base: string): string {
  let parsed: URL;
  try {
    parsed = new URL(next);
  } catch {
    throw new DjangoError("Django returned an invalid pagination link", 0);
  }
  if (!parsed.pathname.startsWith("/api/")) {
    throw new DjangoError("Django returned an unexpected pagination link", 0);
  }
  return `${base}${parsed.pathname}${parsed.search}`;
}

/** GET a single JSON resource, e.g. `/api/room-types/1/`. */
export async function djangoGet<T>(path: string): Promise<T> {
  return (await request(`${baseUrl()}${path}`)) as T;
}

/** GET a DRF-paginated list and follow `next` until every page is read. */
export async function djangoGetAll<T>(path: string): Promise<T[]> {
  const base = baseUrl();
  const items: T[] = [];
  let url: string | null = `${base}${path}`;
  let pages = 0;
  while (url) {
    if (pages >= MAX_PAGES) {
      throw new DjangoError("Too many pages returned by Django", 0);
    }
    const page = (await request(url)) as Paginated<T>;
    items.push(...page.results);
    url = page.next ? resolveNext(page.next, base) : null;
    pages += 1;
  }
  return items;
}

export interface DjangoReply {
  status: number;
  body: unknown;
}

/**
 * Send a JSON body to Django and return the status and parsed body for ANY
 * HTTP status (4xx included), so callers can map validation errors. Throws
 * DjangoError (status 0) only when no response arrived (network failure or
 * timeout). Never retries: booking creation has no idempotency key.
 */
export async function djangoPost(
  path: string,
  payload: unknown,
  clientIp?: string,
  timeoutMs = 8000,
): Promise<DjangoReply> {
  let res: Response;
  try {
    res = await fetch(`${baseUrl()}${path}`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        // Visitor IP for Django throttling; only effective if Django trusts it.
        ...(clientIp && clientIp !== "unknown" ? { "X-Forwarded-For": clientIp } : {}),
      },
      body: JSON.stringify(payload),
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    if (error instanceof DjangoError) throw error;
    throw new DjangoError("No response from the booking service", 0);
  }
  let body: unknown = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }
  return { status: res.status, body };
}

/** GET returning status and body for any HTTP status (used for 400/429 handling). */
export async function djangoGetReply(path: string): Promise<DjangoReply> {
  let res: Response;
  try {
    res = await fetch(`${baseUrl()}${path}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
  } catch (error) {
    if (error instanceof DjangoError) throw error;
    throw new DjangoError("Could not reach the booking service", 0);
  }
  let body: unknown = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }
  return { status: res.status, body };
}
