import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";
import type { DocumentData } from "firebase-admin/firestore";
import { createReply, deletePost, reportPost } from "@/app/actions";
import PostForm from "@/components/PostForm";
import ThreadList from "@/components/ThreadList";
import { db } from "@/lib/firebase-admin";
import { getUser } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { claimSlug, slugRef, threadPath } from "@/lib/slug";

export const dynamic = "force-dynamic";

function Post({ p, onDelete, onReport }: { p: DocumentData; onDelete?: () => Promise<void>; onReport?: () => Promise<void> }) {
  return (
    <article className="border-b border-current/20 py-4">
      <p className="text-sm"><b>{p.authorName}</b> <span className="opacity-70">{p.createdAt?.toDate().toISOString().slice(0, 16).replace("T", " ")} UTC</span></p>
      <p className="mt-2 whitespace-pre-wrap break-words">{p.body}</p>
      {p.imageUrl && <img src={p.imageUrl} alt={`Image from ${p.authorName}`} className="mt-3 max-h-96 max-w-full" />}
      {onDelete && <form action={onDelete}><button className="mt-2 text-sm text-red-600">Delete</button></form>}
      {onReport && <form action={onReport}><button className="mt-2 text-sm opacity-70">Report</button></form>}
    </article>
  );
}

type Props = { params: Promise<{ slug: string }> };

// A root path is a category, a thread slug, or the ID of a thread (old links).
const resolve = cache(async (param: string) => {
  const slug = decodeURIComponent(param);
  const { categories } = await getSettings();
  if (categories.includes(slug)) return { category: slug };
  if (slug.includes("/") || /^(\.\.?|__.*__)$/.test(slug)) notFound();
  const id: string = (await slugRef(slug).get()).data()?.threadId ?? slug;
  const ref = db().collection("threads").doc(id);
  const thread = await ref.get();
  const t = thread.data();
  if (!t) notFound();
  if (t.slug !== slug) {
    // threads posted before slugs existed get one on their first visit
    const current = t.slug ?? (await claimSlug(ref, t.title, categories, (tx, s) => tx.update(ref, { slug: s })));
    permanentRedirect(threadPath(id, current));
  }
  return { id, ref, t };
});

export async function generateMetadata({ params }: Props) {
  const { category, t } = await resolve((await params).slug);
  const { title } = await getSettings();
  return t
    ? { title: `${t.title} | ${title} forum`, description: String(t.body).slice(0, 160) }
    : { title: `${category} | ${title} forum` };
}

export default async function Page({ params }: Props) {
  const { category, id, ref, t } = await resolve((await params).slug);
  if (!t) return <ThreadList category={category} />;
  const [replies, user] = await Promise.all([ref.collection("replies").orderBy("createdAt").limit(200).get(), getUser()]);
  return (
    <>
      <h1 className="text-3xl font-bold break-words">{t.title}</h1>
      <Post p={t} onReport={user && user.uid !== t.authorId ? reportPost.bind(null, id, null) : undefined} onDelete={user?.isStaff || user?.uid === t.authorId ? deletePost.bind(null, id, null) : undefined} />
      {replies.docs.map((d) => <Post key={d.id} p={d.data()} onReport={user && user.uid !== d.data().authorId ? reportPost.bind(null, id, d.id) : undefined} onDelete={user?.isStaff || user?.uid === d.data().authorId ? deletePost.bind(null, id, d.id) : undefined} />)}
      <div className="mt-6">
        {t.locked ? <p>This thread is locked.</p> : user ? <PostForm action={createReply.bind(null, id)} /> : <Link href="/login" className="underline">Sign in to reply</Link>}
      </div>
    </>
  );
}
