"use client";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase-client";

export default function LogoutButton() {
  return (
    <button className="underline" onClick={async () => {
      await fetch("/api/session", { method: "DELETE" });
      await signOut(auth);
      location.assign("/");
    }}>Log out</button>
  );
}
