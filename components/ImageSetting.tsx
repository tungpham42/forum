"use client";
import { useState } from "react";
import { uploadImage } from "@/lib/upload";

type Props = { name: string; label: string; hint: string; saved: string; types: string[]; sizes: [number, number][] };

export default function ImageSetting({ name, label, hint, saved, types, sizes }: Props) {
  const [url, setUrl] = useState(saved);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function pick(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (!file) return;
    setError("");
    // an invalid field stops the form from being saved halfway through an upload
    input.setCustomValidity("Hãy đợi tải lên xong.");
    setUploading(true);
    try {
      const wrong = `Hãy chọn ảnh ${hint}.`;
      if (!types.includes(file.type)) return setError(wrong);
      if (file.size > 5_000_000) return setError("Hãy chọn ảnh dưới 5 MB.");
      const image = await createImageBitmap(file).catch(() => null);
      if (!image || !sizes.some(([w, h]) => image.width === w && image.height === h)) {
        return setError(image ? `${wrong} Ảnh này có kích thước ${image.width}×${image.height}.` : wrong);
      }
      setUrl(await uploadImage(file));
    } catch {
      setError("Không tải được ảnh lên. Vui lòng thử lại.");
    } finally {
      input.setCustomValidity("");
      input.value = "";
      setUploading(false);
    }
  }

  return (
    <fieldset className="space-y-2">
      <legend>{label} <span className="muted text-sm">({hint})</span></legend>
      <input type="hidden" name={name} value={url} />
      {url && (
        <div className="flex flex-wrap items-center gap-3">
          <img src={url} alt={`Xem trước ${label}`} className="max-h-32 max-w-60 rounded-[min(var(--radius),14px)] border border-(--line)" />
          <button type="button" className="chip chip-danger" disabled={uploading} onClick={() => setUrl("")}>Gỡ bỏ</button>
        </div>
      )}
      <input type="file" accept={types.join()} aria-label={`Tải lên ${label}`} className="muted block w-full text-sm file:mr-3 file:cursor-pointer file:rounded-(--radius-pill) file:border-[1.5px] file:border-(--line) file:bg-(--surface) file:px-4 file:py-2 file:font-semibold file:text-(--ink)" onChange={(e) => pick(e.currentTarget)} />
      <p role="status" className="muted text-sm empty:hidden">{uploading ? "Đang tải ảnh lên" : url !== saved ? "Chưa lưu. Hãy bấm Lưu cài đặt." : ""}</p>
      <p role="alert" className="chip-danger text-sm empty:hidden">{error}</p>
    </fieldset>
  );
}
