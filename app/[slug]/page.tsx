import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";
import { LuLock, LuMessageSquare } from "react-icons/lu";
import Post from "./Post";
import { createReply, deletePost, reportPost } from "@/app/actions";
import CopyLink from "@/components/CopyLink";
import PostForm from "@/components/PostForm";
import ThreadList from "@/components/ThreadList";
import { categoryLabel, parentOf } from "@/lib/categories";
import { hue } from "@/lib/look";
import { db } from "@/lib/firebase-admin";
import { getUser } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { categoryPath, categorySlug, claimSlug, isThreadSlug, slugRef, threadPath } from "@/lib/slug";

export const dynamic = "force-dynamic";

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
  const actions = (authorId: string, replyId: string | null) => ({
    onReport: user && user.uid !== authorId ? reportPost.bind(null, id, replyId) : undefined,
    onDelete: user?.isStaff || user?.uid === authorId ? deletePost.bind(null, id, replyId) : undefined,
  });
  const parent = parentOf(t.category);
  return (
    <div className="mx-auto max-w-3xl">
      <nav aria-label="Vị trí" className="mb-3 flex flex-wrap items-center gap-2 text-sm">
        <Link href="/" className="link">Trang chủ</Link>
        <span aria-hidden className="muted">›</span>
        <Link href={categoryPath(t.category)} className="tag" style={hue(parent ?? t.category)}>{categoryLabel(t.category)}</Link>
        {t.locked && <span className="badge"><LuLock aria-hidden />Đã khóa</span>}
      </nav>
      <h1 className="mb-4 text-3xl font-extrabold break-words sm:text-5xl">{t.title}</h1>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {!t.locked && <a href="#tra-loi" className="btn"><LuMessageSquare aria-hidden />Trả lời</a>}
        <CopyLink />
      </div>
      <Post p={t} {...actions(t.authorId, null)} />
      {!!replies.docs.length && <h2 className="mb-3 mt-8 text-xl font-extrabold">{t.replyCount} trả lời</h2>}
      {replies.docs.map((d, i) => <Post key={d.id} p={d.data()} number={i + 1} byOwner={d.data().authorId === t.authorId} {...actions(d.data().authorId, d.id)} />)}
      <div id="tra-loi" className="mt-8">
        {t.locked ? <p className="card p-4">Chủ đề này đã bị khóa.</p>
          : user ? <><h2 className="mb-3 text-xl font-extrabold">Viết trả lời</h2><PostForm action={createReply.bind(null, id)} /></>
          : <div className="card p-6 text-center"><p className="mb-3 font-semibold">Muốn góp chuyện? Đăng nhập để trả lời.</p><Link href="/dang-nhap" className="btn">Đăng nhập để trả lời</Link></div>}
      </div>
    </div>
  );
}
