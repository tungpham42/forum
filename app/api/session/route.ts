import { cookies } from "next/headers";
import { adminAuth } from "@/lib/firebase-admin";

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
  (await cookies()).delete("session");
  return Response.json({ ok: true });
}
