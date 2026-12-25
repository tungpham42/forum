import Link from "next/link";
import { manageThread } from "@/app/admin/actions";
import Confirm from "@/components/Confirm";
import { db } from "@/lib/firebase-admin";
import { requireStaff } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { threadPath } from "@/lib/slug";

export default async function Threads({ searchParams }: { searchParams: Promise<{ before?: string }> }) {
  await requireStaff();
  const before = Number((await searchParams).before);
  let query = db().collection("threads").orderBy("lastActivityAt", "desc");
  if (before) query = query.startAfter(new Date(before));
  const [{ docs }, { categories }] = await Promise.all([query.limit(30).get(), getSettings()]);
  return (
    <>
      {docs.map((d) => {
        const t = d.data();
        return (
          <div key={d.id} className="border-b border-current/20 py-3">
            <Link href={threadPath(d.id, t.slug)} className="font-semibold break-words hover:underline">{t.title}</Link>
            <p className="text-sm opacity-70">{t.authorName}, {t.replyCount} replies{t.pinned && ", pinned"}{t.locked && ", locked"}</p>
            <form action={manageThread} className="mt-1 flex flex-wrap gap-3 text-sm">
              <input type="hidden" name="id" value={d.id} />
              <button name="op" value={t.pinned ? "unpin" : "pin"}>{t.pinned ? "Unpin" : "Pin"}</button>
              <button name="op" value={t.locked ? "unlock" : "lock"}>{t.locked ? "Unlock" : "Lock"}</button>
              <select key={t.category} name="category" defaultValue={t.category} aria-label="Category" className="rounded border border-current/25">
                {categories.map((c) => <option key={c}>{c}</option>)}
              </select>
              <button name="op" value="move">Move</button>
              <Confirm value="delete">Delete</Confirm>
            </form>
          </div>
        );
      })}
      {docs.length === 30 && <Link href={`/admin/threads?before=${docs[29].data().lastActivityAt.toMillis()}`} className="mt-4 inline-block underline">Older threads</Link>}
    </>
  );
}
