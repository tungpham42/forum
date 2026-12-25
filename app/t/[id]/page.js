import Link from "next/link";
import { notFound } from "next/navigation";
import ActionForm from "@/components/ActionForm";
import { createReply, deleteReply, deleteThread } from "@/app/actions";
import { db, getUser, canDelete, formatDate } from "@/lib/server";

function Post({ post, user, remove }) {
  return (
    <article className="bg-card p-4 break-words">
      <p className="text-sm opacity-70">{post.authorName}, {formatDate(post.createdAt)}</p>
      <p className="mt-2 whitespace-pre-wrap">{post.body}</p>
      {post.image && <img src={post.image.url} alt="Attached to this thread" className="mt-4 max-h-96 max-w-full rounded" />}
      {canDelete(user, post) && (
        <form action={remove}><button className="mt-3 text-sm text-danger underline">Delete</button></form>
      )}
    </article>
  );
}

export default async function Thread({ params }) {
  const { id } = await params;
  const ref = db.collection("threads").doc(id);
  const [user, snap, replies] = await Promise.all([
    getUser(), ref.get(), ref.collection("replies").orderBy("createdAt").limit(200).get(),
  ]);
  if (!snap.exists) notFound();
  const thread = snap.data();
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold break-words">{thread.title}</h1>
      <Post post={thread} user={user} remove={deleteThread.bind(null, id)} />
      <h2 className="pt-4 text-xl font-semibold">Replies ({thread.replyCount})</h2>
      {replies.docs.map((d) => (
        <Post key={d.id} post={d.data()} user={user} remove={deleteReply.bind(null, id, d.id)} />
      ))}
      {user ? (
        <ActionForm action={createReply.bind(null, id)} label="Post reply">
          <textarea name="body" aria-label="Reply" required rows={4} maxLength={5000} placeholder="Write a reply" className="field" />
        </ActionForm>
      ) : <p><Link href="/login" className="underline">Log in</Link> to reply.</p>}
    </div>
  );
}
