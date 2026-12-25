import "server-only";
import { cache } from "react";
import { db } from "./firebase-admin";
import { CATEGORIES } from "./categories";

export const settingsRef = () => db().collection("config").doc("site");

export const getSettings = cache(async () => ({
  title: "Commons",
  notice: "",
  closed: false,
  bannedWords: [] as string[],
  categories: [...CATEGORIES] as string[],
  ...(await settingsRef().get()).data(),
}));

export function censor(text: string, words: string[]) {
  return words.reduce(
    (out, w) => out.replace(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), "***"),
    text,
  );
}
