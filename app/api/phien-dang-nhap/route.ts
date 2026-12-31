import { cookies } from "next/headers";
import { APARTMENT_COOKIE } from "@/lib/apartment";
import { adminAuth, db } from "@/lib/firebase-admin";
import { isOwner } from "@/lib/session";

const sameOrigin = (req: Request) => {
  const origin = req.headers.get("origin");
  return !!origin && new URL(origin).host === req.headers.get("host");
};

export async function POST(req: Request) {
  if (!sameOrigin(req)) return new Response(null, { status: 403 });
  try {
    const { idToken } = await req.json();
    const token = await adminAuth().verifyIdToken(idToken);
    if (Date.now() / 1000 - token.auth_time > 300) throw new Error("stale");
    const role = (await db().collection("users").doc(token.uid).get()).data()?.role ?? "member";
    if (!isOwner(token.uid) && role === "member") return new Response(null, { status: 403 });
    const expiresIn = 5 * 24 * 60 * 60 * 1000;
    const value = await adminAuth().createSessionCookie(idToken, { expiresIn });
    (await cookies()).set("session", value, {
      httpOnly: true, sameSite: "lax", path: "/",
      secure: process.env.NODE_ENV === "production", maxAge: expiresIn / 1000,
    });
    return Response.json({ ok: true });
  } catch {
    return new Response(null, { status: 401 });
  }
}

export async function DELETE(req: Request) {
  if (!sameOrigin(req)) return new Response(null, { status: 403 });
  const jar = await cookies();
  jar.delete("session");
  jar.delete(APARTMENT_COOKIE);
  return Response.json({ ok: true });
}
