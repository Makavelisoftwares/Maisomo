// In-memory fixed window. Enough for one application server; use a shared store
// (such as Redis) if the app is ever run as several instances.
import { ApiError } from "./errors";

const windows = new Map();

export const rateLimit = (key, max, windowMs) => {
  const now = Date.now();
  if (windows.size > 10000) {
    for (const [k, v] of windows) if (v.resetAt < now) windows.delete(k);
  }

  const entry = windows.get(key);
  if (!entry || entry.resetAt < now) {
    windows.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }
  entry.count += 1;
  if (entry.count > max) throw new ApiError(429, "Too many attempts. Please wait a few minutes.");
};

// The reverse proxy sets X-Forwarded-For; the last entry is the one it added
export const clientIp = (req) =>
  req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() || "local";
