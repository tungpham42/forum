"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { LuMonitor, LuSmartphone } from "react-icons/lu";
import { saveTheme } from "@/app/quan-tri/actions";
import ThreadCard from "@/components/ThreadCard";
import { initial } from "@/lib/look";
import { applyPrefs, parsePrefs, PREFS_COOKIE } from "@/lib/prefs";
import { DEFAULT_THEME, fontHref, normalizeTheme, OPTIONS, PRESETS, themeProps, type Theme } from "@/lib/theme";

type Key = keyof typeof OPTIONS;

function paint(theme: Theme) {
  const { style, ...attributes } = themeProps(theme);
  for (const [name, value] of Object.entries(attributes)) document.documentElement.setAttribute(name, value);
  for (const [name, value] of Object.entries(style)) document.documentElement.style.setProperty(name, String(value));
}

const GROUPS: [string, [Key, string][]][] = [
  ["Bố cục", [["header", "Thanh đầu trang"], ["banner", "Kiểu biểu ngữ"], ["sidebar", "Cột bên lề"], ["cats", "Chuyên mục"], ["layout", "Danh sách chủ đề"]]],
  ["Phong cách", [["mode", "Sáng hoặc tối"], ["font", "Phông chữ"], ["background", "Nền trang"], ["cards", "Kiểu thẻ"], ["corners", "Góc"]]],
];

