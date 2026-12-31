import { categoryLabel, childrenOf, topLevel } from "@/lib/categories";

// <option>s for a category <select>, with subcategories grouped under their parent.
export default function CategoryOptions({ categories }: { categories: string[] }) {
  return topLevel(categories).map((parent) => {
    const children = childrenOf(categories, parent);
    if (!children.length) return <option key={parent} value={parent}>{parent}</option>;
    return (
      <optgroup key={parent} label={parent}>
        {[parent, ...children].map((c) => <option key={c} value={c}>{categoryLabel(c)}</option>)}
      </optgroup>
    );
  });
}
