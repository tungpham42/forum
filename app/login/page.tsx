"use client";
import { useState } from "react";
import { createUserWithEmailAndPassword, GoogleAuthProvider, signInWithEmailAndPassword, signInWithPopup, updateProfile, type User } from "firebase/auth";
import { clientAuth } from "@/lib/firebase-client";

export default function Login() {
  const [isNew, setNew] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(signIn: () => Promise<User>) {
    setBusy(true); setError("");
    try {
      const user = await signIn();
      const res = await fetch("/api/session", {
        method: "POST", body: JSON.stringify({ idToken: await user.getIdToken(true) }),
      });
      if (!res.ok) throw new Error("Couldn’t start your session. Try again.");
      location.assign("/");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign-in failed.");
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm space-y-4">
      <h1 className="text-3xl font-bold">{isNew ? "Create account" : "Sign in"}</h1>
      <form className="space-y-3" onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const email = String(f.get("email")), password = String(f.get("password"));
        run(async () => {
          if (!isNew) return (await signInWithEmailAndPassword(clientAuth(), email, password)).user;
          const { user } = await createUserWithEmailAndPassword(clientAuth(), email, password);
          await updateProfile(user, { displayName: String(f.get("name")).trim() });
          return user;
        });
      }}>
        {isNew && <input name="name" required maxLength={40} placeholder="Display name" className="field" />}
        <input name="email" type="email" required placeholder="Email" className="field" />
        <input name="password" type="password" required minLength={6} placeholder="Password" className="field" />
        <button disabled={busy} className="btn w-full">{isNew ? "Create account" : "Sign in"}</button>
      </form>
      <button disabled={busy} className="field" onClick={() => run(async () => (await signInWithPopup(clientAuth(), new GoogleAuthProvider())).user)}>Continue with Google</button>
      <button className="underline" onClick={() => setNew(!isNew)}>{isNew ? "I already have an account" : "Create an account"}</button>
      <p role="alert" className="text-sm text-red-600">{error}</p>
    </div>
  );
}
