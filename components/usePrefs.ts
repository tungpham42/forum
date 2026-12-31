"use client";
import { useEffect, useState } from "react";
import { applyPrefs, PREFS_COOKIE, type Prefs } from "@/lib/prefs";
import { themeProps, type Theme } from "@/lib/theme";

const EVENT = "prefs";

// Paints the choice onto <html> at once, then remembers it for the next request.
function save(site: Theme, prefs: Prefs) {
  const root = document.documentElement;
  const { style, ...attributes } = themeProps(applyPrefs(site, prefs));
  for (const [name, value] of Object.entries(attributes)) root.setAttribute(name, value);
  for (const [name, value] of Object.entries(style)) root.style.setProperty(name, String(value));
  if (prefs.size) root.setAttribute("data-size", prefs.size);
  else root.removeAttribute("data-size");
  document.cookie = `${PREFS_COOKIE}=${encodeURIComponent(JSON.stringify(prefs))}; path=/; max-age=31536000; samesite=lax`;
  window.dispatchEvent(new CustomEvent(EVENT, { detail: prefs }));
}

// Several controls share one set of preferences, so each listens for the others' changes.
export function usePrefs(site: Theme, initial: Prefs) {
  const [prefs, setPrefs] = useState(initial);
  useEffect(() => setPrefs(initial), [JSON.stringify(initial)]);
  useEffect(() => {
    const sync = (e: Event) => setPrefs((e as CustomEvent<Prefs>).detail);
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);
  return [prefs, (next: Prefs) => save(site, next)] as const;
}
