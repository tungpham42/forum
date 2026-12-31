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
      <dl className="grid grid-cols-3 gap-3">
        {Object.entries({ "Chủ đề": threads, "Trả lời": replies, "Báo cáo chờ xử lý": reports }).map(([k, v]) => (
          <div key={k} className="card border-t-6 !border-t-(--accent) p-3 sm:p-4"><dt className="muted text-sm">{k}</dt><dd className="font-(family-name:--font-display) text-4xl font-bold">{v}</dd></div>
        ))}
      </dl>
      <h2 className="mb-2 mt-7 text-xl font-bold">Hoạt động quản trị</h2>
      <ul className="card divide-y divide-(--line) px-4 text-sm">
        {log.docs.map((d) => {
          const l = d.data();
          return <li key={d.id} className="py-2.5 break-words"><b>{l.name}</b> {l.action} <span className="muted">{l.at?.toDate().toISOString().slice(0, 16).replace("T", " ")} UTC</span></li>;
        })}
      </ul>
    </>
  );
}
