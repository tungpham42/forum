import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";
import type { DocumentData } from "firebase-admin/firestore";
import { createReply, deletePost, reportPost } from "@/app/actions";
import DocumentPreviews from "@/components/DocumentPreviews";
import PostForm from "@/components/PostForm";
import ThreadList from "@/components/ThreadList";
import { categoryLabel, parentOf } from "@/lib/categories";
import { hue, initial } from "@/lib/look";
import { db } from "@/lib/firebase-admin";
import { getUser } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { categoryPath, categorySlug, claimSlug, isThreadSlug, slugRef, threadPath } from "@/lib/slug";

export const dynamic = "force-dynamic";

function Post({ p, onDelete, onReport }: { p: DocumentData; onDelete?: () => Promise<void>; onReport?: () => Promise<void> }) {
  return (
    <article className="card mb-3 p-4 sm:p-5">
      <header className="flex items-center gap-3">
        <span aria-hidden className="avatar" style={hue(p.authorName)}>{initial(p.authorName)}</span>
        <p className="min-w-0 break-words"><b>{p.authorName}</b><span className="muted block text-sm">{p.createdAt?.toDate().toISOString().slice(0, 16).replace("T", " ")} UTC</span></p>
      </header>
      {/* bodyHtml is sanitized on the server before it is saved; older posts only have plain text */}
      {p.bodyHtml
        ? <DocumentPreviews><div className="rich mt-3" dangerouslySetInnerHTML={{ __html: p.bodyHtml }} /></DocumentPreviews>
        : <p className="mt-3 whitespace-pre-wrap break-words leading-relaxed">{p.body}</p>}
      {/* posts made before media moved into the body */}
      {p.imageUrl && <img src={p.imageUrl} alt={`Ảnh của ${p.authorName}`} className="mt-3 max-h-96 max-w-full rounded-[min(var(--radius),14px)]" />}
      {(onDelete || onReport) && (
        <footer className="mt-3 flex justify-end gap-2">
          {onReport && <form action={onReport}><button className="chip muted">Báo cáo</button></form>}
          {onDelete && <form action={onDelete}><button className="chip chip-danger">Xóa</button></form>}
        </footer>
      )}
    </article>
  );
}

type Props = { params: Promise<{ slug: string }> };

// A root path is a category, a thread slug, or the ID of a thread (old links).
const resolve = cache(async (param: string) => {
  const slug = decodeURIComponent(param);
  const { categories } = await getSettings();
  const category = categories.find((c) => categorySlug(c) === slug);
  if (category) return { category };
  // old category links used the name itself
  if (categories.includes(slug)) permanentRedirect(categoryPath(slug));
  if (slug.includes("/") || /^(\.\.?|__.*__)$/.test(slug)) notFound();
  const id: string = (await slugRef(slug).get()).data()?.threadId ?? slug;
  const ref = db().collection("threads").doc(id);
  const thread = await ref.get();
  const t = thread.data();
  if (!t) notFound();
  if (t.slug !== slug || !isThreadSlug(slug, categories)) {
    // older threads with no slug, or an outdated one, get a new one on their first visit
    const current = await claimSlug(ref, t.title, categories, (tx, s) => tx.update(ref, { slug: s }));
    permanentRedirect(threadPath(id, current, categories));
  }
  return { id, ref, t };
});

export async function generateMetadata({ params }: Props) {
  const { category, t } = await resolve((await params).slug);
  const { title } = await getSettings();
  return t
    ? { title: `${t.title} | Diễn đàn ${title}`, description: String(t.body).slice(0, 160) }
    : { title: `${categoryLabel(category!)} | Diễn đàn ${title}` };
}

export default async function Page({ params }: Props) {
  const { category, id, ref, t } = await resolve((await params).slug);
  if (!t) return <ThreadList category={category} />;
  const [replies, user] = await Promise.all([ref.collection("replies").orderBy("createdAt").limit(200).get(), getUser()]);
  return (
    <>
      <p className="mb-3 flex flex-wrap gap-2 text-sm">
        <Link href={categoryPath(t.category)} className="tag" style={hue(parentOf(t.category) ?? t.category)}>{categoryLabel(t.category)}</Link>
        {t.locked && <span className="font-bold">Đã khóa</span>}
      </p>
      <h1 className="mb-5 text-3xl font-bold break-words sm:text-5xl">{t.title}</h1>
      <Post p={t} onReport={user && user.uid !== t.authorId ? reportPost.bind(null, id, null) : undefined} onDelete={user?.isStaff || user?.uid === t.authorId ? deletePost.bind(null, id, null) : undefined} />
      {!!replies.docs.length && <h2 className="mb-3 mt-7 text-xl font-bold">{t.replyCount} trả lời</h2>}
      {replies.docs.map((d) => <Post key={d.id} p={d.data()} onReport={user && user.uid !== d.data().authorId ? reportPost.bind(null, id, d.id) : undefined} onDelete={user?.isStaff || user?.uid === d.data().authorId ? deletePost.bind(null, id, d.id) : undefined} />)}
      <div className="mt-6">
        {t.locked ? <p className="card p-4">Chủ đề này đã bị khóa.</p> : user ? <PostForm action={createReply.bind(null, id)} /> : <Link href="/dang-nhap" className="btn">Đăng nhập để trả lời</Link>}
      </div>
    </>
  );
}
