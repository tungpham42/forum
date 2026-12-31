"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LuLayoutGrid, LuList, LuNewspaper, LuRows3, LuSearch } from "react-icons/lu";
import ThreadCard, { type Thread } from "@/components/ThreadCard";
import { usePrefs } from "@/components/usePrefs";
import type { Prefs } from "@/lib/prefs";
import { OPTIONS, type Theme } from "@/lib/theme";

export type FeedItem = { id: string; href: string; thread: Thread; activeAt: number; createdAt: number };

const SORTS = {
  active: ["Mới hoạt động", (a: FeedItem, b: FeedItem) => b.activeAt - a.activeAt],
  new: ["Mới tạo", (a: FeedItem, b: FeedItem) => b.createdAt - a.createdAt],
  replies: ["Nhiều trả lời", (a: FeedItem, b: FeedItem) => b.thread.replyCount - a.thread.replyCount],
} as const;

const VIEWS = { cards: LuRows3, compact: LuList, grid: LuLayoutGrid, magazine: LuNewspaper };

// Lower case without Vietnamese marks, so "hoi dap" finds "Hỏi đáp".
const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/gi, "d").toLowerCase();

export default function ThreadFeed({ title, items, site, initial }: { title: string; items: FeedItem[]; site: Theme; initial: Prefs }) {
  const [sort, setSort] = useState<keyof typeof SORTS>("active");
  const [query, setQuery] = useState("");
  const [prefs, save] = usePrefs(site, initial);
  const search = useRef<HTMLInputElement>(null);
  const view = prefs.layout ?? site.layout;

  // "/" jumps to the filter, unless the reader is already typing somewhere
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || (e.target as HTMLElement).closest("input, textarea, select, [contenteditable]")) return;
      e.preventDefault();
      search.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const wanted = plain(query.trim());
  const shown = items
    .filter(({ thread: t }) => !wanted || plain(`${t.title} ${t.body ?? ""} ${t.authorName} ${t.category}`).includes(wanted))
    // pinned threads stay on top whatever the order
    .sort((a, b) => Number(!!b.thread.pinned) - Number(!!a.thread.pinned) || SORTS[sort][1](a, b));

  return (
    <section id="moi-nhat" aria-label={title}>
      <h2 className="mb-3 text-2xl font-extrabold">{title}</h2>
      {items.length > 0 && (
        <div className="mb-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="segmented" role="group" aria-label="Sắp xếp">
              {Object.entries(SORTS).map(([key, [label]]) => (
                <button key={key} type="button" aria-pressed={sort === key} onClick={() => setSort(key as keyof typeof SORTS)}>{label}</button>
              ))}
            </div>
            <div className="segmented" role="group" aria-label="Kiểu hiển thị">
              {Object.entries(VIEWS).map(([key, Icon]) => {
                const label = OPTIONS.layout[key as Theme["layout"]];
                return (
                  <button key={key} type="button" title={label} aria-label={label} aria-pressed={view === key} onClick={() => save({ ...prefs, layout: key as Theme["layout"] })}>
                    <Icon aria-hidden />
                  </button>
                );
              })}
            </div>
          </div>
          <label className="relative block">
            <LuSearch aria-hidden className="muted pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2" />
            <input ref={search} type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Lọc các chủ đề bên dưới" aria-label="Lọc các chủ đề bên dưới" className="field !pl-10" />
          </label>
        </div>
      )}
      {!items.length && <p className="card p-8 text-center">Chưa có chủ đề nào. <Link href="/dang-bai" className="link">Tạo chủ đề đầu tiên</Link>.</p>}
      {items.length > 0 && !shown.length && (
        <p className="card p-8 text-center" role="status">Không có chủ đề nào khớp với “{query}”. <button type="button" className="link" onClick={() => setQuery("")}>Xóa bộ lọc</button></p>
      )}
      <ul className="threads">
        {shown.map((i) => <ThreadCard key={i.id} href={i.href} thread={i.thread} />)}
      </ul>
    </section>
  );
}
