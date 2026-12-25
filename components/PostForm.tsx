"use client";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import type { State } from "@/app/actions";

type Action = (state: State, form: FormData) => Promise<State>;

export default function PostForm({ action, categories }: { action: Action; categories?: string[] }) {
  const isThread = !!categories;
  const [state, dispatch, pending] = useActionState(action, {});
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) { ref.current?.reset(); setImageUrl(""); }
  }, [state.ok]);

  async function upload(file?: File) {
    if (!file) return;
    setUploadError("");
    if (file.size > 5_000_000) return setUploadError("Choose an image under 5 MB.");
    setUploading(true);
    try {
      const sign = await fetch("/api/upload", { method: "POST" });
      if (!sign.ok) throw new Error();
      const { params, signature, apiKey, cloudName } = await sign.json();
      const data = new FormData();
      Object.entries({ ...params, signature, api_key: apiKey, file }).forEach(([k, v]) => data.append(k, v as string | Blob));
      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: "POST", body: data });
      if (!res.ok) throw new Error();
      setImageUrl((await res.json()).secure_url);
    } catch {
      setUploadError("The image didn’t upload. Try again.");
    } finally {
      setUploading(false);
    }
  }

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
      <textarea name="body" required maxLength={10000} rows={5} aria-label="Message" placeholder="Write your message" className="field" />
      <input type="hidden" name="imageUrl" value={imageUrl} />
      <input type="file" accept="image/*" aria-label="Attach image" className="muted block w-full text-sm file:mr-3 file:cursor-pointer file:rounded-(--radius-pill) file:border-[1.5px] file:border-(--line) file:bg-(--surface) file:px-4 file:py-2 file:font-semibold file:text-(--ink)" onChange={(e) => upload(e.target.files?.[0])} />
      {imageUrl && <img src={imageUrl} alt="Attachment preview" className="max-h-40 rounded-[min(var(--radius),14px)]" />}
      <p role="alert" className="chip-danger text-sm empty:hidden">{uploadError || state.error}</p>
      <button disabled={pending || uploading} className="btn">
        {uploading ? "Uploading image" : pending ? "Publishing" : isThread ? "Publish thread" : "Publish reply"}
      </button>
    </form>
  );
}
