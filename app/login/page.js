"use client";
import { useState } from "react";
import { GoogleAuthProvider, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  signInWithPopup, updateProfile } from "firebase/auth";
import { auth } from "@/lib/firebase-client";

export default function Login() {
  const [isNew, setNew] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(signIn) {
    setBusy(true); setError("");
    try {
      const { user } = await signIn();
      const res = await fetch("/api/session", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: await user.getIdToken(true) }),
      });
      if (!res.ok) throw new Error();
      location.assign("/");
    } catch {
      setError(isNew ? "Couldn’t create the account. Use a new email and 6+ character password."
        : "Couldn’t log in. Check your details and try again.");
      setBusy(false);
    }
  }

  function submit(e) {
    e.preventDefault();
    const { name, email, password } = Object.fromEntries(new FormData(e.currentTarget));
    run(async () => {
      if (!isNew) return signInWithEmailAndPassword(auth, email, password);
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: name });
      return cred;
    });
  }

  return (
    <div className="mx-auto max-w-sm space-y-4">
      <h1 className="text-3xl font-bold">{isNew ? "Create account" : "Log in"}</h1>
      <form onSubmit={submit} className="space-y-3">
        {isNew && <input name="name" required maxLength={40} placeholder="Display name" className="field" />}
        <input name="email" type="email" required placeholder="Email" className="field" />
        <input name="password" type="password" required minLength={6} placeholder="Password" className="field" />
        <button disabled={busy} className="btn w-full">{isNew ? "Create account" : "Log in"}</button>
      </form>
      <button disabled={busy} className="field" onClick={() => run(() => signInWithPopup(auth, new GoogleAuthProvider()))}>
        Continue with Google
      </button>
      {error && <p role="alert" className="text-danger">{error}</p>}
      <button className="underline" onClick={() => setNew(!isNew)}>
        {isNew ? "I already have an account" : "Create an account"}
      </button>
    </div>
  );
}
