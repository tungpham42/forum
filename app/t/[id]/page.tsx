import Link from "next/link";
import { notFound } from "next/navigation";
import type { DocumentData } from "firebase-admin/firestore";
import { createReply, deletePost, reportPost } from "@/app/actions";
import PostForm from "@/components/PostForm";
import { db } from "@/lib/firebase-admin";
import { getUser } from "@/lib/session";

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

export default async function Thread({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ref = db().collection("threads").doc(id);
  const [thread, replies, user] = await Promise.all([ref.get(), ref.collection("replies").orderBy("createdAt").limit(200).get(), getUser()]);
  const t = thread.data();
  if (!t) notFound();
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
