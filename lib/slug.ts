import "server-only";
import type { DocumentReference, Transaction } from "firebase-admin/firestore";
import { db } from "./firebase-admin";

// Threads and categories live at the root, so neither may take an app route.
export const RESERVED = ["Tất cả", "All", "quan-tri", "api", "dang-nhap", "dang-bai", "admin", "login", "new", "t", ".", ".."];

export const slugRef = (slug: string) => db().collection("slugs").doc(slug);

export const threadPath = (id: string, slug?: string) => `/${encodeURIComponent(slug || id)}`;

export function slugify(title: string) {
  const slug = title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // accents: "Hỏi đáp" -> "hoi-dap"
    .normalize("NFC")
    .toLowerCase()
    .replace(/đ/g, "d")
    .replace(/['’]/g, "")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-");
  return [...slug].slice(0, 80).join("").replace(/^-+|-+$/g, "") || "chu-de";
}

// Gives a thread a unique slug, unless it already has one. `write` saves it on the thread.
export function claimSlug(
  ref: DocumentReference,
  title: string,
  categories: string[],
  write: (tx: Transaction, slug: string) => void,
) {
  const base = slugify(title);
  const taken = [...RESERVED, ...categories].map((name) => name.toLowerCase());
  const candidates = [base, ...[2, 3, 4, 5].map((n) => `${base}-${n}`), `${base}-${ref.id.toLowerCase()}`];
  return db().runTransaction(async (tx) => {
    const current = (await tx.get(ref)).data()?.slug;
    if (current) return current as string;
    for (const slug of candidates) {
      if (taken.includes(slug) || (await tx.get(slugRef(slug))).exists) continue;
      tx.create(slugRef(slug), { threadId: ref.id });
      write(tx, slug);
      return slug;
    }
    throw new Error("No free slug");
  });
}
