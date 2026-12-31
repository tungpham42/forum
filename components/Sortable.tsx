"use client";
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type UniqueIdentifier } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, type SortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useId, useOptimistic, useState, useTransition, type CSSProperties, type ReactNode } from "react";
import { MdDragIndicator } from "react-icons/md";
import { reorderCategories } from "@/app/quan-tri/actions";
import { leafOf, reorder } from "@/lib/categories";

// Shows a new order at once and saves it; React falls back to the server's list if saving fails.
export function useCategoryOrder(categories: string[]) {
  const [order, setOrder] = useOptimistic(categories);
  const [error, setError] = useState("");
  const [saving, startTransition] = useTransition();
  function move(parent: string | null, names: string[]) {
    const next = reorder(order, parent, names);
    if (!next) return;
    setError("");
    startTransition(async () => {
      setOrder(next);
      try {
        setError((await reorderCategories(parent, names)) ?? "");
      } catch {
        setError("Không lưu được thứ tự. Hãy kiểm tra kết nối rồi thử lại.");
      }
    });
  }
  return { order, move, error, saving };
}

const label = (id: UniqueIdentifier) => leafOf(String(id));

// One sortable level. Works with a mouse, touch, or the keyboard (Space, arrow keys, Space).
export function SortableList({ items, strategy, onReorder, children }: {
  items: string[]; strategy: SortingStrategy; onReorder: (items: string[]) => void; children: ReactNode;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  return (
    <DndContext id={useId()} sensors={sensors} collisionDetection={closestCenter}
      accessibility={{
        screenReaderInstructions: { draggable: "Nhấn phím cách để nhấc lên, dùng phím mũi tên để di chuyển, nhấn phím cách để thả, Esc để hủy." },
        announcements: {
          onDragStart: ({ active }) => `Đã nhấc ${label(active.id)}.`,
          onDragOver: ({ active, over }) => (over ? `${label(active.id)} đang ở vị trí ${items.indexOf(String(over.id)) + 1} trên ${items.length}.` : undefined),
          onDragEnd: ({ active }) => `Đã thả ${label(active.id)}.`,
          onDragCancel: ({ active }) => `Đã hủy di chuyển ${label(active.id)}.`,
        },
      }}
      onDragEnd={({ active, over }) => {
        if (over && active.id !== over.id) onReorder(arrayMove(items, items.indexOf(String(active.id)), items.indexOf(String(over.id))));
      }}>
      <SortableContext items={items} strategy={strategy}>{children}</SortableContext>
    </DndContext>
  );
}

export function SortableItem({ id, as: Tag = "div", className = "", style, disabled, children }: {
  id: string; as?: "div" | "li" | "section"; className?: string; style?: CSSProperties; disabled?: boolean;
  children: (handle: ReactNode) => ReactNode;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id, disabled });
  const handle = disabled ? null : (
    <button type="button" ref={setActivatorNodeRef} {...attributes} {...listeners} className="drag-handle" aria-label={`Kéo để sắp xếp ${label(id)}`}>
      <MdDragIndicator aria-hidden />
    </button>
  );
  return (
    <Tag ref={setNodeRef} className={`${className}${isDragging ? " dragging" : ""}`} style={{ ...style, transform: CSS.Translate.toString(transform), transition }}>
      {children(handle)}
    </Tag>
  );
}
