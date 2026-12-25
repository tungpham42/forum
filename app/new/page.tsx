import { redirect } from "next/navigation";
import { createThread } from "@/app/actions";
import PostForm from "@/components/PostForm";
import { getUser } from "@/lib/session";
import { getSettings } from "@/lib/settings";

export default async function NewThread() {
  if (!(await getUser())) redirect("/login");
  const { categories } = await getSettings();
  return <><h1 className="mb-4 text-4xl font-bold">New thread</h1><PostForm action={createThread} categories={categories} /></>;
}
