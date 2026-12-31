import Link from "next/link";
import { childrenOf, leafOf, parentOf, topLevel } from "@/lib/categories";
import { hue, initial } from "@/lib/look";
import { categoryPath } from "@/lib/slug";

// Thread counts per category, not including subcategories.
export type Counts = Record<string, number>;

const total = (counts: Counts, names: string[]) => names.reduce((sum, n) => sum + (counts[n] ?? 0), 0);

// Home page: every category as a card, with its subcategories drawn as a tree under it.
export function CategoryDirectory({ categories, counts }: { categories: string[]; counts: Counts }) {
  return (
    <nav aria-label="Chuyên mục" className="cat-directory">
      {topLevel(categories).map((parent) => {
        const children = childrenOf(categories, parent);
        return (
          <section key={parent} className="cat-card card" style={hue(parent)}>
            <Link href={categoryPath(parent)} className="cat-head">
              <span aria-hidden className="cat-mark">{initial(parent)}</span>
              <span className="min-w-0 flex-1">
                <span className="cat-name">{parent}</span>
                <span className="muted block text-sm">
                  {total(counts, [parent, ...children])} chủ đề{children.length > 0 && `, ${children.length} mục con`}
                </span>
              </span>
            </Link>
            {children.length > 0 && (
              <ul className="cat-tree">
                {children.map((child) => (
                  <li key={child}>
                    <Link href={categoryPath(child)}>
                      <span className="min-w-0 break-words">{leafOf(child)}</span>
                      <span className="cat-count" title="Số chủ đề">{counts[child] ?? 0}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </nav>
  );
}

// Category pages: switch top-level category, see where you are, then pick a branch.
export function CategoryHeader({ categories, counts, current }: { categories: string[]; counts: Counts; current: string }) {
  const parent = parentOf(current);
  const top = parent ?? current;
  const children = childrenOf(categories, top);
  return (
    <>
      <nav aria-label="Chuyên mục" className="cat-rail">
        <Link href="/" className="chip">Tất cả</Link>
        {topLevel(categories).map((name) => (
          <Link key={name} href={categoryPath(name)} style={hue(name)} className="chip"
            aria-current={name === current ? "page" : name === top ? "true" : undefined}>
            <span aria-hidden className="cat-dot" />{name}
          </Link>
        ))}
      </nav>
      <header className="cat-banner" style={hue(top)}>
        {parent && (
          <p className="mb-2 text-sm font-semibold">
            <Link href={categoryPath(parent)} className="underline underline-offset-4">{parent}</Link>
            <span aria-hidden> ›</span>
          </p>
        )}
        <div className="flex items-center gap-4">
          <span aria-hidden className="cat-mark">{initial(leafOf(current))}</span>
          <div className="min-w-0">
            <h1>{leafOf(current)}</h1>
            <p className="text-sm font-semibold opacity-80">{total(counts, [current, ...childrenOf(categories, current)])} chủ đề</p>
          </div>
        </div>
        {children.length > 0 && (
          <nav aria-label={`Chuyên mục con của ${top}`} className="cat-branches">
            <ul>
              {[top, ...children].map((name) => (
                <li key={name}>
                  <Link href={categoryPath(name)} aria-current={current === name ? "page" : undefined}>
                    {name === top ? "Tất cả" : leafOf(name)}
                    <span className="cat-count">{total(counts, name === top ? [top, ...children] : [name])}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </header>
    </>
  );
}
