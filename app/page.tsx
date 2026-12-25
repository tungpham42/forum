import Link from "next/link";
import type { Query } from "firebase-admin/firestore";
import { CATEGORIES } from "@/lib/categories";
import { db } from "@/lib/firebase-admin";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const { c } = await searchParams;
  let query: Query = db().collection("threads");
  if (c) query = query.where("category", "==", c);
  const { docs } = await query.orderBy("lastActivityAt", "desc").limit(30).get();
  return (
    <>
      <nav aria-label="Categories" className="mb-4 flex flex-wrap gap-4">
        {["All", ...CATEGORIES].map((name) => (
          <Link key={name} href={name === "All" ? "/" : `/?c=${name}`} className={(c ?? "All") === name ? "font-bold underline underline-offset-8" : ""}>{name}</Link>
        ))}
      </nav>
      {!docs.length && <p>No threads here yet. Start the first one.</p>}
      <ul className="divide-y divide-current/20">
        {docs.map((d) => {
          const t = d.data();
          return (
            <li key={d.id} className="py-4">
              <Link href={`/t/${d.id}`} className="text-lg font-semibold break-words hover:underline">{t.title}</Link>
              <p className="text-sm opacity-70">{t.authorName} in {t.category}, {t.replyCount} {t.replyCount === 1 ? "reply" : "replies"}</p>
            </li>
          );
        })}
      </ul>
    </>
  );
}
