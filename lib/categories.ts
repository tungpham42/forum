// Categories are stored as one flat list. A subcategory is "Parent/Child": names can't contain "/",
// so it is a safe separator, and threads keep a single `category` string. There are two levels only.
export const CATEGORIES = [
  "Chung", "Hỏi đáp", "Trưng bày", "Ngoài lề",
  "Phàn nàn", "Phàn nàn/Block A", "Phàn nàn/Block B", "Phàn nàn/Block C", "Phàn nàn/Block D",
];

// Firestore `in` queries take at most 30 values: a parent and its subcategories.
export const MAX_SUBCATEGORIES = 29;

export const parentOf = (name: string) => (name.includes("/") ? name.slice(0, name.indexOf("/")) : null);
export const leafOf = (name: string) => name.slice(name.indexOf("/") + 1);
export const topLevel = (categories: string[]) => categories.filter((c) => !c.includes("/"));
export const childrenOf = (categories: string[], parent: string) => categories.filter((c) => parentOf(c) === parent);
export const categoryLabel = (name: string) => name.replace("/", " › ");
