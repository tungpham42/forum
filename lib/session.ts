import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminAuth, db } from "./firebase-admin";

import type { Role } from "./roles";

export type { Role };

// Accounts listed in ADMIN_UIDS are always admins and can't be changed from the panel.
export const isOwner = (uid: string) =>
  (process.env.ADMIN_UIDS ?? "").split(",").map((s) => s.trim()).includes(uid);

export const getUser = cache(async () => {
  const cookie = (await cookies()).get("session")?.value;
  if (!cookie) return null;
  try {
    // checkRevoked also rejects disabled (banned) and deleted accounts
    const t = await adminAuth().verifySessionCookie(cookie, true);
    const data = (await db().collection("users").doc(t.uid).get()).data();
    const role: Role = isOwner(t.uid) ? "admin" : (data?.role ?? "member");
    return {
      uid: t.uid,
      name: String(t.name || t.email?.split("@")[0] || "Thành viên"),
      role,
      isStaff: role !== "member",
      muted: !!data?.muted,
    };
  } catch {
    return null;
  }
});

export async function requireStaff(adminOnly = false) {
  const user = await getUser();
  if (!user?.isStaff || (adminOnly && user.role !== "admin")) redirect("/");
  return user;
}
