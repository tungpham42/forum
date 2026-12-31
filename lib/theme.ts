// Shared by the server (rendering, saving) and the admin editor (live preview).
import type { CSSProperties } from "react";

export const OPTIONS = {
  mode: { auto: "Theo thiết bị của người xem", light: "Sáng", dark: "Tối" },
  font: { grotesk: "Grotesk đậm", clean: "Gọn gàng", editorial: "Có chân kiểu tạp chí", friendly: "Bo tròn", technical: "Tiêu đề đơn cách", system: "Phông của thiết bị" },
  background: { glow: "Quầng màu", dots: "Lưới chấm", plain: "Trơn" },
  corners: { sharp: "Vuông", soft: "Bo nhẹ", round: "Bo tròn" },
  cards: { solid: "Đặc", glass: "Kính mờ", outline: "Viền" },
  layout: { cards: "Thẻ", compact: "Hàng thu gọn", grid: "Lưới" },
} as const;

type Options = typeof OPTIONS;

export type Theme = { [K in keyof Options]: keyof Options[K] } & {
  accent: string;
  accent2: string;
  hero: boolean;
  motion: boolean;
  heroTitle: string;
  heroText: string;
};

export const DEFAULT_THEME: Theme = {
  accent: "#5b3df5", accent2: "#ff4f9a",
  mode: "auto", font: "grotesk", background: "glow", corners: "round", cards: "solid", layout: "cards",
  hero: true, motion: true,
  heroTitle: "Kéo ghế ngồi nào.",
  heroText: "Đặt câu hỏi, khoe thành quả của bạn, hoặc chỉ cần gửi lời chào.",
};

export const PRESETS: Record<string, Partial<Theme>> = {
  "Cực quang": { accent: "#5b3df5", accent2: "#ff4f9a", font: "grotesk", background: "glow", corners: "round", cards: "solid" },
  "Ngọc bích": { accent: "#066a50", accent2: "#b7e445", font: "clean", background: "glow", corners: "soft", cards: "solid" },
  "Hoàng hôn": { accent: "#ff6a3d", accent2: "#ffc53d", font: "friendly", background: "glow", corners: "round", cards: "glass" },
  "Đại dương": { accent: "#0757d8", accent2: "#19d3da", font: "clean", background: "dots", corners: "soft", cards: "glass" },
  "Âm lịch": { accent: "#b80f2a", accent2: "#f5b81f", font: "editorial", background: "dots", corners: "soft", cards: "solid" },
  "Dòng lệnh": { accent: "#3ddc84", accent2: "#22b8cf", font: "technical", background: "plain", corners: "sharp", cards: "outline", mode: "dark" },
};

const isHex = (v: unknown): v is string => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);

// Anything that isn't on the allowed lists falls back to the default, so stored values are safe to put in CSS.
export function normalizeTheme(raw: unknown): Theme {
  const r = (raw ?? {}) as Record<string, unknown>;
  const theme: Record<string, unknown> = { ...DEFAULT_THEME };
  for (const [key, choices] of Object.entries(OPTIONS)) {
    if (typeof r[key] === "string" && Object.hasOwn(choices, r[key] as string)) theme[key] = r[key];
  }
  for (const key of ["accent", "accent2"]) if (isHex(r[key])) theme[key] = r[key];
  for (const key of ["hero", "motion"]) if (typeof r[key] === "boolean") theme[key] = r[key];
  if (typeof r.heroTitle === "string") theme.heroTitle = r.heroTitle.trim().slice(0, 60) || DEFAULT_THEME.heroTitle;
  if (typeof r.heroText === "string") theme.heroText = r.heroText.trim().slice(0, 160);
  return theme as Theme;
}

// Black or white, whichever reads better on the color.
export function textOn(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return 1.05 / (l + 0.05) >= (l + 0.05) / 0.05 ? "#ffffff" : "#000000";
}

const FONTS: Record<Theme["font"], { display: string; body: string; families: string[] }> = {
  grotesk: { display: "'Space Grotesk'", body: "'Be Vietnam Pro'", families: ["Space+Grotesk:wght@500;700", "Be+Vietnam+Pro:wght@400;600;700"] },
  clean: { display: "'Be Vietnam Pro'", body: "'Be Vietnam Pro'", families: ["Be+Vietnam+Pro:wght@400;600;700;800"] },
  editorial: { display: "'Playfair Display'", body: "'Lora'", families: ["Playfair+Display:wght@700;800", "Lora:wght@400;600;700"] },
  friendly: { display: "'Nunito'", body: "'Nunito'", families: ["Nunito:wght@400;600;700;900"] },
  technical: { display: "'JetBrains Mono'", body: "'Be Vietnam Pro'", families: ["JetBrains+Mono:wght@600;800", "Be+Vietnam+Pro:wght@400;600;700"] },
  system: { display: "system-ui", body: "system-ui", families: [] },
};

export function fontHref(...fonts: Theme["font"][]) {
  const families = [...new Set(fonts.flatMap((f) => FONTS[f].families))];
  return families.length ? `https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join("&")}&display=swap` : null;
}

// Spread onto the element that the theme should apply to.
export function themeProps(t: Theme) {
  return {
    "data-theme": "",
    "data-mode": t.mode,
    "data-background": t.background,
    "data-corners": t.corners,
    "data-cards": t.cards,
    "data-layout": t.layout,
    "data-motion": t.motion ? "on" : "off",
    style: {
      "--accent": t.accent,
      "--accent2": t.accent2,
      "--on-accent": textOn(t.accent),
      // the banner button sits on --on-accent: white needs a dark label, black needs a light one
      "--hero-button-ink": textOn(t.accent) === "#ffffff" ? `color-mix(in oklab, ${t.accent}, black 25%)` : `color-mix(in oklab, ${t.accent}, white 25%)`,
      "--font-display": `${FONTS[t.font].display}, system-ui, sans-serif`,
      "--font-body": `${FONTS[t.font].body}, system-ui, sans-serif`,
    } as CSSProperties,
  };
}
