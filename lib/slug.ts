import "server-only";
import anyAscii from "any-ascii";
import type { DocumentReference, Transaction } from "firebase-admin/firestore";
import { db } from "./firebase-admin";

// Threads and categories live at the root, so neither may take an app route.
export const RESERVED = ["Tất cả", "All", "quan-tri", "api", "dang-nhap", "dang-bai", "admin", "login", "new", "t", ".", ".."];

export const slugRef = (slug: string) => db().collection("slugs").doc(slug);

// Romanized, lowercase words joined by hyphens: "Hỏi đáp" -> "hoi-dap", "Привет" -> "privet".
function romanize(text: string) {
  // emoji are dropped first, or they would be spelled out (":smile:")
  const slug = anyAscii(text.normalize("NFC").replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}]/gu, " "))
    .toLowerCase()
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (slug.length <= 80) return slug;
  // cut long slugs between words, unless the first word alone is too long
  const cut = slug.slice(0, 81);
  return cut.slice(0, cut.lastIndexOf("-") > 0 ? cut.lastIndexOf("-") : 80).replace(/-+$/, "");
}

export const slugify = (title: string) => romanize(title) || "chu-de";

// A subcategory gets one URL segment per level: "Phàn nàn/Block A" -> "phan-nan/block-a".
export const categorySlug = (name: string) => name.split("/").map((part) => romanize(part) || "chuyen-muc").join("/");

export const categoryPath = (name: string) => `/${categorySlug(name)}`;

// URLs a thread may not use: app routes and categories.
const takenSlugs = (categories: string[]) => [...RESERVED.map(romanize), ...categories.map(categorySlug)];

// Older threads may have a slug with non-Latin letters, or one that a category now owns.
export const isThreadSlug = (slug: string, categories: string[]) =>
  /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) && !takenSlugs(categories).includes(slug);

// Links by ID when the slug needs replacing; the thread page then assigns a new one and redirects.
export const threadPath = (id: string, slug: string | undefined, categories: string[]) =>
  `/${slug && isThreadSlug(slug, categories) ? slug : encodeURIComponent(id)}`;

// Gives a thread a unique slug, unless it already has a usable one. `write` saves it on the thread.
// A replaced slug keeps its `slugs` document, so old links still find the thread.
export function claimSlug(
  ref: DocumentReference,
  title: string,
  categories: string[],
  write: (tx: Transaction, slug: string) => void,
) {
  const base = slugify(title);
  const taken = takenSlugs(categories);
  const candidates = [base, ...[2, 3, 4, 5].map((n) => `${base}-${n}`), `${base}-${ref.id.toLowerCase()}`];
  return db().runTransaction(async (tx) => {
    const current = (await tx.get(ref)).data()?.slug;
    if (current && isThreadSlug(current, categories)) return current as string;
    for (const slug of candidates) {
      if (taken.includes(slug) || (await tx.get(slugRef(slug))).exists) continue;
      tx.create(slugRef(slug), { threadId: ref.id });
      write(tx, slug);
      return slug;
    }
    throw new Error("No free slug");
  });
}
