"use client";
import { useState, useTransition } from "react";
import { saveTheme } from "@/app/quan-tri/actions";
import ThreadCard from "@/components/ThreadCard";
import { DEFAULT_THEME, fontHref, normalizeTheme, OPTIONS, PRESETS, themeProps, type Theme } from "@/lib/theme";

const LABELS: Record<keyof typeof OPTIONS, string> = {
  layout: "Danh sách chủ đề", cards: "Kiểu thẻ", corners: "Góc", background: "Nền trang", font: "Phông chữ", mode: "Sáng hoặc tối",
};

export default function ThemeEditor({ saved, title }: { saved: Theme; title: string }) {
  const [theme, setTheme] = useState(saved);
  const [stored, setStored] = useState(saved);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const changed = JSON.stringify(theme) !== JSON.stringify(stored);
  const set = <K extends keyof Theme>(key: K, value: Theme[K]) => setTheme((t) => ({ ...t, [key]: value }));
  const fonts = fontHref(...(Object.keys(OPTIONS.font) as Theme["font"][])); // all up front, so switching is instant
  const shown = normalizeTheme(theme); // fills in an emptied headline, as saving would

  return (
    <form className="grid items-start gap-5 lg:grid-cols-2" onSubmit={(e) => {
      e.preventDefault();
      const data = new FormData(e.currentTarget);
      setError("");
      start(async () => {
        try {
          await saveTheme(data);
          setTheme(shown);
          setStored(shown);
        } catch {
          setError("Không lưu được giao diện. Vui lòng thử lại.");
        }
      });
    }}>
      {fonts && <link rel="stylesheet" href={fonts} precedence="default" />}
      <div className="card space-y-4 p-4 sm:p-5">
        <fieldset>
          <legend className="mb-2 font-bold">Bắt đầu từ mẫu có sẵn</legend>
          <div className="flex flex-wrap gap-2">
            {Object.entries(PRESETS).map(([name, preset]) => (
              <button key={name} type="button" className="chip" onClick={() => setTheme((t) => ({ ...t, mode: "auto", ...preset }))}>
                <span aria-hidden className="size-4 rounded-full" style={{ background: `linear-gradient(135deg, ${preset.accent}, ${preset.accent2})` }} />
                {name}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="grid grid-cols-2 gap-3">
          <label>Màu chính<input type="color" name="accent" value={theme.accent} onChange={(e) => set("accent", e.target.value)} className="field" /></label>
          <label>Màu phụ<input type="color" name="accent2" value={theme.accent2} onChange={(e) => set("accent2", e.target.value)} className="field" /></label>
          {(Object.keys(LABELS) as (keyof typeof OPTIONS)[]).map((key) => (
            <label key={key} className="min-w-0">{LABELS[key]}
              <select name={key} value={theme[key]} onChange={(e) => set(key, e.target.value as never)} className="field">
                {Object.entries(OPTIONS[key]).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
          ))}
        </div>
        <label className="flex gap-2"><input type="checkbox" name="motion" checked={theme.motion} onChange={(e) => set("motion", e.target.checked)} />Hiệu ứng chuyển động cho biểu ngữ và thẻ</label>
        <label className="flex gap-2"><input type="checkbox" name="hero" checked={theme.hero} onChange={(e) => set("hero", e.target.checked)} />Hiện biểu ngữ trên trang chủ</label>
        <label className="block">Tiêu đề biểu ngữ<input name="heroTitle" value={theme.heroTitle} onChange={(e) => set("heroTitle", e.target.value)} maxLength={60} className="field" /></label>
        <label className="block">Nội dung biểu ngữ<textarea name="heroText" value={theme.heroText} onChange={(e) => set("heroText", e.target.value)} maxLength={160} rows={2} className="field" /></label>
        <p role="alert" className="chip-danger text-sm empty:hidden">{error}</p>
        <div className="flex flex-wrap items-center gap-2">
          <button className="btn" disabled={pending || !changed}>{pending ? "Đang lưu" : "Lưu giao diện"}</button>
          <button type="button" className="chip" disabled={!changed} onClick={() => setTheme(stored)}>Hoàn tác thay đổi</button>
          <button type="button" className="chip" onClick={() => setTheme(DEFAULT_THEME)}>Khôi phục mặc định</button>
          <span role="status" className="muted text-sm">{changed ? "Chưa lưu" : "Đã lưu"}</span>
        </div>
      </div>

      <section aria-label="Xem trước" className="lg:sticky lg:top-20">
        <div {...themeProps(shown)} inert className="backdrop overflow-hidden rounded-xl border border-(--line) p-3">
          {shown.hero && (
            <div className="hero !mb-3 !p-6">
              <h2 className="!text-4xl !font-extrabold">{shown.heroTitle}</h2>
              {shown.heroText && <p className="!text-base">{shown.heroText}</p>}
              <a>Tạo chủ đề</a>
            </div>
          )}
          <div className="mb-3 flex flex-wrap gap-2">
            <span className="chip" aria-current="page">Tất cả</span>
            <span className="chip">Chung</span>
            <span className="chip">Hỏi đáp</span>
          </div>
          <ul className="threads">
            <ThreadCard href="#" thread={{ title: `Chào mừng đến với ${title}`, body: "Hãy giới thiệu bản thân và cho chúng tôi biết điều gì đưa bạn đến đây.", authorName: "Linh", category: "Chung", replyCount: 12, pinned: true }} />
            <ThreadCard href="#" thread={{ title: "Làm sao để thêm ảnh vào bài viết?", body: "Mình đã thử trên điện thoại và muốn kiểm tra xem đã làm đúng chưa.", authorName: "Minh", category: "Hỏi đáp", replyCount: 3 }} />
          </ul>
        </div>
      </section>
    </form>
  );
}
