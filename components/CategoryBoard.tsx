"use client";
import { verticalListSortingStrategy } from "@dnd-kit/sortable";
import type { ReactNode } from "react";
import { manageCategory } from "@/app/quan-tri/actions";
import Confirm from "@/components/Confirm";
import { SortableItem, SortableList, useCategoryOrder } from "@/components/Sortable";
import { childrenOf, leafOf, topLevel } from "@/lib/categories";
import { hue } from "@/lib/look";

// Admin: rename, add, delete, and drag to reorder categories and subcategories.
export default function CategoryBoard({ categories }: { categories: string[] }) {
  const { order, move, error, saving } = useCategoryOrder(categories);
  const tops = topLevel(order);
  return (
    <>
      <p className="muted mb-2 text-sm" role="status">{saving ? "Đang lưu…" : "Kéo tay cầm để đổi thứ tự. Thứ tự được lưu ngay."}</p>
      {error && <p className="card mb-3 p-3 text-sm font-semibold" role="alert">{error}</p>}
      <SortableList items={tops} strategy={verticalListSortingStrategy} onReorder={(names) => move(null, names)}>
        {tops.map((parent) => {
          const children = childrenOf(order, parent);
          return (
            <SortableItem key={parent} id={parent} as="section" className="card mb-3 p-3" style={hue(parent)}>
              {(handle) => (
                <>
                  <Row category={parent} handle={handle} />
                  <div className="ml-4 mt-2 space-y-1 border-l-2 border-[oklch(0.65_0.14_var(--hue)/0.6)] pl-3">
                    <SortableList items={children} strategy={verticalListSortingStrategy} onReorder={(names) => move(parent, names)}>
                      {children.map((child) => (
                        <SortableItem key={child} id={child}>{(childHandle) => <Row category={child} handle={childHandle} />}</SortableItem>
                      ))}
                    </SortableList>
                    <form action={manageCategory} className="flex gap-2 pt-1">
                      <input type="hidden" name="parent" value={parent} />
                      <input name="next" required maxLength={30} placeholder="Chuyên mục con mới" aria-label={`Chuyên mục con mới của ${parent}`} className="field !w-48 !py-1" />
                      <button name="op" value="add" className="chip">Thêm</button>
                    </form>
                  </div>
                </>
              )}
            </SortableItem>
          );
        })}
      </SortableList>
      <form action={manageCategory} className="mt-4 flex gap-2">
        <input name="next" required maxLength={30} placeholder="Chuyên mục mới" aria-label="Chuyên mục mới" className="field" />
        <button name="op" value="add" className="btn">Thêm</button>
      </form>
    </>
  );
}

function Row({ category, handle }: { category: string; handle: ReactNode }) {
  return (
    <form action={manageCategory} className="sort-row">
      {handle}
      <input type="hidden" name="name" value={category} />
      <input name="next" defaultValue={leafOf(category)} required maxLength={30} aria-label={`Tên của ${leafOf(category)}`} className="field min-w-0 flex-1 !w-40 !py-1" />
      <button className="chip" name="op" value="rename">Đổi tên</button>
      <Confirm value="delete">Xóa</Confirm>
    </form>
  );
}
