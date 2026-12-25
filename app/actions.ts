"use server";
import { FieldValue } from "firebase-admin/firestore";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { CATEGORIES } from "@/lib/categories";
import { db } from "@/lib/firebase-admin";
import { getUser } from "@/lib/session";

export type State = { error?: string; ok?: number };

async function readPost(form: FormData) {
  const user = await getUser();
  if (!user) return { error: "Sign in to post." };
  const body = String(form.get("body") ?? "").trim();
  const imageUrl = String(form.get("imageUrl") ?? "");
  if (!body || body.length > 10000) return { error: "Write between 1 and 10,000 characters." };
  const prefix = `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/`;
  if (imageUrl && !imageUrl.startsWith(prefix)) return { error: "That image isn’t allowed." };
  return {
    post: { body, imageUrl, authorId: user.uid, authorName: user.name, createdAt: FieldValue.serverTimestamp() },
  };
}

export async function createThread(_: State, form: FormData): Promise<State> {
  const { post, error } = await readPost(form);
  if (!post) return { error };
  const title = String(form.get("title") ?? "").trim();
  const category = String(form.get("category"));
  if (!title || title.length > 120) return { error: "Add a title of up to 120 characters." };
  if (!(CATEGORIES as readonly string[]).includes(category)) return { error: "Pick a category." };
  const ref = await db().collection("threads").add({
    ...post, title, category, replyCount: 0, lastActivityAt: FieldValue.serverTimestamp(),
  });
  revalidatePath("/");
  redirect(`/t/${ref.id}`);
}

export async function createReply(threadId: string, _: State, form: FormData): Promise<State> {
  const { post, error } = await readPost(form);
  if (!post) return { error };
  const thread = db().collection("threads").doc(threadId);
  const batch = db().batch();
  batch.create(thread.collection("replies").doc(), post);
  // update() fails if the thread no longer exists, so the whole batch is rejected
  batch.update(thread, { replyCount: FieldValue.increment(1), lastActivityAt: FieldValue.serverTimestamp() });
  await batch.commit();
  revalidatePath(`/t/${threadId}`);
  return { ok: Date.now() };
}

export async function deletePost(threadId: string, replyId: string | null) {
  const user = await getUser();
  if (!user) return;
  const thread = db().collection("threads").doc(threadId);
  const target = replyId ? thread.collection("replies").doc(replyId) : thread;
  if ((await target.get()).data()?.authorId !== user.uid) return;
  if (replyId) {
    const batch = db().batch();
    batch.delete(target, { exists: true });
    batch.update(thread, { replyCount: FieldValue.increment(-1) });
    await batch.commit();
    revalidatePath(`/t/${threadId}`);
  } else {
    await db().recursiveDelete(thread);
    revalidatePath("/");
    redirect("/");
  }
}
