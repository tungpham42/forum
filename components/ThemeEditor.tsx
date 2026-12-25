"use client";
import { useState, useTransition } from "react";
import { saveTheme } from "@/app/admin/actions";
import ThreadCard from "@/components/ThreadCard";
import { DEFAULT_THEME, fontHref, normalizeTheme, OPTIONS, PRESETS, themeProps, type Theme } from "@/lib/theme";

const LABELS: Record<keyof typeof OPTIONS, string> = {
  layout: "Thread list", cards: "Card style", corners: "Corners", background: "Page background", font: "Typeface", mode: "Light or dark",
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
          setError("The appearance didn’t save. Try again.");
        }
      });
    }}>
      {fonts && <link rel="stylesheet" href={fonts} precedence="default" />}
      <div className="card space-y-4 p-4 sm:p-5">
        <fieldset>
          <legend className="mb-2 font-bold">Start from a preset</legend>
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
          <label>Main color<input type="color" name="accent" value={theme.accent} onChange={(e) => set("accent", e.target.value)} className="field" /></label>
          <label>Second color<input type="color" name="accent2" value={theme.accent2} onChange={(e) => set("accent2", e.target.value)} className="field" /></label>
          {(Object.keys(LABELS) as (keyof typeof OPTIONS)[]).map((key) => (
            <label key={key} className="min-w-0">{LABELS[key]}
              <select name={key} value={theme[key]} onChange={(e) => set(key, e.target.value as never)} className="field">
                {Object.entries(OPTIONS[key]).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
          ))}
        </div>
        <label className="flex gap-2"><input type="checkbox" name="motion" checked={theme.motion} onChange={(e) => set("motion", e.target.checked)} />Animate the banner and cards</label>
        <label className="flex gap-2"><input type="checkbox" name="hero" checked={theme.hero} onChange={(e) => set("hero", e.target.checked)} />Show the banner on the home page</label>
        <label className="block">Banner headline<input name="heroTitle" value={theme.heroTitle} onChange={(e) => set("heroTitle", e.target.value)} maxLength={60} className="field" /></label>
        <label className="block">Banner text<textarea name="heroText" value={theme.heroText} onChange={(e) => set("heroText", e.target.value)} maxLength={160} rows={2} className="field" /></label>
        <p role="alert" className="chip-danger text-sm empty:hidden">{error}</p>
        <div className="flex flex-wrap items-center gap-2">
          <button className="btn" disabled={pending || !changed}>{pending ? "Saving" : "Save appearance"}</button>
          <button type="button" className="chip" disabled={!changed} onClick={() => setTheme(stored)}>Undo changes</button>
          <button type="button" className="chip" onClick={() => setTheme(DEFAULT_THEME)}>Reset to default</button>
          <span role="status" className="muted text-sm">{changed ? "Not saved yet" : "Saved"}</span>
        </div>
      </div>

      <section aria-label="Preview" className="lg:sticky lg:top-20">
        <div {...themeProps(shown)} inert className="backdrop overflow-hidden rounded-xl border border-(--line) p-3">
          {shown.hero && (
            <div className="hero !mb-3 !p-6">
              <h2 className="!text-4xl !font-extrabold">{shown.heroTitle}</h2>
              {shown.heroText && <p className="!text-base">{shown.heroText}</p>}
              <a>Start a thread</a>
            </div>
          )}
          <div className="mb-3 flex flex-wrap gap-2">
            <span className="chip" aria-current="page">All</span>
            <span className="chip">General</span>
            <span className="chip">Help</span>
          </div>
          <ul className="threads">
            <ThreadCard href="#" thread={{ title: `Welcome to ${title}`, body: "Introduce yourself and tell us what brought you here.", authorName: "Linh", category: "General", replyCount: 12, pinned: true }} />
            <ThreadCard href="#" thread={{ title: "How do I add a photo to my post?", body: "I tried from my phone and want to check I did it right.", authorName: "Minh", category: "Help", replyCount: 3 }} />
          </ul>
        </div>
      </section>
    </form>
  );
}
