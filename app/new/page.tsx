import { redirect } from "next/navigation";
import { createThread } from "@/app/actions";
import PostForm from "@/components/PostForm";
import { getUser } from "@/lib/session";

export default async function NewThread() {
  if (!(await getUser())) redirect("/login");
  return <><h1 className="mb-4 text-3xl font-bold">New thread</h1><PostForm action={createThread} isThread /></>;
}
