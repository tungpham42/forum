import Link from "next/link";
import { resolveReport } from "@/app/quan-tri/actions";
import Confirm from "@/components/Confirm";
import { db } from "@/lib/firebase-admin";
import { requireStaff } from "@/lib/session";

export default async function Reports() {
  await requireStaff();
  const { docs } = await db().collection("reports").orderBy("at").limit(50).get();
  if (!docs.length) return <p className="card p-6 text-center">Không có báo cáo nào cần xử lý.</p>;
  return docs.map((d) => {
    const r = d.data();
    return (
      <div key={d.id} className="card mb-3 p-4">
        <p className="muted text-sm">{r.reporter} đã báo cáo một {r.replyId ? "trả lời" : "chủ đề"} của {r.authorName}</p>
        <p className="my-2 break-words">{r.excerpt}</p>
        <form action={resolveReport} className="flex flex-wrap gap-2">
          <input type="hidden" name="id" value={d.id} />
          <Link href={`/${r.threadId}`} className="chip">Xem chủ đề</Link>
          <button className="chip" name="op" value="dismiss">Bỏ qua</button>
          <Confirm value="remove">Gỡ bài viết</Confirm>
        </form>
      </div>
    );
  });
}
