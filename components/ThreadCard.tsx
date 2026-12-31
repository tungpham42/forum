import Link from "next/link";
import { categoryLabel, parentOf } from "@/lib/categories";
import { hue, initial } from "@/lib/look";

type Thread = {
  title: string; authorName: string; category: string; replyCount: number;
  body?: string; thumbUrl?: string; imageUrl?: string; pinned?: boolean; locked?: boolean;
};

export default function ThreadCard({ thread: t, href }: { thread: Thread; href: string }) {
  return (
    <li className="thread card">
      <span aria-hidden className="avatar" style={hue(t.authorName)}>{initial(t.authorName)}</span>
      <div className="min-w-0 flex-1">
        <Link href={href} className="title break-words">{t.title}</Link>
        {t.body && <p className="excerpt muted mt-1 break-words text-sm">{t.body}</p>}
        <p className="muted mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span className="tag" style={hue(parentOf(t.category) ?? t.category)}>{categoryLabel(t.category)}</span>
          <span>{t.authorName}</span>
          <span><b className="text-(--ink)">{t.replyCount}</b> trả lời</span>
          {t.pinned && <span className="font-bold text-(--accent-ink)">Đã ghim</span>}
          {t.locked && <span className="font-bold">Đã khóa</span>}
        </p>
      </div>
      {/* imageUrl is from posts made before media moved into the body */}
      {(t.thumbUrl || t.imageUrl) && <img src={t.thumbUrl || t.imageUrl} alt="" className="thumb" />}
    </li>
  );
}
