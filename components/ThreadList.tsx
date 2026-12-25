import Link from "next/link";
import Hero from "@/components/Hero";
import ThreadCard from "@/components/ThreadCard";
import type { Query } from "firebase-admin/firestore";
import { db } from "@/lib/firebase-admin";
import { getSettings } from "@/lib/settings";
import { threadPath } from "@/lib/slug";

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
        : <h1 className="sr-only">Threads</h1>}
      <nav aria-label="Categories" className="mb-5 flex gap-2 overflow-x-auto p-1">
        {["All", ...categories].map((name) => (
          <Link key={name} href={name === "All" ? "/" : `/${encodeURIComponent(name)}`} aria-current={(c ?? "All") === name ? "page" : undefined} className="chip">{name}</Link>
        ))}
      </nav>
      {!docs.length && <p className="card p-8 text-center">No threads here yet. <Link href="/new" className="link">Start the first one</Link>.</p>}
      <ul className="threads">
        {docs.map((d) => {
          const t = d.data();
          return <ThreadCard key={d.id} href={threadPath(d.id, t.slug)} thread={t as React.ComponentProps<typeof ThreadCard>["thread"]} />;
        })}
      </ul>
    </>
  );
}
