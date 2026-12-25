import "server-only";
import { cache } from "react";
import { db } from "./firebase-admin";
import { CATEGORIES } from "./categories";
import { normalizeTheme } from "./theme";

export const settingsRef = () => db().collection("config").doc("site");

export const getSettings = cache(async () => {
  const data = (await settingsRef().get()).data();
  return {
    title: "Commons",
    notice: "",
    description: "",
    favicon: "",
    ogImage: "",
    closed: false,
    bannedWords: [] as string[],
    categories: [...CATEGORIES] as string[],
    ...data,
    theme: normalizeTheme(data?.theme),
  };
});

export function censor(text: string, words: string[]) {
  return words.reduce(
    (out, w) => out.replace(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), "***"),
    text,
  );
}
