"use client";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import type { State } from "@/app/actions";
import { CATEGORIES } from "@/lib/categories";

type Action = (state: State, form: FormData) => Promise<State>;

export default function PostForm({ action, isThread }: { action: Action; isThread?: boolean }) {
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
    <form ref={ref} className="space-y-3" onSubmit={(e) => {
      e.preventDefault();
      const data = new FormData(e.currentTarget);
      startTransition(() => dispatch(data));
    }}>
      {isThread && <>
        <input name="title" required maxLength={120} placeholder="Title" aria-label="Title" className="field" />
        <select name="category" aria-label="Category" className="field">
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </>}
      <textarea name="body" required maxLength={10000} rows={5} aria-label="Message" placeholder="Write your message" className="field" />
      <input type="hidden" name="imageUrl" value={imageUrl} />
      <input type="file" accept="image/*" aria-label="Attach image" className="block text-sm" onChange={(e) => upload(e.target.files?.[0])} />
      {imageUrl && <img src={imageUrl} alt="Attachment preview" className="max-h-40" />}
      <p role="alert" className="text-sm text-red-600">{uploadError || state.error}</p>
      <button disabled={pending || uploading} className="btn">
        {uploading ? "Uploading image" : pending ? "Publishing" : isThread ? "Publish thread" : "Publish reply"}
      </button>
    </form>
  );
}
