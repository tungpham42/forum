// Stable colors and initials derived from names, so nothing extra has to be stored.
import type { CSSProperties } from "react";

export function hue(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.codePointAt(0)!) % 360;
  return { "--hue": h } as CSSProperties;
}

export const initial = (name: string) => ([...name.trim()][0] ?? "?").toUpperCase();

// Formatted on the server, so the text can't differ between the server's render and the browser's.
export function timeAgo(date: Date | undefined) {
  if (!date) return "";
  const minutes = Math.floor((Date.now() - date.getTime()) / 60_000);
  if (minutes < 1) return "vừa xong";
  if (minutes < 60) return `${minutes} phút trước`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)} giờ trước`;
  if (minutes < 43200) return `${Math.floor(minutes / 1440)} ngày trước`;
  return date.toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
}
