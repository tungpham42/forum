import Link from "next/link";
import { LuLock, LuPin } from "react-icons/lu";
import { categoryLabel, parentOf } from "@/lib/categories";
import { hue, initial } from "@/lib/look";

export type Thread = {
  title: string; authorName: string; category: string; replyCount: number;
  body?: string; thumbUrl?: string; imageUrl?: string; pinned?: boolean; locked?: boolean; ago?: string;
};

export default function ThreadCard({ thread: t, href }: { thread: Thread; href: string }) {
  return (
    <li className="thread card">
      <span aria-hidden className="avatar" style={hue(t.authorName)}>{initial(t.authorName)}</span>
      <div className="thread-body">
        <Link href={href} className="title break-words">{t.title}</Link>
        {t.body && <p className="excerpt muted mt-1 break-words text-sm">{t.body}</p>}
        <p className="muted mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span className="tag" style={hue(parentOf(t.category) ?? t.category)}>{categoryLabel(t.category)}</span>
          <span className="font-semibold text-(--ink)">{t.authorName}</span>
          {t.ago && <span>{t.ago}</span>}
          {t.pinned && <span className="badge badge-pin"><LuPin aria-hidden />Đã ghim</span>}
          {t.locked && <span className="badge"><LuLock aria-hidden />Đã khóa</span>}
        </p>
      </div>
      {/* imageUrl is from posts made before media moved into the body */}
      {(t.thumbUrl || t.imageUrl) && <img src={t.thumbUrl || t.imageUrl} alt="" loading="lazy" className="thumb" />}
      <p className="replies"><b>{t.replyCount}</b> <span>trả lời</span></p>
    </li>
  );
}
