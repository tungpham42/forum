"use server";
import { FieldValue } from "firebase-admin/firestore";
import { revalidatePath } from "next/cache";
import { adminAuth, db } from "@/lib/firebase-admin";
import { isOwner, requireStaff } from "@/lib/session";
import { getSettings, settingsRef } from "@/lib/settings";
import { ROLES, type Role } from "@/lib/roles";
import { categorySlug, RESERVED, slugRef } from "@/lib/slug";
import { normalizeTheme } from "@/lib/theme";

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const validId = (id: string) => !!id && !id.includes("/");
// how each `op` reads in the staff activity log
const OPS: Record<string, string> = {
  role: "đổi vai trò", mute: "cấm đăng bài", unmute: "bỏ cấm đăng bài", ban: "khóa", unban: "mở khóa", delete: "xóa",
  add: "thêm", up: "chuyển lên", rename: "đổi tên", pin: "ghim", unpin: "bỏ ghim", lock: "khóa", unlock: "mở khóa", move: "di chuyển",
};

async function done(by: { uid: string; name: string }, action: string) {
  await db().collection("adminLog").add({ uid: by.uid, name: by.name, action, at: FieldValue.serverTimestamp() });
  revalidatePath("/", "layout");
}

export async function manageUser(form: FormData) {
  const me = await requireStaff(true);
  const uid = text(form, "uid"), op = text(form, "op");
  if (!validId(uid) || uid === me.uid || isOwner(uid)) return;
  const ref = db().collection("users").doc(uid);
  if (op === "role") {
    const role = text(form, "role");
    if (!["member", "moderator", "admin"].includes(role)) return;
    await ref.set({ role }, { merge: true });
  } else if (op === "mute" || op === "unmute") {
    await ref.set({ muted: op === "mute" }, { merge: true });
  } else if (op === "ban" || op === "unban") {
    await adminAuth().updateUser(uid, { disabled: op === "ban" });
    if (op === "ban") await adminAuth().revokeRefreshTokens(uid);
  } else if (op === "delete") {
    await adminAuth().deleteUser(uid);
    await ref.delete();
  } else return;
  await done(me, `đã ${OPS[op]} người dùng ${uid}${op === "role" ? ` → ${ROLES[text(form, "role") as Role]}` : ""}`);
}

export async function manageCategory(form: FormData) {
  const me = await requireStaff(true);
  const op = text(form, "op"), name = text(form, "name"), next = text(form, "next");
  const list = [...(await getSettings()).categories];
  const i = list.indexOf(name);
  // categories are reached by slug, so no two may share one (a rename may keep its own)
  const others = list.filter((_, j) => op !== "rename" || j !== i).map(categorySlug);
  const free = (n: string) => n.length > 0 && n.length <= 30 && !n.includes("/") && !list.includes(n)
    && !RESERVED.map(categorySlug).includes(categorySlug(n)) && !others.includes(categorySlug(n));
  const inCategory = db().collection("threads").where("category", "==", name);
  // a new name must not take over an existing thread's URL
  const newUrl = op === "add" || (op === "rename" && categorySlug(next) !== categorySlug(name));
  if (newUrl && free(next) && (await slugRef(categorySlug(next)).get()).exists) return;
  if (op === "add" && free(next)) list.push(next);
  else if (op === "up" && i > 0) [list[i - 1], list[i]] = [list[i], list[i - 1]];
  else if (op === "rename" && i >= 0 && free(next)) {
    const writer = db().bulkWriter();
    (await inCategory.get()).docs.forEach((d) => writer.update(d.ref, { category: next }));
    await writer.close();
    list[i] = next;
  } else if (op === "delete" && i >= 0 && list.length > 1 && (await inCategory.limit(1).get()).empty) list.splice(i, 1);
  else return;
  await settingsRef().set({ categories: list }, { merge: true });
  await done(me, `đã ${OPS[op]} chuyên mục ${name || next}${op === "rename" ? ` → ${next}` : ""}`);
}

export async function manageThread(form: FormData) {
  const me = await requireStaff();
  const id = text(form, "id"), op = text(form, "op");
  if (!validId(id)) return;
  const ref = db().collection("threads").doc(id);
  if (op === "pin" || op === "unpin") await ref.update({ pinned: op === "pin" });
  else if (op === "lock" || op === "unlock") await ref.update({ locked: op === "lock" });
  else if (op === "move") {
    const category = text(form, "category");
    if (!(await getSettings()).categories.includes(category)) return;
    await ref.update({ category });
  } else if (op === "delete") await db().recursiveDelete(ref);
  else return;
  await done(me, `đã ${OPS[op]} chủ đề ${id}`);
}

export async function resolveReport(form: FormData) {
  const me = await requireStaff();
  const id = text(form, "id"), op = text(form, "op");
  if (!validId(id)) return;
  const ref = db().collection("reports").doc(id);
  const report = (await ref.get()).data();
  if (!report) return;
  if (op === "remove") {
    const thread = db().collection("threads").doc(report.threadId);
    if (!report.replyId) await db().recursiveDelete(thread);
    else {
      const reply = thread.collection("replies").doc(report.replyId);
      await db().runTransaction(async (tx) => {
        if (!(await tx.get(reply)).exists) return;
        tx.delete(reply);
        tx.update(thread, { replyCount: FieldValue.increment(-1) });
      });
    }
  }
  await ref.delete();
  await done(me, `${op === "remove" ? "đã gỡ bài viết bị báo cáo" : "đã bỏ qua báo cáo"} trong chủ đề ${report.threadId}`);
}

export async function saveSettings(form: FormData) {
  const me = await requireStaff(true);
  // images must come from our own Cloudinary account; anything else is cleared
  const prefix = `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/`;
  const image = (k: string) => (text(form, k).startsWith(prefix) ? text(form, k) : "");
  await settingsRef().set({
    description: text(form, "description").slice(0, 200),
    favicon: image("favicon"),
    ogImage: image("ogImage"),
    title: text(form, "title").slice(0, 40) || "Commons",
    notice: text(form, "notice").slice(0, 500),
    closed: form.has("closed"),
    bannedWords: text(form, "bannedWords").split("\n").map((w) => w.trim()).filter(Boolean).slice(0, 200),
  }, { merge: true });
  await done(me, "đã cập nhật cài đặt");
}

export async function saveTheme(form: FormData) {
  const me = await requireStaff(true);
  const fields: Record<string, unknown> = {};
  form.forEach((value, key) => { fields[key] = value; });
  const theme = normalizeTheme({ ...fields, hero: form.has("hero"), motion: form.has("motion") });
  await settingsRef().set({ theme }, { merge: true });
  await done(me, "đã cập nhật giao diện");
}
