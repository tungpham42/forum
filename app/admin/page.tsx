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
      <dl className="grid grid-cols-3 gap-4">
        {Object.entries({ Threads: threads, Replies: replies, "Open reports": reports }).map(([k, v]) => (
          <div key={k} className="rounded border border-current/25 p-3"><dt className="text-sm opacity-70">{k}</dt><dd className="text-3xl font-bold">{v}</dd></div>
        ))}
      </dl>
      <h2 className="mt-6 text-xl font-bold">Staff activity</h2>
      <ul className="text-sm">
        {log.docs.map((d) => {
          const l = d.data();
          return <li key={d.id} className="py-1 break-words"><b>{l.name}</b> {l.action} <span className="opacity-70">{l.at?.toDate().toISOString().slice(0, 16).replace("T", " ")} UTC</span></li>;
        })}
      </ul>
    </>
  );
}
