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

// Puts one level (the top level when `parent` is null) in the order of `names`. Parents keep their subcategories.
// Returns null unless `names` holds exactly that level's categories, e.g. when another admin has just changed them.
export function reorder(categories: string[], parent: string | null, names: string[]) {
  const level = parent ? childrenOf(categories, parent) : topLevel(categories);
  if (names.length !== level.length || new Set(names).size !== level.length || !level.every((c) => names.includes(c))) return null;
  return (parent ? topLevel(categories) : names).flatMap((top) => [top, ...(top === parent ? names : childrenOf(categories, top))]);
}
