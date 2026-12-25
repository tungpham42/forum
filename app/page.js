import Link from "next/link";
import { db, CATEGORIES, formatDate } from "@/lib/server";

export default async function Home({ searchParams }) {
  const { category, before } = await searchParams;
  let query = db.collection("threads");
  if (CATEGORIES.includes(category)) query = query.where("category", "==", category);
  query = query.orderBy("createdAt", "desc");
  if (Number(before)) query = query.startAfter(new Date(Number(before)));
  const { docs } = await query.limit(21).get();
  const threads = docs.slice(0, 20);
  const older = docs.length > 20 && new URLSearchParams({
    ...(category && { category }), before: threads.at(-1).data().createdAt.toMillis(),
  });

  return (
    <>
      <div className="mb-6 flex flex-wrap gap-2">
        {["All", ...CATEGORIES].map((c) => (
          <Link key={c} href={c === "All" ? "/" : { query: { category: c } }}
            className={`rounded-full px-4 py-1 ${c === (category ?? "All") ? "bg-ink text-paper" : "bg-card"}`}>{c}</Link>
        ))}
      </div>
      <ul className="divide-y divide-ink/15 bg-card">
        {threads.map((d) => {
          const t = d.data();
          return (
            <li key={d.id} className="flex gap-4 p-4">
              <div className="w-14 shrink-0 text-center text-brand">
                <b className="block text-3xl">{t.replyCount}</b>
                <span className="text-sm">{t.replyCount === 1 ? "reply" : "replies"}</span>
              </div>
              <div className="min-w-0 break-words">
                <Link href={`/t/${d.id}`} className="text-xl font-semibold hover:underline">{t.title}</Link>
                <p className="text-sm opacity-70">{t.authorName} in {t.category}, {formatDate(t.createdAt)}</p>
              </div>
            </li>
          );
        })}
      </ul>
      {!threads.length && <p className="py-8">No threads here yet. Start the first one.</p>}
      {older && <Link href={`/?${older}`} className="mt-6 inline-block underline">Older threads</Link>}
    </>
  );
}
