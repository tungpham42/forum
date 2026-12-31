import Link from "next/link";
import CategoryDirectory from "@/components/CategoryDirectory";
import { CategoryHeader } from "@/components/CategoryNav";
import Hero from "@/components/Hero";
import ThreadCard from "@/components/ThreadCard";
import { childrenOf, parentOf } from "@/lib/categories";
import type { Query } from "firebase-admin/firestore";
import { db } from "@/lib/firebase-admin";
import { getSettings } from "@/lib/settings";
import { getUser } from "@/lib/session";
import { categoryPath, threadPath } from "@/lib/slug";

export default async function ThreadList({ category: c }: { category?: string }) {
  const [{ categories, theme }, user] = await Promise.all([getSettings(), getUser()]);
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
  return (
    <>
      {c ? <CategoryHeader categories={categories} counts={counts} current={c} /> : (
        <>
          {theme.hero ? <Hero title={theme.heroTitle} text={theme.heroText} /> : <h1 className="sr-only">Chủ đề</h1>}
          <CategoryDirectory categories={categories} counts={counts} canSort={user?.role === "admin"}
            paths={Object.fromEntries(categories.map((name) => [name, categoryPath(name)]))} />
          <h2 className="mb-3 text-2xl font-bold">Mới hoạt động</h2>
        </>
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
