import { redirect } from "next/navigation";
import ActionForm from "@/components/ActionForm";
import { createThread } from "@/app/actions";
import { getUser, CATEGORIES } from "@/lib/server";

export default async function NewThread() {
  if (!(await getUser())) redirect("/login");
  return (
    <>
      <h1 className="mb-6 text-3xl font-bold">New thread</h1>
      <ActionForm action={createThread} label="Post thread">
        <input name="title" required maxLength={120} placeholder="Title" className="field" />
        <select name="category" aria-label="Category" className="field">
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <textarea name="body" required rows={8} maxLength={10000} placeholder="Message" className="field" />
        <label className="block">Image (optional, up to 3 MB)
          <input name="image" type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="field" />
        </label>
      </ActionForm>
    </>
  );
}
