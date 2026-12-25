import type { UserRecord } from "firebase-admin/auth";
import { manageUser } from "@/app/admin/actions";
import Confirm from "@/components/Confirm";
import { adminAuth, db } from "@/lib/firebase-admin";
import { isOwner, requireStaff } from "@/lib/session";

export default async function Users({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const me = await requireStaff(true);
  const { q, page } = await searchParams;
  let users: UserRecord[] = [], next: string | undefined;
  if (q) {
    const find = q.includes("@") ? adminAuth().getUserByEmail(q) : adminAuth().getUser(q);
    users = await find.then((u) => [u], () => []);
  } else ({ users, pageToken: next } = await adminAuth().listUsers(50, page));
  const docs = users.length ? await db().getAll(...users.map((u) => db().collection("users").doc(u.uid))) : [];
  return (
    <>
      <form className="mb-4 flex gap-2">
        <input name="q" defaultValue={q} placeholder="Exact email or user ID" aria-label="Find user" className="field" />
        <button className="btn">Search</button>
      </form>
      {!users.length && <p>No users found.</p>}
      {users.map((u, i) => {
        const data = docs[i]?.data();
        const locked = u.uid === me.uid || isOwner(u.uid);
        const role = isOwner(u.uid) ? "admin" : (data?.role ?? "member");
        return (
          <div key={u.uid} className="card mb-3 p-4">
            <p className="break-all"><b>{u.displayName ?? "Member"}</b> {u.email}</p>
            <p className="muted text-sm">{role}{u.disabled && ", banned"}{data?.muted && ", muted"}, joined {new Date(u.metadata.creationTime).toISOString().slice(0, 10)}</p>
            {!locked && (
              <form action={manageUser} className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                <input type="hidden" name="uid" value={u.uid} />
                <select key={role} name="role" defaultValue={role} aria-label="Role" className="field !w-auto !py-1">
                  <option>member</option><option>moderator</option><option>admin</option>
                </select>
                <button className="chip" name="op" value="role">Set role</button>
                <button className="chip" name="op" value={data?.muted ? "unmute" : "mute"}>{data?.muted ? "Unmute" : "Mute"}</button>
                <button className="chip" name="op" value={u.disabled ? "unban" : "ban"}>{u.disabled ? "Unban" : "Ban"}</button>
                <Confirm value="delete">Delete account</Confirm>
              </form>
            )}
          </div>
        );
      })}
      {next && <a href={`/admin/users?page=${encodeURIComponent(next)}`} className="chip mt-2">Next page</a>}
    </>
  );
}
