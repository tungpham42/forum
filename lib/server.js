import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { cookies } from "next/headers";

const app = getApps()[0] ?? initializeApp({
  credential: cert({
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
  }),
});
export const adminAuth = getAuth(app);
export const db = getFirestore(app);

export async function getUser() {
  const token = (await cookies()).get("session")?.value;
  if (!token) return null;
  try {
    const u = await adminAuth.verifySessionCookie(token, true);
    return { uid: u.uid, name: u.name || "Member" };
  } catch {
    return null;
  }
}

export const canDelete = (user, item) =>
  !!user && (user.uid === item.authorId ||
    (process.env.ADMIN_UIDS ?? "").split(",").includes(user.uid));

export const CATEGORIES = ["General", "Help", "Show and tell"];
export const formatDate = (t) =>
  t?.toDate().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) ?? "";
