import Link from "next/link";
import { LuFlag, LuMessagesSquare, LuReply } from "react-icons/lu";
import { db } from "@/lib/firebase-admin";
import { requireStaff } from "@/lib/session";

export default async function Dashboard() {
  await requireStaff();
  const count = async (q: FirebaseFirestore.Query) => (await q.count().get()).data().count;
  const [threads, replies, reports, log] = await Promise.all([
    count(db().collection("threads")),
    count(db().collectionGroup("replies")),
    count(db().collection("reports")),
    db().collection("adminLog").orderBy("at", "desc").limit(20).get(),
  ]);
  return (
    <>
      <dl className="grid gap-3 sm:grid-cols-3">
        {([["Chủ đề", threads, LuMessagesSquare, "/chu-de"], ["Trả lời", replies, LuReply, "/chu-de"], ["Báo cáo chờ xử lý", reports, LuFlag, "/bao-cao"]] as const).map(([k, v, Icon, href]) => (
          <div key={k} className="card relative p-4 hover:!border-(--accent)">
            <dt className="muted flex items-center justify-between gap-2 text-sm font-semibold">
              <Link href={`/quan-tri${href}`} className="after:absolute after:inset-0">{k}</Link><Icon aria-hidden className="text-xl text-(--accent-ink)" />
            </dt>
            <dd className="font-(family-name:--font-display) text-4xl font-extrabold">{v}</dd>
          </div>
        ))}
      </dl>
      <h2 className="mb-2 mt-7 text-xl font-bold">Hoạt động quản trị</h2>
      <ul className="card divide-y divide-(--line) px-4 text-sm">
        {log.docs.map((d) => {
          const l = d.data();
          return <li key={d.id} className="py-2.5 break-words"><b>{l.name}</b> {l.action} <span className="muted">{l.at?.toDate().toISOString().slice(0, 16).replace("T", " ")} UTC</span></li>;
        })}
        {!log.docs.length && <li className="py-3">Chưa có hoạt động nào.</li>}
      </ul>
    </>
  );
}
