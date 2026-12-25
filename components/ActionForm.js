"use client";
import { startTransition, useActionState, useEffect, useRef } from "react";

export default function ActionForm({ action, label, children }) {
  const [state, run, pending] = useActionState(action, {});
  const ref = useRef(null);
  useEffect(() => { if (state.ok) ref.current.reset(); }, [state]);
  return (
    <form ref={ref} method="post" className="space-y-4" onSubmit={(e) => {
      e.preventDefault();
      const data = new FormData(e.currentTarget);
      startTransition(() => run(data));
    }}>
      {children}
      {state.error && <p role="alert" className="text-danger">{state.error}</p>}
      <button disabled={pending} className="btn">{pending ? "Posting…" : label}</button>
    </form>
  );
}
