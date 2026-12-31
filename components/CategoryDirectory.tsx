"use client";
import { rectSortingStrategy, verticalListSortingStrategy } from "@dnd-kit/sortable";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { SortableItem, SortableList, useCategoryOrder } from "@/components/Sortable";
import { childrenOf, leafOf, topLevel } from "@/lib/categories";
import { hue, initial } from "@/lib/look";

type Props = { categories: string[]; counts: Record<string, number>; paths: Record<string, string>; canSort: boolean };

// Home page: every category as a card of one fixed shape, its subcategories as chips inside it. Admins can reorder both.
export default function CategoryDirectory({ categories, counts, paths, canSort }: Props) {
  const { order, move, error, saving } = useCategoryOrder(categories);
  const [sorting, setSorting] = useState(false);
  const active = canSort && sorting;
  const tops = topLevel(order);
  // links are switched off while sorting, so a stray tap doesn't leave the page
  const open = (name: string, className: string | undefined, content: ReactNode) =>
    active ? <span className={className}>{content}</span> : <Link href={paths[name]} className={className}>{content}</Link>;

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-2xl font-extrabold">Chuyên mục</h2>
        {canSort && <button type="button" className="chip" aria-pressed={sorting} onClick={() => setSorting(!sorting)}>{sorting ? "Xong" : "Sắp xếp"}</button>}
      </div>
      {active && <p className="muted mb-3 text-sm" role="status">{saving ? "Đang lưu…" : "Kéo tay cầm để đổi thứ tự. Thay đổi được lưu ngay cho mọi người."}</p>}
      {error && <p className="card mb-3 p-3 text-sm font-semibold" role="alert">{error}</p>}
      <nav aria-label="Chuyên mục" className={active ? "cat-directory is-sorting" : "cat-directory"}>
        <SortableList items={tops} strategy={rectSortingStrategy} onReorder={(names) => move(null, names)}>
          {tops.map((parent) => {
            const children = childrenOf(order, parent);
            const total = [parent, ...children].reduce((sum, name) => sum + (counts[name] ?? 0), 0);
            return (
              <SortableItem key={parent} id={parent} as="section" className="cat-card card" style={hue(parent)} disabled={!active}>
                {(handle) => (
                  <>
                    <div className="flex items-center">
                      {open(parent, "cat-head min-w-0 flex-1", <>
                        <span aria-hidden className="cat-mark">{initial(parent)}</span>
                        <span className="min-w-0 flex-1">
                          <span className="cat-name">{parent}</span>
                          <span className="muted block text-sm">{total} chủ đề{children.length > 0 && `, ${children.length} mục con`}</span>
                        </span>
                      </>)}
                      {handle && <span className="mr-2">{handle}</span>}
                    </div>
                    {/* every card has this block, so a category with no subcategories is as tall as one with many */}
                    <SortableList items={children} strategy={verticalListSortingStrategy} onReorder={(names) => move(parent, names)}>
                      <ul className="cat-subs">
                        <li>
                          {open(parent, "cat-sub cat-sub-all", <>
                            <span>Tất cả<span className="sr-only"> chủ đề trong {parent}</span></span>
                            <span className="cat-count">{total}</span>
                          </>)}
                        </li>
                        {children.map((child) => (
                          <SortableItem key={child} id={child} as="li" disabled={!active}>
                            {(childHandle) => (
                              <div className="flex items-center">
                                {open(child, "cat-sub min-w-0 flex-1", <>
                                  <span className="min-w-0 break-words">{leafOf(child)}</span>
                                  <span className="cat-count" title="Số chủ đề">{counts[child] ?? 0}</span>
                                </>)}
                                {childHandle}
                              </div>
                            )}
                          </SortableItem>
                        ))}
                      </ul>
                    </SortableList>
                  </>
                )}
              </SortableItem>
            );
          })}
        </SortableList>
      </nav>
    </>
  );
}
