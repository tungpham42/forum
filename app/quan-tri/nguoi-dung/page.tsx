import type { UserRecord } from "firebase-admin/auth";
import { manageUser } from "@/app/quan-tri/actions";
import Confirm from "@/components/Confirm";
import { parseApartment } from "@/lib/apartment";
import { adminAuth, db } from "@/lib/firebase-admin";
import { ROLES } from "@/lib/roles";
import { isOwner, requireStaff, type Role } from "@/lib/session";

export default async function Users({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const me = await requireStaff(true);
  const { q, page } = await searchParams;
  let users: UserRecord[] = [], next: string | undefined;
  const apartment = parseApartment(q);
  const muted = apartment ? !!(await db().collection("users").doc(`apt_${apartment}`).get()).data()?.muted : false;
  if (apartment) users = [];
  else if (q) {
    const find = q.includes("@") ? adminAuth().getUserByEmail(q) : adminAuth().getUser(q);
    users = await find.then((u) => [u], () => []);
  } else ({ users, pageToken: next } = await adminAuth().listUsers(50, page));
  const docs = users.length ? await db().getAll(...users.map((u) => db().collection("users").doc(u.uid))) : [];
  return (
    <>
      <form className="mb-4 flex gap-2">
        <input name="q" defaultValue={q} placeholder="Số căn hộ, email chính xác hoặc ID người dùng" aria-label="Tìm người dùng" className="field" />
        <button className="btn">Tìm kiếm</button>
      </form>
      {apartment && (
        <form action={manageUser} className="card mb-3 flex flex-wrap items-center gap-2 p-4 text-sm">
          <p className="mr-auto"><b>Căn hộ {apartment}</b>{muted && ", bị cấm đăng bài"}</p>
          <input type="hidden" name="uid" value={`apt_${apartment}`} />
          <button className="chip" name="op" value={muted ? "unmute" : "mute"}>{muted ? "Bỏ cấm đăng" : "Cấm đăng bài"}</button>
        </form>
      )}
      {!apartment && !users.length && <p>Không tìm thấy người dùng nào.</p>}
      {users.map((u, i) => {
        const data = docs[i]?.data();
        const locked = u.uid === me.uid || isOwner(u.uid);
        const role: Role = isOwner(u.uid) ? "admin" : (data?.role ?? "member");
        return (
          <div key={u.uid} className="card mb-3 p-4">
            <p className="break-all"><b>{u.displayName ?? "Thành viên"}</b> {u.email}</p>
            <p className="muted text-sm">{ROLES[role]}{u.disabled && ", đã bị khóa"}{data?.muted && ", bị cấm đăng bài"}, tham gia ngày {new Date(u.metadata.creationTime).toISOString().slice(0, 10)}</p>
            {!locked && (
              <form action={manageUser} className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                <input type="hidden" name="uid" value={u.uid} />
                <select key={role} name="role" defaultValue={role} aria-label="Vai trò" className="field !w-auto !py-1">
                  {Object.entries(ROLES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
                <button className="chip" name="op" value="role">Đặt vai trò</button>
                <button className="chip" name="op" value={data?.muted ? "unmute" : "mute"}>{data?.muted ? "Bỏ cấm đăng" : "Cấm đăng bài"}</button>
                <button className="chip" name="op" value={u.disabled ? "unban" : "ban"}>{u.disabled ? "Mở khóa" : "Khóa tài khoản"}</button>
                <Confirm value="delete">Xóa tài khoản</Confirm>
              </form>
            )}
          </div>
        );
      })}
      {next && <a href={`/quan-tri/nguoi-dung?page=${encodeURIComponent(next)}`} className="chip mt-2">Trang sau</a>}
    </>
  );
}
