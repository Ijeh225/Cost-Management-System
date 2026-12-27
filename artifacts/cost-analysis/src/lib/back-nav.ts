import { useCallback } from "react";
import { useLocation } from "wouter";

/*
 * Back arrow helper (owner request, 2026-12-27).
 *
 * The back arrow must take the user to the page they came from, whichever page
 * that was. To know whether there is an earlier page inside this app, every page
 * change is numbered: each new page gets the next number (stored in the browser's
 * own history entry), and going back reads the number again.
 *   number > 0  -> there is an earlier app page: go back to it.
 *   number = 0  -> the app was opened straight on this page (a shared link, a new
 *                  tab, a fresh sign-in): go to a sensible parent page instead.
 */
const KEY = "__appNavIdx";
let current = 0;

function readIdx(state: unknown): number | null {
  if (state && typeof state === "object" && typeof (state as Record<string, unknown>)[KEY] === "number") {
    return (state as Record<string, number>)[KEY];
  }
  return null;
}

function withIdx(state: unknown, idx: number) {
  return state && typeof state === "object" ? { ...(state as object), [KEY]: idx } : { [KEY]: idx };
}

export function installBackTracking() {
  if (typeof window === "undefined") return;
  const w = window as unknown as { __backNavInstalled?: boolean };
  if (w.__backNavInstalled) return;
  w.__backNavInstalled = true;
  const h = window.history;
  const push = h.pushState.bind(h);
  const replace = h.replaceState.bind(h);
  const start = readIdx(h.state);
  current = start ?? 0;
  if (start === null) replace(withIdx(h.state, 0), "");
  h.pushState = (state: unknown, title: string, url?: string | URL | null) => {
    // Leaving the sign-in page starts a fresh trail: the back arrow never leads to sign-in.
    current = window.location.pathname.startsWith("/login") ? 0 : current + 1;
    push(withIdx(state, current), title, url);
  };
  h.replaceState = (state: unknown, title: string, url?: string | URL | null) => {
    replace(withIdx(state, current), title, url);
  };
  window.addEventListener("popstate", () => { current = readIdx(h.state) ?? 0; });
}

/** True when there is an earlier page of this app to go back to. */
export function canGoBackInApp() {
  return current > 0;
}

// Pages that are a sensible "one step up" when there is no earlier page.
const PARENT_PAGES = [
  "/banks", "/clients", "/containers", "/invoices", "/operations", "/reports",
  "/settings", "/credit-notes", "/overhead-expenses", "/duty-payments", "/payment-schedules",
];

export function parentOf(path: string): string {
  const parts = path.split("?")[0].split("/").filter(Boolean);
  for (let n = parts.length - 1; n > 0; n--) {
    const up = "/" + parts.slice(0, n).join("/");
    if (PARENT_PAGES.includes(up)) return up;
  }
  return "/";
}

/** Returns a function that goes back to the previous page, or to `fallback` (default: the parent page). */
export function useGoBack() {
  const [location, setLocation] = useLocation();
  return useCallback((fallback?: string) => {
    if (canGoBackInApp()) window.history.back();
    else setLocation(fallback ?? parentOf(location), { replace: true });
  }, [location, setLocation]);
}
