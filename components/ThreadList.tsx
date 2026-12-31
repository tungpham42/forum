import Link from "next/link";
import Hero from "@/components/Hero";
import ThreadCard from "@/components/ThreadCard";
import type { Query } from "firebase-admin/firestore";
import { db } from "@/lib/firebase-admin";
import { getSettings } from "@/lib/settings";
import { categoryPath, threadPath } from "@/lib/slug";

export default async function ThreadList({ category: c }: { category?: string }) {
  let query: Query = db().collection("threads");
  if (c) query = query.where("category", "==", c);
  const [recent, pinned, { categories, theme }] = await Promise.all([
    query.orderBy("lastActivityAt", "desc").limit(30).get(),
    db().collection("threads").where("pinned", "==", true).get(),
    getSettings(),
  ]);
  const docs = [
    ...pinned.docs.filter((d) => !c || d.data().category === c),
    ...recent.docs.filter((d) => !d.data().pinned),
  ];
  return (
    <>
      {c ? <h1 className="mb-4 text-4xl font-bold break-words">{c}</h1>
        : theme.hero ? <Hero title={theme.heroTitle} text={theme.heroText} />
        : <h1 className="sr-only">Chủ đề</h1>}
      <nav aria-label="Chuyên mục" className="mb-5 flex gap-2 overflow-x-auto p-1">
        {["Tất cả", ...categories].map((name) => (
          <Link key={name} href={name === "Tất cả" ? "/" : categoryPath(name)} aria-current={(c ?? "Tất cả") === name ? "page" : undefined} className="chip">{name}</Link>
        ))}
      </nav>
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
