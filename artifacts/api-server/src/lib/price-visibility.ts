import type { NextFunction, Response } from "express";
import { hasAuthority, type ResolvedAccessProfile } from "./authorization.js";
import type { AuthRequest } from "./auth.js";

// Fix 14 (owner decision D2 + Q9, approved 2026-12-23): container prices (clearing charges)
// and anything that reveals them (gross profit, margins, revenue) are shown only to:
// Owner/Admin, Branch Admin, Terminal Managers, Accounts, or a user whose
// "Can see container prices" tick is on.
const PRICE_JOB_FUNCTIONS = new Set(["terminal_manager", "accounts"]);

export function seesContainerPricesByDefault(profile: ResolvedAccessProfile): boolean {
  if (hasAuthority(profile, "branch_admin")) return true;
  return profile.jobFunction != null && PRICE_JOB_FUNCTIONS.has(profile.jobFunction);
}

export function effectiveCanSeeContainerPrices(profile: ResolvedAccessProfile, ticked: boolean | null | undefined): boolean {
  return seesContainerPricesByDefault(profile) || ticked === true;
}

export function canSeeContainerPrices(req: AuthRequest): boolean {
  return req.user?.canSeeContainerPrices === true;
}

/** Response keys that hold a container price or something worked out from it. */
export const PRICE_KEYS = new Set([
  "clearingCharges", "grossProfit", "grossMargin", "margin", "revenue", "profit",
  "clearingBudget", "agreedClearingRate",
  "totalClearingCharges", "totalGrossProfit", "totalNetProfitAfterOverhead", "profitByCustomer",
  "totalInvoiced", "totalCollected", "totalOutstanding",
]);

export function redactContainerPrices<T>(value: T, depth = 0): T {
  if (depth > 12 || value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map((item) => redactContainerPrices(item, depth + 1)) as unknown as T;
  if (value instanceof Date) return value;
  const out: Record<string, unknown> = {};
  for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
    out[key] = PRICE_KEYS.has(key) ? null : redactContainerPrices(child, depth + 1);
  }
  return out as T;
}

// Screens that are open to desk staff and send container prices.
const PRICE_GUARDED_PATHS = [/^\/containers(\/|$)/, /^\/my-tasks(\/|$)/, /^\/dashboard\/stats$/];

/**
 * Router-level guard: blanks price keys in JSON answers on container/task/dashboard
 * screens for users without price access. It checks the user when the answer is sent,
 * after the route's own sign-in check has run.
 */
export function containerPriceGuard(req: AuthRequest, res: Response, next: NextFunction) {
  if (!PRICE_GUARDED_PATHS.some((pattern) => pattern.test(req.path))) return next();
  const originalJson = res.json.bind(res);
  res.json = ((body: unknown) => {
    if (req.user && !canSeeContainerPrices(req)) return originalJson(redactContainerPrices(body));
    return originalJson(body);
  }) as Response["json"];
  next();
}

/** Drops a price sent by a user who may not see prices, so they cannot change or wipe it. */
export function stripPriceFromBody(req: AuthRequest, body: Record<string, unknown> | undefined | null) {
  if (!body || canSeeContainerPrices(req)) return;
  delete body.clearingCharges;
}
