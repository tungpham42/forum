// What each reader may change for themselves, on top of the site's theme. Kept in a cookie,
// so the server renders their choice and the page never flashes the other one.
import { OPTIONS, type Theme } from "./theme";

export const PREFS_COOKIE = "look";

export const PALETTES: Record<string, [string, string]> = {
  cobalt: ["#2a3fd0", "#ffb31f"],
  chili: ["#d9361e", "#14b8a6"],
  jade: ["#066a50", "#b7e445"],
  grape: ["#6d28d9", "#ff4f9a"],
  ocean: ["#0757d8", "#19d3da"],
};
export const PALETTE_NAMES: Record<string, string> = { cobalt: "Cô ban", chili: "Ớt đỏ", jade: "Ngọc bích", grape: "Nho tím", ocean: "Biển xanh" };
export const SIZES = { s: "Nhỏ", m: "Vừa", l: "Lớn" } as const;

export type Prefs = {
  mode?: Theme["mode"];
  layout?: Theme["layout"];
  palette?: string;
  size?: keyof typeof SIZES;
  still?: boolean;
};

// Only listed values survive, so a hand-edited cookie can't put anything else on the page.
export function parsePrefs(raw: string | undefined): Prefs {
  let r: Record<string, unknown> = {};
  try {
    r = Object(JSON.parse(decodeURIComponent(raw ?? "{}")));
  } catch {}
  const has = (list: object, v: unknown) => typeof v === "string" && Object.hasOwn(list, v);
  const prefs: Prefs = {};
  if (has(OPTIONS.mode, r.mode)) prefs.mode = r.mode as Theme["mode"];
  if (has(OPTIONS.layout, r.layout)) prefs.layout = r.layout as Theme["layout"];
  if (has(PALETTES, r.palette)) prefs.palette = r.palette as string;
  if (has(SIZES, r.size)) prefs.size = r.size as Prefs["size"];
  if (r.still === true) prefs.still = true;
  return prefs;
}

export function applyPrefs(site: Theme, p: Prefs): Theme {
  const colors = p.palette ? PALETTES[p.palette] : null;
  return {
    ...site,
    mode: p.mode ?? site.mode,
    layout: p.layout ?? site.layout,
    accent: colors?.[0] ?? site.accent,
    accent2: colors?.[1] ?? site.accent2,
    motion: site.motion && !p.still,
  };
}
