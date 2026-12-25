import Link from "next/link";
import { resolveReport } from "@/app/admin/actions";
import Confirm from "@/components/Confirm";
import { db } from "@/lib/firebase-admin";
import { requireStaff } from "@/lib/session";

export default async function Reports() {
  await requireStaff();
  const { docs } = await db().collection("reports").orderBy("at").limit(50).get();
  if (!docs.length) return <p className="card p-6 text-center">No open reports.</p>;
  return docs.map((d) => {
    const r = d.data();
    return (
      <div key={d.id} className="card mb-3 p-4">
        <p className="muted text-sm">{r.reporter} reported a {r.replyId ? "reply" : "thread"} by {r.authorName}</p>
        <p className="my-2 break-words">{r.excerpt}</p>
        <form action={resolveReport} className="flex flex-wrap gap-2">
          <input type="hidden" name="id" value={d.id} />
          <Link href={`/${r.threadId}`} className="chip">View thread</Link>
          <button className="chip" name="op" value="dismiss">Dismiss</button>
          <Confirm value="remove">Remove post</Confirm>
        </form>
      </div>
    );
  });
}
