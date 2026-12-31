import Link from "next/link";
import { manageThread } from "@/app/quan-tri/actions";
import CategoryOptions from "@/components/CategoryOptions";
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
          <div key={d.id} className="card mb-3 p-4">
            <Link href={threadPath(d.id, t.slug, categories)} className="font-semibold break-words hover:underline">{t.title}</Link>
            <p className="muted text-sm">{t.authorName}, {t.replyCount} trả lời{t.pinned && ", đã ghim"}{t.locked && ", đã khóa"}</p>
            <form action={manageThread} className="mt-2 flex flex-wrap items-center gap-2 text-sm">
              <input type="hidden" name="id" value={d.id} />
              <button className="chip" name="op" value={t.pinned ? "unpin" : "pin"}>{t.pinned ? "Bỏ ghim" : "Ghim"}</button>
              <button className="chip" name="op" value={t.locked ? "unlock" : "lock"}>{t.locked ? "Mở khóa" : "Khóa"}</button>
              <select key={t.category} name="category" defaultValue={t.category} aria-label="Chuyên mục" className="field !w-auto !py-1">
                <CategoryOptions categories={categories} />
              </select>
              <button className="chip" name="op" value="move">Di chuyển</button>
              <Confirm value="delete">Xóa</Confirm>
            </form>
          </div>
        );
      })}
      {docs.length === 30 && <Link href={`/quan-tri/chu-de?before=${docs[29].data().lastActivityAt.toMillis()}`} className="chip mt-2">Chủ đề cũ hơn</Link>}
    </>
  );
}
