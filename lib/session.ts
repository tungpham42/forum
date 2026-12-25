import "server-only";
import { cookies } from "next/headers";
import { adminAuth } from "./firebase-admin";

export async function getUser() {
  const cookie = (await cookies()).get("session")?.value;
  if (!cookie) return null;
  try {
    const t = await adminAuth().verifySessionCookie(cookie, true);
    return { uid: t.uid, name: String(t.name || t.email?.split("@")[0] || "Member") };
  } catch {
    return null;
  }
}