export default function ThemeEditor({ saved, title }: { saved: Theme; title: string }) {
  const [theme, setTheme] = useState(saved);
  const [stored, setStored] = useState(saved);
  const [error, setError] = useState("");
  const [phone, setPhone] = useState(false);
  const [pending, start] = useTransition();
  const changed = JSON.stringify(theme) !== JSON.stringify(stored);
  const set = <K extends keyof Theme>(key: K, value: Theme[K]) => setTheme((t) => ({ ...t, [key]: value }));
  const fonts = fontHref(...(Object.keys(OPTIONS.font) as Theme["font"][])); // all up front, so switching is instant
  const shown = normalizeTheme(theme); // fills in an emptied headline, as saving would

  // The whole page tries the choices on (so the saved look can't bleed into the preview),
  // then returns to the saved theme, with this reader's own preferences, on leaving.
  const savedRef = useRef(stored);
  savedRef.current = stored;
  useEffect(() => paint(shown), [JSON.stringify(shown)]);
  useEffect(() => () => {
    const cookie = document.cookie.split("; ").find((c) => c.startsWith(`${PREFS_COOKIE}=`));
    paint(applyPrefs(savedRef.current, parsePrefs(cookie?.slice(PREFS_COOKIE.length + 1))));
  }, []);

  return (
    <form className="grid items-start gap-5 xl:grid-cols-2" onSubmit={(e) => {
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
      <div className="card min-w-0 space-y-6 p-4 sm:p-5">
        <fieldset>
          <legend className="mb-2 text-lg font-bold">Bắt đầu từ mẫu có sẵn</legend>
          <div className="choices">
            {Object.entries(PRESETS).map(([name, preset]) => (
              <button key={name} type="button" className="choice" onClick={() => setTheme((t) => ({ ...t, ...preset }))}>
                <span aria-hidden className="swatch" style={{ background: `linear-gradient(135deg, ${preset.accent} 55%, ${preset.accent2} 55%)` }} />
                {name}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="grid grid-cols-2 gap-3">
          <label className="font-bold">Màu chính<input type="color" name="accent" value={theme.accent} onChange={(e) => set("accent", e.target.value)} className="field mt-1" /></label>
          <label className="font-bold">Màu phụ<input type="color" name="accent2" value={theme.accent2} onChange={(e) => set("accent2", e.target.value)} className="field mt-1" /></label>
        </div>
        {GROUPS.map(([group, keys]) => (
          <div key={group} className="space-y-4">
            <h2 className="border-b border-(--line) pb-1 text-lg font-bold">{group}</h2>
            {keys.map(([key, label]) => (
              <fieldset key={key}>
                <legend className="mb-1.5 text-sm font-bold">{label}</legend>
                <div className="choices">
                  {Object.entries(OPTIONS[key]).map(([value, text]) => (
                    <label key={value} className="choice">
                      <input type="radio" name={key} value={value} checked={theme[key] === value} onChange={() => set(key, value as never)} />
                      {text}
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
        ))}
        <div className="space-y-3">
          <h2 className="border-b border-(--line) pb-1 text-lg font-bold">Trang chủ</h2>
          <label className="flex gap-2"><input type="checkbox" name="hero" checked={theme.hero} onChange={(e) => set("hero", e.target.checked)} />Hiện biểu ngữ trên trang chủ</label>
          <label className="flex gap-2"><input type="checkbox" name="motion" checked={theme.motion} onChange={(e) => set("motion", e.target.checked)} />Hiệu ứng chuyển động cho biểu ngữ và thẻ</label>
          <label className="block">Tiêu đề biểu ngữ<input name="heroTitle" value={theme.heroTitle} onChange={(e) => set("heroTitle", e.target.value)} maxLength={60} className="field" /></label>
          <label className="block">Nội dung biểu ngữ<textarea name="heroText" value={theme.heroText} onChange={(e) => set("heroText", e.target.value)} maxLength={160} rows={2} className="field" /></label>
        </div>
        <div className="sticky bottom-[calc(4.6rem+env(safe-area-inset-bottom,0px))] z-10 -mx-4 -mb-4 space-y-2 border-t border-(--line) bg-(--surface) p-4 sm:-mx-5 sm:-mb-5 md:bottom-0">
          <p role="alert" className="chip-danger text-sm empty:hidden">{error}</p>
          <div className="flex flex-wrap items-center gap-2">
            <button className="btn" disabled={pending || !changed}>{pending ? "Đang lưu" : "Lưu giao diện"}</button>
            <button type="button" className="chip" disabled={!changed} onClick={() => setTheme(stored)}>Hoàn tác thay đổi</button>
            <button type="button" className="chip" onClick={() => setTheme(DEFAULT_THEME)}>Khôi phục mặc định</button>
            <span role="status" className="muted text-sm">{changed ? "Chưa lưu" : "Đã lưu"}</span>
          </div>
        </div>
      </div>

      <section aria-label="Xem trước" className="min-w-0 xl:sticky xl:top-20">
        <div className="segmented mb-2" role="group" aria-label="Khổ xem trước">
          <button type="button" aria-pressed={!phone} onClick={() => setPhone(false)}><LuMonitor aria-hidden />Rộng</button>
          <button type="button" aria-pressed={phone} onClick={() => setPhone(true)}><LuSmartphone aria-hidden />Điện thoại</button>
        </div>
        <div {...themeProps(shown)} inert className={`backdrop mx-auto max-h-[75dvh] overflow-hidden rounded-xl border border-(--line) ${phone ? "max-w-[22rem]" : ""}`}>
          <div className="site-header !static">
            <div className="header-bar flex items-center gap-2 px-3 py-2">
              <span className="logo"><span>{initial(title)}</span></span>
              <b className="mr-auto truncate font-(family-name:--font-display)">{title}</b>
              <span className="btn">Đăng nhập</span>
            </div>
          </div>
          <div className="p-3">
            {shown.hero && (
              <div className="hero-wrap"><div className="hero !mb-3 !px-5 !pt-5">
                <div className="hero-main">
                  <h2 className="!text-4xl">{shown.heroTitle}</h2>
                  {shown.heroText && <p className="!text-base">{shown.heroText}</p>}
                  <div className="hero-actions"><a>Tạo chủ đề</a></div>
                </div>
              </div></div>
            )}
            <div className="cat-directory !mb-3">
              <div className="cat-card card" style={{ "--hue": 255 } as React.CSSProperties}>
                <div className="cat-head">
                  <span className="cat-mark">C</span>
                  <span><span className="cat-name">Chung</span><span className="muted block text-sm">12 chủ đề</span></span>
                </div>
                <ul className="cat-subs">
                  <li><span className="cat-sub cat-sub-all">Tất cả<span className="cat-count">12</span></span></li>
                </ul>
              </div>
            </div>
            <ul className="threads">
              <ThreadCard href="#" thread={{ title: `Chào mừng đến với ${title}`, body: "Hãy giới thiệu bản thân và cho chúng tôi biết điều gì đưa bạn đến đây.", authorName: "Linh", category: "Chung", replyCount: 12, pinned: true, ago: "2 giờ trước" }} />
              <ThreadCard href="#" thread={{ title: "Làm sao để thêm ảnh vào bài viết?", body: "Mình đã thử trên điện thoại và muốn kiểm tra xem đã làm đúng chưa.", authorName: "Minh", category: "Hỏi đáp", replyCount: 3, ago: "hôm qua" }} />
            </ul>
          </div>
        </div>
        <p className="muted mt-2 text-sm">Cả trang đang thử giao diện này; rời trang mà không lưu thì giao diện cũ trở lại. Cột bên lề chỉ thấy trên trang chủ và trang chuyên mục.</p>
      </section>
    </form>
  );
}
