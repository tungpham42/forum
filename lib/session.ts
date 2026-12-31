import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { APARTMENT_COOKIE, parseApartment } from "./apartment";
import { adminAuth, db } from "./firebase-admin";

import type { Role } from "./roles";

export type { Role };

// Accounts listed in ADMIN_UIDS are always admins and can't be changed from the panel.
export const isOwner = (uid: string) =>
  (process.env.ADMIN_UIDS ?? "").split(",").map((s) => s.trim()).includes(uid);

// Residents are identified by their apartment number alone, so they are only ever plain members.
export async function apartmentUser(number: string) {
  const uid = `apt_${number}`;
  const data = (await db().collection("users").doc(uid).get()).data();
  return { uid, name: number, role: "member" as Role, isStaff: false, muted: !!data?.muted };
}

export async function startApartmentSession(number: string) {
  (await cookies()).set(APARTMENT_COOKIE, number, {
    httpOnly: true, sameSite: "lax", path: "/",
    secure: process.env.NODE_ENV === "production", maxAge: 30 * 24 * 60 * 60,
  });
}

// A Firebase account signs in only staff; everyone else is known by apartment.
async function getStaff(cookie: string | undefined) {
  if (!cookie) return null;
  try {
    // checkRevoked also rejects disabled (banned) and deleted accounts
    const t = await adminAuth().verifySessionCookie(cookie, true);
    const data = (await db().collection("users").doc(t.uid).get()).data();
    const role: Role = isOwner(t.uid) ? "admin" : (data?.role ?? "member");
    if (role === "member") return null;
    return {
      uid: t.uid,
      name: String(t.name || t.email?.split("@")[0] || "Ban quản trị"),
      role,
      isStaff: true,
      muted: !!data?.muted,
    };
  } catch {
    return null;
  }
}

export const getUser = cache(async () => {
  const jar = await cookies();
  const staff = await getStaff(jar.get("session")?.value);
  if (staff) return staff;
  const number = parseApartment(jar.get(APARTMENT_COOKIE)?.value);
  return number ? apartmentUser(number) : null;
});

export async function requireStaff(adminOnly = false) {
  const user = await getUser();
  if (!user?.isStaff || (adminOnly && user.role !== "admin")) redirect("/");
  return user;
}
