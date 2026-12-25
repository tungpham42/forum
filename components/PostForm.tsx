"use client";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import type { State } from "@/app/actions";
import Editor from "@/components/Editor";

type Action = (state: State, form: FormData) => Promise<State>;

export default function PostForm({ action, categories }: { action: Action; categories?: string[] }) {
  const isThread = !!categories;
  const [state, dispatch, pending] = useActionState(action, {});
  const [body, setBody] = useState("");
  const [uploading, setUploading] = useState(false);
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) ref.current?.reset();
  }, [state.ok]);

  return (
    <form ref={ref} className="card space-y-3 p-4 sm:p-5" onSubmit={(e) => {
      e.preventDefault();
      const data = new FormData(e.currentTarget);
      startTransition(() => dispatch(data));
    }}>
      {isThread && <>
        <input name="title" required maxLength={120} placeholder="Title" aria-label="Title" className="field" />
        <select name="category" aria-label="Category" className="field">
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </>}
      <Editor onChange={setBody} onUploading={setUploading} resetKey={state.ok} />
      <input type="hidden" name="body" value={body} />
      <p role="alert" className="chip-danger text-sm empty:hidden">{state.error}</p>
      <button disabled={pending || uploading || !body} className="btn">
        {uploading ? "Uploading media" : pending ? "Publishing" : isThread ? "Publish thread" : "Publish reply"}
      </button>
    </form>
  );
}
