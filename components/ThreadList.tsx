import Link from "next/link";
import Hero from "@/components/Hero";
import ThreadCard from "@/components/ThreadCard";
import { categoryLabel, childrenOf, leafOf, parentOf, topLevel } from "@/lib/categories";
import type { Query } from "firebase-admin/firestore";
import { db } from "@/lib/firebase-admin";
import { getSettings } from "@/lib/settings";
import { categoryPath, threadPath } from "@/lib/slug";

export default async function ThreadList({ category: c }: { category?: string }) {
  const { categories, theme } = await getSettings();
  const parent = c ? parentOf(c) : null;
  const top = parent ?? c;
  const subcategories = top ? childrenOf(categories, top) : [];
  // a parent category also lists the threads of its subcategories
  const shown = c ? [c, ...childrenOf(categories, c)] : [];
  let query: Query = db().collection("threads");
  if (c) query = shown.length > 1 ? query.where("category", "in", shown) : query.where("category", "==", c);
  const [recent, pinned] = await Promise.all([
    query.orderBy("lastActivityAt", "desc").limit(30).get(),
    db().collection("threads").where("pinned", "==", true).get(),
  ]);
  const docs = [
    ...pinned.docs.filter((d) => !c || shown.includes(d.data().category)),
    ...recent.docs.filter((d) => !d.data().pinned),
  ];
  return (
    <>
      {parent && <p className="mb-1 text-sm"><Link href={categoryPath(parent)} className="link">{parent}</Link> ›</p>}
      {c ? <h1 className="mb-4 text-4xl font-bold break-words">{leafOf(c)}</h1>
        : theme.hero ? <Hero title={theme.heroTitle} text={theme.heroText} />
        : <h1 className="sr-only">Chủ đề</h1>}
      <nav aria-label="Chuyên mục" className="mb-5 flex gap-2 overflow-x-auto p-1">
        {["Tất cả", ...topLevel(categories)].map((name) => (
          <Link key={name} href={name === "Tất cả" ? "/" : categoryPath(name)} aria-current={(c ?? "Tất cả") === name ? "page" : top === name ? "true" : undefined} className="chip">{name}</Link>
        ))}
      </nav>
      {top && !!subcategories.length && (
        <nav aria-label={`Chuyên mục con của ${top}`} className="-mt-3 mb-5 flex gap-2 overflow-x-auto p-1">
          {[top, ...subcategories].map((name) => (
            <Link key={name} href={categoryPath(name)} aria-current={c === name ? "page" : undefined} title={categoryLabel(name)} className="chip">{name === top ? "Tất cả" : leafOf(name)}</Link>
          ))}
        </nav>
      )}
      {!docs.length && <p className="card p-8 text-center">Chưa có chủ đề nào. <Link href="/dang-bai" className="link">Tạo chủ đề đầu tiên</Link>.</p>}
      <ul className="threads">
        {docs.map((d) => {
          const t = d.data();
          return <ThreadCard key={d.id} href={threadPath(d.id, t.slug, categories)} thread={t as React.ComponentProps<typeof ThreadCard>["thread"]} />;
        })}
      </ul>
    </>
  );
}
