import Link from "next/link";
import { cookies } from "next/headers";
import { LuFlame, LuPenLine } from "react-icons/lu";
import CategoryDirectory from "@/components/CategoryDirectory";
import { CategoryHeader } from "@/components/CategoryNav";
import Hero from "@/components/Hero";
import ThreadFeed, { type FeedItem } from "@/components/ThreadFeed";
import { childrenOf, parentOf, topLevel } from "@/lib/categories";
import type { Query } from "firebase-admin/firestore";
import { db } from "@/lib/firebase-admin";
import { hue, timeAgo } from "@/lib/look";
import { parsePrefs, PREFS_COOKIE } from "@/lib/prefs";
import { getSettings } from "@/lib/settings";
import { getUser } from "@/lib/session";
import { categoryPath, threadPath } from "@/lib/slug";

export default async function ThreadList({ category: c }: { category?: string }) {
  const [{ categories, theme }, user, jar] = await Promise.all([getSettings(), getUser(), cookies()]);
  // a parent category also lists the threads of its subcategories
  const shown = c ? [c, ...childrenOf(categories, c)] : [];
  let query: Query = db().collection("threads");
  if (c) query = shown.length > 1 ? query.where("category", "in", shown) : query.where("category", "==", c);
  // the home page counts every category, a category page only its own family
  const top = c && (parentOf(c) ?? c);
  const counted = top ? [top, ...childrenOf(categories, top)] : categories;
  const [counts, recent, pinned] = await Promise.all([
    Promise.all(counted.map(async (name) =>
      [name, (await db().collection("threads").where("category", "==", name).count().get()).data().count] as const,
    )).then(Object.fromEntries<number>),
    query.orderBy("lastActivityAt", "desc").limit(30).get(),
    db().collection("threads").where("pinned", "==", true).get(),
  ]);
  const docs = [
    ...pinned.docs.filter((d) => !c || shown.includes(d.data().category)),
    ...recent.docs.filter((d) => !d.data().pinned),
  ];
  // only what the cards show is sent to the browser
  const items: FeedItem[] = docs.map((d) => {
    const t = d.data();
    return {
      id: d.id,
      href: threadPath(d.id, t.slug, categories),
      activeAt: t.lastActivityAt?.toMillis() ?? 0,
      createdAt: t.createdAt?.toMillis() ?? 0,
      thread: {
        title: t.title, authorName: t.authorName, category: t.category, replyCount: t.replyCount,
        body: t.body?.slice(0, 240), thumbUrl: t.thumbUrl, imageUrl: t.imageUrl, pinned: !!t.pinned, locked: !!t.locked,
        ago: timeAgo(t.lastActivityAt?.toDate()),
      },
    };
  });
  const busiest = items.filter((i) => i.thread.replyCount > 0).sort((a, b) => b.thread.replyCount - a.thread.replyCount).slice(0, 5);
  const feed = <ThreadFeed key={c ?? ""} title={c ? "Chủ đề" : "Dạo gần đây"} items={items} site={theme} initial={parsePrefs(jar.get(PREFS_COOKIE)?.value)} />;

  const side = (
    <aside className="side" aria-label="Bên lề">
      <div className="card tile-art overflow-hidden">
        <div className="m-3 rounded-[min(var(--radius),14px)] bg-(--surface) p-4 text-(--ink)">
          <p className="side-title">Bạn đang nghĩ gì?</p>
          <p className="muted mt-1 text-sm">Một câu hỏi ngắn cũng đủ để bắt đầu cuộc trò chuyện.</p>
          <Link href={user ? "/dang-bai" : "/dang-nhap"} className="btn mt-3 w-full"><LuPenLine aria-hidden />{user ? "Tạo chủ đề" : "Đăng nhập để đăng"}</Link>
        </div>
      </div>
      {busiest.length > 0 && (
        <div className="card p-3">
          <h2 className="side-title mb-1 flex items-center gap-2 px-2"><LuFlame aria-hidden />Đang sôi nổi</h2>
          <ol>
            {busiest.map((i) => (
              <li key={i.id}>
                <Link href={i.href} className="side-row">
                  <span className="min-w-0 flex-1 break-words">{i.thread.title}</span>
                  <span className="cat-count muted" title="Số trả lời">{i.thread.replyCount}</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      )}
      {!c && (
        <div className="card p-3">
          <h2 className="side-title mb-1 px-2">Đi nhanh</h2>
          {topLevel(categories).map((name) => (
            <Link key={name} href={categoryPath(name)} className="side-row" style={hue(name)}>
              <span aria-hidden className="cat-dot" />
              <span className="min-w-0 flex-1 break-words">{name}</span>
              <span className="cat-count muted">{[name, ...childrenOf(categories, name)].reduce((n, x) => n + (counts[x] ?? 0), 0)}</span>
            </Link>
          ))}
        </div>
      )}
    </aside>
  );

  if (c) {
    return (
      <>
        <CategoryHeader categories={categories} counts={counts} current={c} />
        <div className="shell">{feed}{side}</div>
      </>
    );
  }
  const threads = Object.values(counts).reduce((a, b) => a + b, 0);
  return (
    <>
      {theme.hero
        ? <Hero title={theme.heroTitle} text={theme.heroText} stats={[["Chủ đề", threads], ["Chuyên mục", categories.length]]} />
        : <h1 className="sr-only">Chủ đề</h1>}
      <div id="chuyen-muc">
        <CategoryDirectory categories={categories} counts={counts} canSort={user?.role === "admin"}
          paths={Object.fromEntries(categories.map((name) => [name, categoryPath(name)]))} />
      </div>
      <div className="shell">{feed}{side}</div>
    </>
  );
}
