import Link from "next/link";
import { resolveReport } from "@/app/admin/actions";
import Confirm from "@/components/Confirm";
import { db } from "@/lib/firebase-admin";
import { requireStaff } from "@/lib/session";

export default async function Reports() {
  await requireStaff();
  const { docs } = await db().collection("reports").orderBy("at").limit(50).get();
  if (!docs.length) return <p>No open reports.</p>;
  return docs.map((d) => {
    const r = d.data();
    return (
      <div key={d.id} className="border-b border-current/20 py-3">
        <p className="text-sm opacity-70">{r.reporter} reported a {r.replyId ? "reply" : "thread"} by {r.authorName}</p>
        <p className="my-1 break-words">{r.excerpt}</p>
        <form action={resolveReport} className="flex gap-3 text-sm">
          <input type="hidden" name="id" value={d.id} />
          <Link href={`/t/${r.threadId}`} className="underline">View thread</Link>
          <button name="op" value="dismiss">Dismiss</button>
          <Confirm value="remove">Remove post</Confirm>
        </form>
      </div>
    );
  });
}
