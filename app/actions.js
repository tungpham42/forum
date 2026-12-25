"use server";
import { v2 as cloudinary } from "cloudinary";
import { FieldValue } from "firebase-admin/firestore";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db, getUser, canDelete, CATEGORIES } from "@/lib/server";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const text = (form, key) => String(form.get(key) ?? "").trim();

async function upload(file) {
  const data = Buffer.from(await file.arrayBuffer()).toString("base64");
  const res = await cloudinary.uploader.upload(`data:${file.type};base64,${data}`, {
    folder: "forum", allowed_formats: ["jpg", "png", "webp", "gif"],
  });
  return { url: res.secure_url, publicId: res.public_id };
}

export async function createThread(_, form) {
  const user = await getUser();
  if (!user) return { error: "Log in to post." };
  const title = text(form, "title"), body = text(form, "body"), category = text(form, "category");
  if (!title || title.length > 120) return { error: "Add a title of up to 120 characters." };
  if (!body || body.length > 10000) return { error: "Add a message of up to 10,000 characters." };
  if (!CATEGORIES.includes(category)) return { error: "Choose a category." };
  const file = form.get("image");
  let image = null;
  if (file?.size) {
    if (!file.type.startsWith("image/") || file.size > 3 * 1024 * 1024)
      return { error: "Choose an image under 3 MB." };
    try { image = await upload(file); }
    catch { return { error: "The image didn’t upload. Try again." }; }
  }
  const ref = await db.collection("threads").add({
    title, body, category, image, replyCount: 0,
    authorId: user.uid, authorName: user.name, createdAt: FieldValue.serverTimestamp(),
  });
  revalidatePath("/");
  redirect(`/t/${ref.id}`);
}

export async function createReply(threadId, _, form) {
  const user = await getUser();
  if (!user) return { error: "Log in to reply." };
  const body = text(form, "body");
  if (!body || body.length > 5000) return { error: "Write a reply of up to 5,000 characters." };
  const thread = db.collection("threads").doc(threadId);
  const batch = db.batch();
  batch.update(thread, { replyCount: FieldValue.increment(1) });
  batch.create(thread.collection("replies").doc(), {
    body, authorId: user.uid, authorName: user.name, createdAt: FieldValue.serverTimestamp(),
  });
  try { await batch.commit(); }
  catch { return { error: "Your reply wasn’t posted. Try again." }; }
  revalidatePath(`/t/${threadId}`);
  return { ok: Date.now() };
}

export async function deleteThread(threadId) {
  const ref = db.collection("threads").doc(threadId);
  const [user, snap] = await Promise.all([getUser(), ref.get()]);
  if (!snap.exists || !canDelete(user, snap.data())) throw new Error("Not allowed");
  const { image } = snap.data();
  await db.recursiveDelete(ref);
  if (image) await cloudinary.uploader.destroy(image.publicId);
  revalidatePath("/");
  redirect("/");
}

export async function deleteReply(threadId, replyId) {
  const thread = db.collection("threads").doc(threadId);
  const ref = thread.collection("replies").doc(replyId);
  const user = await getUser();
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists || !canDelete(user, snap.data())) throw new Error("Not allowed");
    tx.delete(ref);
    tx.update(thread, { replyCount: FieldValue.increment(-1) });
  });
  revalidatePath(`/t/${threadId}`);
}
