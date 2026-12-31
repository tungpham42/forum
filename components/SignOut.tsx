"use client";
import { signOut } from "firebase/auth";
import { clientAuth } from "@/lib/firebase-client";

export default function SignOut() {
  return <button className="chip" onClick={async () => {
    await fetch("/api/session", { method: "DELETE" });
    await signOut(clientAuth());
    location.assign("/");
  }}>Đăng xuất</button>;
}
