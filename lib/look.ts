// Stable colors and initials derived from names, so nothing extra has to be stored.
import type { CSSProperties } from "react";

export function hue(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.codePointAt(0)!) % 360;
  return { "--hue": h } as CSSProperties;
}

export const initial = (name: string) => ([...name.trim()][0] ?? "?").toUpperCase();
