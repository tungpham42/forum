"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AdminNav({ links }: { links: string[][] }) {
  const path = usePathname();
  return (
    <nav aria-label="Quản trị" className="mb-6 flex flex-wrap gap-2">
      {links.map(([href, label]) => (
        <Link key={label} href={`/quan-tri${href}`} aria-current={path === `/quan-tri${href}` ? "page" : undefined} className="chip">{label}</Link>
      ))}
    </nav>
  );
}
