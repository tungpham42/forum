"use server";
import { FieldValue } from "firebase-admin/firestore";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/firebase-admin";
import { cleanRichText } from "@/lib/rich-text";
import { getUser } from "@/lib/session";
import { censor, getSettings } from "@/lib/settings";
import { claimSlug, threadPath } from "@/lib/slug";

export type State = { error?: string; ok?: number };

async function readPost(form: FormData) {
  const user = await getUser();
  if (!user) return { error: "Sign in to post." };
  if (user.muted) return { error: "Your account can’t post right now." };
  const { closed, bannedWords } = await getSettings();
  if (closed && !user.isStaff) return { error: "Posting is closed for now." };
  const input = String(form.get("body") ?? "");
  const imageUrl = String(form.get("imageUrl") ?? "");
  // the markup has its own, larger cap, checked before any parsing
  if (input.length > 50000) return { error: "That post is too long." };
  const { body, bodyHtml } = cleanRichText(input, bannedWords);
  if (!body || body.length > 10000) return { error: "Write between 1 and 10,000 characters." };
  const prefix = `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/`;
  if (imageUrl && !imageUrl.startsWith(prefix)) return { error: "That image isn’t allowed." };
  return {
    post: { body, bodyHtml, imageUrl, authorId: user.uid, authorName: user.name, createdAt: FieldValue.serverTimestamp() },
  };
}

export async function createThread(_: State, form: FormData): Promise<State> {
  const { post, error } = await readPost(form);
  if (!post) return { error };
  const settings = await getSettings();
  const title = censor(String(form.get("title") ?? "").trim(), settings.bannedWords);
  const category = String(form.get("category"));
  if (!title || title.length > 120) return { error: "Add a title of up to 120 characters." };
  if (!settings.categories.includes(category)) return { error: "Pick a category." };
  const ref = db().collection("threads").doc();
  const slug = await claimSlug(ref, title, settings.categories, (tx, slug) => tx.create(ref, {
    ...post, title, slug, category, replyCount: 0, lastActivityAt: FieldValue.serverTimestamp(),
  }));
  revalidatePath("/");
  redirect(threadPath(ref.id, slug));
}

export async function createReply(threadId: string, _: State, form: FormData): Promise<State> {
  const { post, error } = await readPost(form);
  if (!post) return { error };
  const thread = db().collection("threads").doc(threadId);
  if ((await thread.get()).data()?.locked) return { error: "This thread is locked." };
  const batch = db().batch();
  batch.create(thread.collection("replies").doc(), post);
  // update() fails if the thread no longer exists, so the whole batch is rejected
  batch.update(thread, { replyCount: FieldValue.increment(1), lastActivityAt: FieldValue.serverTimestamp() });
  await batch.commit();
  revalidatePath("/[slug]", "page");
  return { ok: Date.now() };
}

export async function deletePost(threadId: string, replyId: string | null) {
  const user = await getUser();
  if (!user) return;
  const thread = db().collection("threads").doc(threadId);
  const target = replyId ? thread.collection("replies").doc(replyId) : thread;
  const authorId = (await target.get()).data()?.authorId;
  if (!authorId || (authorId !== user.uid && !user.isStaff)) return;
  if (authorId !== user.uid) {
    await db().collection("adminLog").add({
      uid: user.uid, name: user.name, at: FieldValue.serverTimestamp(),
      action: `deleted ${replyId ? "a reply in" : ""} thread ${threadId}`,
    });
  }
  if (replyId) {
    const batch = db().batch();
    batch.delete(target, { exists: true });
    batch.update(thread, { replyCount: FieldValue.increment(-1) });
    await batch.commit();
    revalidatePath("/[slug]", "page");
  } else {
    await db().recursiveDelete(thread);
    revalidatePath("/");
    redirect("/");
  }
}

export async function reportPost(threadId: string, replyId: string | null) {
  const user = await getUser();
  if (!user) return;
  const thread = db().collection("threads").doc(threadId);
  const post = (await (replyId ? thread.collection("replies").doc(replyId) : thread).get()).data();
  if (!post) return;
  // one report per member per post
  await db().collection("reports").doc(`${user.uid}_${replyId ?? threadId}`).set({
    threadId, replyId, reporter: user.name, authorName: post.authorName,
    excerpt: String(post.body).slice(0, 300), at: FieldValue.serverTimestamp(),
  });
}
