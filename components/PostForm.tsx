"use client";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import type { State } from "@/app/actions";
import { signInApartment } from "@/app/dang-nhap/actions";
import ApartmentField from "@/components/ApartmentField";
import CategoryOptions from "@/components/CategoryOptions";
import Editor from "@/components/Editor";

type Action = (state: State, form: FormData) => Promise<State>;

// `apartment` is left out for staff, who post under their own account
type Props = { action: Action; categories?: string[]; apartment?: string };

export default function PostForm({ action, categories, apartment }: Props) {
  const isThread = !!categories;
  const [state, dispatch, pending] = useActionState(action, {});
  const [body, setBody] = useState("");
  const [uploading, setUploading] = useState(false);
  const [title, setTitle] = useState("");
  const [apartmentError, setApartmentError] = useState("");
  const [number, setNumber] = useState(apartment ?? "");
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
      {apartment !== undefined && <div className="font-bold">
        Số căn hộ
        {/* signs in as soon as the number is picked, because uploads need it before the post is sent */}
        <ApartmentField defaultValue={apartment} onChange={async (value) => {
          setNumber(value);
          setApartmentError((await signInApartment(value)) ?? "");
        }} />
        <span className="muted block text-sm font-normal">Chọn số căn hộ trước khi thêm ảnh, video hoặc tài liệu.</span>
        <span role="alert" className="chip-danger block text-sm font-normal empty:hidden">{apartmentError}</span>
      </div>}
      {isThread && <>
        <label className="block font-bold">
          <span className="flex justify-between gap-2">Tiêu đề<span className="muted text-sm font-normal">{title.length}/120</span></span>
          <input name="title" required maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Bạn muốn nói về điều gì?" className="field mt-1 text-lg font-normal" />
        </label>
        <label className="block font-bold">
          Chuyên mục
          <select name="category" className="field mt-1 font-normal">
            <CategoryOptions categories={categories} />
          </select>
        </label>
      </>}
      <Editor onChange={setBody} onUploading={setUploading} resetKey={state.ok} />
      <input type="hidden" name="body" value={body} />
      <p role="alert" className="chip-danger text-sm empty:hidden">{state.error}</p>
      <button disabled={pending || uploading || !body || (apartment !== undefined && !number)} className="btn w-full sm:w-auto">
        {uploading ? "Đang tải tệp lên" : pending ? "Đang đăng" : isThread ? "Đăng chủ đề" : "Gửi trả lời"}
      </button>
    </form>
  );
}
