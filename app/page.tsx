import Link from "next/link";
import type { Query } from "firebase-admin/firestore";
import { db } from "@/lib/firebase-admin";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const { c } = await searchParams;
  let query: Query = db().collection("threads");
  if (c) query = query.where("category", "==", c);
  const [recent, pinned, { categories }] = await Promise.all([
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
      <nav aria-label="Categories" className="mb-4 flex flex-wrap gap-4">
        {["All", ...categories].map((name) => (
          <Link key={name} href={name === "All" ? "/" : `/?c=${encodeURIComponent(name)}`} className={(c ?? "All") === name ? "font-bold underline underline-offset-8" : ""}>{name}</Link>
        ))}
      </nav>
      {!docs.length && <p>No threads here yet. Start the first one.</p>}
      <ul className="divide-y divide-current/20">
        {docs.map((d) => {
          const t = d.data();
          return (
            <li key={d.id} className="py-4">
              <Link href={`/t/${d.id}`} className="text-lg font-semibold break-words hover:underline">{t.title}</Link>
              <p className="text-sm opacity-70">{t.pinned && "Pinned · "}{t.locked && "Locked · "}{t.authorName} in {t.category}, {t.replyCount} {t.replyCount === 1 ? "reply" : "replies"}</p>
            </li>
          );
        })}
      </ul>
    </>
  );
}
