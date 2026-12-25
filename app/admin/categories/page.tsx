import { manageCategory } from "@/app/admin/actions";
import Confirm from "@/components/Confirm";
import { requireStaff } from "@/lib/session";
import { getSettings } from "@/lib/settings";

export default async function Categories() {
  await requireStaff(true);
  const { categories } = await getSettings();
  return (
    <>
      <p className="muted mb-3 text-sm">Only empty categories can be deleted. Move their threads first. A name is also its URL, so it can’t contain “/” or be All, admin, api, login, new or t, or match a thread’s slug.</p>
      {categories.map((c) => (
        <form key={c} action={manageCategory} className="card mb-2 flex flex-wrap items-center gap-2 p-3">
          <input type="hidden" name="name" value={c} />
          <input name="next" defaultValue={c} maxLength={30} aria-label={`Name of ${c}`} className="field !w-48" />
          <button className="chip" name="op" value="rename">Rename</button>
          <button className="chip" name="op" value="up">Move up</button>
          <Confirm value="delete">Delete</Confirm>
        </form>
      ))}
      <form action={manageCategory} className="mt-4 flex gap-2">
        <input name="next" required maxLength={30} placeholder="New category" aria-label="New category" className="field" />
        <button name="op" value="add" className="btn">Add</button>
      </form>
    </>
  );
}
