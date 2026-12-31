"use client";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import type { State } from "@/app/actions";
import CategoryOptions from "@/components/CategoryOptions";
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
        <input name="title" required maxLength={120} placeholder="Tiêu đề" aria-label="Tiêu đề" className="field" />
        <select name="category" aria-label="Chuyên mục" className="field">
          <CategoryOptions categories={categories} />
        </select>
      </>}
      <Editor onChange={setBody} onUploading={setUploading} resetKey={state.ok} />
      <input type="hidden" name="body" value={body} />
      <p role="alert" className="chip-danger text-sm empty:hidden">{state.error}</p>
      <button disabled={pending || uploading || !body} className="btn">
        {uploading ? "Đang tải tệp lên" : pending ? "Đang đăng" : isThread ? "Đăng chủ đề" : "Gửi trả lời"}
      </button>
    </form>
  );
}
