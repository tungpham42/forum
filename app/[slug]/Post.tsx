import type { DocumentData } from "firebase-admin/firestore";
import { LuFlag, LuTrash2 } from "react-icons/lu";
import DocumentPreviews from "@/components/DocumentPreviews";
import { hue, initial, timeAgo } from "@/lib/look";

type Props = { p: DocumentData; number?: number; byOwner?: boolean; onDelete?: () => Promise<void>; onReport?: () => Promise<void> };

// `number` is set for replies; the opening post has none.
export default function Post({ p, number, byOwner, onDelete, onReport }: Props) {
  const date: Date | undefined = p.createdAt?.toDate();
  return (
    <article id={number ? `tl-${number}` : undefined} className={`post card mb-3 p-4 sm:p-6${number ? "" : " post-first"}`}>
      <header className="flex items-center gap-3">
        <span aria-hidden className="avatar" style={hue(p.authorName)}>{initial(p.authorName)}</span>
        <div className="min-w-0 flex-1 break-words">
          <p className="flex flex-wrap items-center gap-2"><b>{p.authorName}</b>{byOwner && <span className="badge">Chủ thớt</span>}</p>
          {date && <time className="muted block text-sm" dateTime={date.toISOString()} title={`${date.toISOString().slice(0, 16).replace("T", " ")} UTC`}>{timeAgo(date)}</time>}
        </div>
        {number && <a href={`#tl-${number}`} className="muted text-sm font-bold" aria-label={`Liên kết đến trả lời số ${number}`}>#{number}</a>}
      </header>
      {/* bodyHtml is sanitized on the server before it is saved; older posts only have plain text */}
      {p.bodyHtml
        ? <DocumentPreviews><div className="rich mt-4" dangerouslySetInnerHTML={{ __html: p.bodyHtml }} /></DocumentPreviews>
        : <p className="mt-4 whitespace-pre-wrap break-words leading-relaxed">{p.body}</p>}
      {/* posts made before media moved into the body */}
      {p.imageUrl && <img src={p.imageUrl} alt={`Ảnh của ${p.authorName}`} className="mt-3 max-h-96 max-w-full rounded-[min(var(--radius),14px)]" />}
      {(onDelete || onReport) && (
        <footer className="mt-4 flex justify-end gap-2">
          {onReport && <form action={onReport}><button className="chip muted"><LuFlag aria-hidden />Báo cáo</button></form>}
          {onDelete && <form action={onDelete}><button className="chip chip-danger"><LuTrash2 aria-hidden />Xóa</button></form>}
        </footer>
      )}
    </article>
  );
}
