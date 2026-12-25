import { saveSettings } from "@/app/admin/actions";
import ImageSetting from "@/components/ImageSetting";
import { requireStaff } from "@/lib/session";
import { getSettings } from "@/lib/settings";

export default async function Settings() {
  await requireStaff(true);
  const s = await getSettings();
  return (
    <form key={JSON.stringify(s)} action={saveSettings} className="card space-y-4 p-4 sm:p-5">
      <label className="block">Forum name<input name="title" defaultValue={s.title} maxLength={40} className="field" /></label>
      <label className="block">Site description, shown in search results and link previews<textarea name="description" defaultValue={s.description} maxLength={200} rows={2} className="field" /></label>
      <ImageSetting name="favicon" label="Favicon" hint="PNG, 256×256 or 512×512" saved={s.favicon} types={["image/png"]} sizes={[[256, 256], [512, 512]]} />
      <ImageSetting name="ogImage" label="Open Graph image" hint="PNG or JPG, 1200×630" saved={s.ogImage} types={["image/png", "image/jpeg"]} sizes={[[1200, 630]]} />
      <label className="block">Site notice<textarea name="notice" defaultValue={s.notice} maxLength={500} rows={2} className="field" /></label>
      <label className="block">Censored words, one per line<textarea name="bannedWords" defaultValue={s.bannedWords.join("\n")} rows={5} className="field" /></label>
      <label className="flex gap-2"><input type="checkbox" name="closed" defaultChecked={s.closed} />Close posting (staff can still post)</label>
      <button className="btn">Save settings</button>
    </form>
  );
}
