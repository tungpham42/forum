"use server";
import { FieldValue } from "firebase-admin/firestore";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { APARTMENT_ERROR, parseApartment } from "@/lib/apartment";
import { db } from "@/lib/firebase-admin";
import { cleanRichText } from "@/lib/rich-text";
import { apartmentUser, getUser, startApartmentSession } from "@/lib/session";
import { censor, getSettings } from "@/lib/settings";
import { claimSlug, threadPath } from "@/lib/slug";

export type State = { error?: string; ok?: number };

async function readPost(form: FormData) {
  let user = await getUser();
  // residents give their apartment number with every post, which also signs them in
  if (!user?.isStaff) {
    const number = parseApartment(form.get("apartment"));
    if (!number) return { error: APARTMENT_ERROR };
    await startApartmentSession(number);
    user = await apartmentUser(number);
  }
  if (user.muted) return { error: "Tài khoản của bạn hiện không thể đăng bài." };
  const { closed, bannedWords } = await getSettings();
  if (closed && !user.isStaff) return { error: "Chức năng đăng bài đang tạm đóng." };
  const input = String(form.get("body") ?? "");
  // the markup has its own, larger cap, checked before any parsing
  if (input.length > 50000) return { error: "Bài viết quá dài." };
  const { body, bodyHtml, mediaCount, thumbUrl } = cleanRichText(input, bannedWords);
  // a post can be media with no words
  if ((!body && !mediaCount) || body.length > 10000) return { error: "Hãy viết từ 1 đến 10.000 ký tự, hoặc thêm ảnh, video hay tài liệu." };
  if (mediaCount > 10) return { error: "Mỗi bài viết chỉ được chứa tối đa 10 tệp đính kèm." };
  return {
    post: { body, bodyHtml, thumbUrl, authorId: user.uid, authorName: user.name, createdAt: FieldValue.serverTimestamp() },
  };
}

export async function createThread(_: State, form: FormData): Promise<State> {
  const { post, error } = await readPost(form);
  if (!post) return { error };
  const settings = await getSettings();
  const title = censor(String(form.get("title") ?? "").trim(), settings.bannedWords);
  const category = String(form.get("category"));
  if (!title || title.length > 120) return { error: "Hãy nhập tiêu đề, tối đa 120 ký tự." };
  if (!settings.categories.includes(category)) return { error: "Hãy chọn chuyên mục." };
  const ref = db().collection("threads").doc();
  const slug = await claimSlug(ref, title, settings.categories, (tx, slug) => tx.create(ref, {
    ...post, title, slug, category, replyCount: 0, lastActivityAt: FieldValue.serverTimestamp(),
  }));
  revalidatePath("/");
  redirect(threadPath(ref.id, slug, settings.categories));
}

export async function createReply(threadId: string, _: State, form: FormData): Promise<State> {
  const { post, error } = await readPost(form);
  if (!post) return { error };
  const thread = db().collection("threads").doc(threadId);
  if ((await thread.get()).data()?.locked) return { error: "Chủ đề này đã bị khóa." };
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
      action: `đã xóa ${replyId ? "một trả lời trong " : ""}chủ đề ${threadId}`,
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
    excerpt: String(post.body).slice(0, 300) || "(chỉ có tệp đính kèm)", at: FieldValue.serverTimestamp(),
  });
}
