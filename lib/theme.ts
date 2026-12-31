// Shared by the server (rendering, saving) and the admin editor (live preview).
import type { CSSProperties } from "react";

export const OPTIONS = {
  mode: { auto: "Theo thiết bị", light: "Sáng", dark: "Tối" },
  font: { poster: "Áp phích phố", grotesk: "Grotesk đậm", clean: "Gọn gàng", editorial: "Tạp chí có chân", friendly: "Bo tròn", technical: "Đơn cách", system: "Phông thiết bị" },
  background: { tiles: "Gạch bông", glow: "Quầng màu", grid: "Ô ly", dots: "Lưới chấm", plain: "Trơn" },
  corners: { sharp: "Vuông", soft: "Bo nhẹ", round: "Bo tròn" },
  cards: { solid: "Đặc", glass: "Kính mờ", outline: "Viền", bold: "Bóng khối" },
  layout: { cards: "Thẻ", compact: "Hàng gọn", grid: "Lưới", magazine: "Tạp chí" },
  header: { glass: "Kính mờ", floating: "Nổi", solid: "Phủ màu" },
  banner: { tiles: "Gạch bông", aurora: "Cực quang", poster: "Áp phích", slim: "Thu gọn" },
  sidebar: { right: "Bên phải", left: "Bên trái", none: "Ẩn" },
  cats: { cards: "Thẻ cây", tiles: "Ô màu", list: "Danh sách" },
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
  accent: "#2a3fd0", accent2: "#ffb31f",
  mode: "auto", font: "poster", background: "tiles", corners: "soft", cards: "solid", layout: "cards",
  header: "glass", banner: "tiles", sidebar: "right", cats: "cards",
  hero: true, motion: true,
  heroTitle: "Kéo ghế ngồi nào.",
  heroText: "Đặt câu hỏi, khoe thành quả của bạn, hoặc chỉ cần gửi lời chào.",
};

// A preset sets the whole look, so switching between two never leaves leftovers behind.
const preset = (p: Partial<Theme>): Partial<Theme> => ({
  mode: "auto", font: "poster", background: "tiles", corners: "soft", cards: "solid", layout: "cards",
  header: "glass", banner: "tiles", sidebar: "right", cats: "cards", ...p,
});

export const PRESETS: Record<string, Partial<Theme>> = {
  "Gạch bông": preset({ accent: "#2a3fd0", accent2: "#ffb31f" }),
  "Cực quang": preset({ accent: "#5b3df5", accent2: "#ff4f9a", font: "grotesk", background: "glow", corners: "round", banner: "aurora", header: "floating" }),
  "Vỉa hè": preset({ accent: "#d9361e", accent2: "#14b8a6", cards: "bold", corners: "soft", banner: "poster", cats: "tiles" }),
  "Ngọc bích": preset({ accent: "#066a50", accent2: "#b7e445", font: "clean", background: "glow", banner: "aurora", sidebar: "left" }),
  "Hoàng hôn": preset({ accent: "#ff6a3d", accent2: "#ffc53d", font: "friendly", background: "glow", corners: "round", cards: "glass", header: "floating", layout: "magazine" }),
  "Đại dương": preset({ accent: "#0757d8", accent2: "#19d3da", font: "clean", background: "dots", cards: "glass", header: "solid", banner: "aurora" }),
  "Âm lịch": preset({ accent: "#b80f2a", accent2: "#f5b81f", font: "editorial", header: "solid", cats: "tiles", layout: "magazine" }),
  "Tờ báo": preset({ accent: "#1f1f1f", accent2: "#c9a227", font: "editorial", background: "plain", corners: "sharp", cards: "outline", banner: "slim", cats: "list", layout: "compact" }),
  "Dòng lệnh": preset({ accent: "#3ddc84", accent2: "#22b8cf", font: "technical", background: "grid", corners: "sharp", cards: "outline", banner: "slim", mode: "dark" }),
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
  poster: { display: "'Bricolage Grotesque'", body: "'Be Vietnam Pro'", families: ["Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800", "Be+Vietnam+Pro:wght@400;600;700"] },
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
    "data-header": t.header,
    "data-banner": t.banner,
    "data-sidebar": t.sidebar,
    "data-cats": t.cats,
    "data-motion": t.motion ? "on" : "off",
    style: {
      "--accent": t.accent,
      "--accent2": t.accent2,
      "--on-accent": textOn(t.accent),
      "--on-accent2": textOn(t.accent2),
      // the banner button sits on --on-accent: white needs a dark label, black needs a light one
      "--hero-button-ink": textOn(t.accent) === "#ffffff" ? `color-mix(in oklab, ${t.accent}, black 25%)` : `color-mix(in oklab, ${t.accent}, white 25%)`,
      "--font-display": `${FONTS[t.font].display}, system-ui, sans-serif`,
      "--font-body": `${FONTS[t.font].body}, system-ui, sans-serif`,
    } as CSSProperties,
  };
}
