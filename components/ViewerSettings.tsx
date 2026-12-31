"use client";
import { useRef } from "react";
import { LuPalette, LuX } from "react-icons/lu";
import { usePrefs } from "@/components/usePrefs";
import { PALETTE_NAMES, PALETTES, SIZES, type Prefs } from "@/lib/prefs";
import { OPTIONS, type Theme } from "@/lib/theme";

function Choice<T extends string>({ legend, options, value, onPick }: {
  legend: string; options: [T, React.ReactNode][]; value: T; onPick: (v: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-bold">{legend}</legend>
      <div className="choices">
        {options.map(([v, label]) => (
          <button key={v} type="button" className="choice" aria-pressed={v === value} onClick={() => onPick(v)}>{label}</button>
        ))}
      </div>
    </fieldset>
  );
}

// "" means "whatever the site uses".
const withSite = (options: Record<string, string>): [string, React.ReactNode][] => [["", "Mặc định"], ...Object.entries(options)];

export default function ViewerSettings({ site, initial }: { site: Theme; initial: Prefs }) {
  const [prefs, save] = usePrefs(site, initial);
  const dialog = useRef<HTMLDialogElement>(null);
  const pick = (key: keyof Prefs) => (v: string) => save({ ...prefs, [key]: v || undefined });

  return (
    <>
      <button type="button" className="icon-btn" aria-label="Tùy chỉnh giao diện" title="Tùy chỉnh giao diện" onClick={() => dialog.current?.showModal()}>
        <LuPalette aria-hidden />
      </button>
      <dialog ref={dialog} className="drawer" aria-label="Giao diện của bạn" onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <div className="space-y-5 p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-2xl font-extrabold">Giao diện của bạn</h2>
              <p className="muted text-sm">Chỉ áp dụng trên trình duyệt này.</p>
            </div>
            <button type="button" className="icon-btn" aria-label="Đóng" onClick={() => dialog.current?.close()}><LuX aria-hidden /></button>
          </div>
          <Choice legend="Sáng hoặc tối" value={prefs.mode ?? ""} onPick={pick("mode")} options={withSite(OPTIONS.mode)} />
          <Choice legend="Danh sách chủ đề" value={prefs.layout ?? ""} onPick={pick("layout")} options={withSite(OPTIONS.layout)} />
          <Choice legend="Bảng màu" value={prefs.palette ?? ""} onPick={pick("palette")} options={[
            ["", "Mặc định"],
            ...Object.entries(PALETTES).map(([key, [a, b]]): [string, React.ReactNode] => [key, <>
              <span aria-hidden className="swatch" style={{ background: `linear-gradient(135deg, ${a} 55%, ${b} 55%)` }} />{PALETTE_NAMES[key]}
            </>]),
          ]} />
          <Choice legend="Cỡ chữ" value={prefs.size ?? "m"} onPick={pick("size")} options={Object.entries(SIZES)} />
          {site.motion && (
            <label className="flex items-center gap-2 font-semibold">
              <input type="checkbox" checked={!!prefs.still} onChange={(e) => save({ ...prefs, still: e.target.checked || undefined })} />
              Giảm chuyển động
            </label>
          )}
          <button type="button" className="chip" onClick={() => save({})}>Đặt lại theo diễn đàn</button>
        </div>
      </dialog>
    </>
  );
}
