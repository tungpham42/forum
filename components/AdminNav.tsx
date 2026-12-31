"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LuFlag, LuFolderTree, LuGauge, LuMessagesSquare, LuPalette, LuSettings, LuUsers } from "react-icons/lu";

const ICONS: Record<string, typeof LuGauge> = {
  "": LuGauge, "/chu-de": LuMessagesSquare, "/bao-cao": LuFlag, "/nguoi-dung": LuUsers,
  "/chuyen-muc": LuFolderTree, "/giao-dien": LuPalette, "/cai-dat": LuSettings,
};

export default function AdminNav({ links }: { links: string[][] }) {
  const path = usePathname();
  return (
    <nav aria-label="Quản trị" className="flex gap-2 overflow-x-auto p-1 lg:sticky lg:top-22 lg:flex-col lg:overflow-visible">
      {links.map(([href, label]) => {
        const Icon = ICONS[href] ?? LuGauge;
        return (
          <Link key={label} href={`/quan-tri${href}`} aria-current={path === `/quan-tri${href}` ? "page" : undefined} className="chip admin-link !py-2">
            <Icon aria-hidden />{label}
          </Link>
        );
      })}
    </nav>
  );
}
