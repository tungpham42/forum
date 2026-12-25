import Link from "next/link";
import { requireStaff } from "@/lib/session";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { role } = await requireStaff();
  const links = [["", "Dashboard"], ["/threads", "Threads"], ["/reports", "Reports"]];
  if (role === "admin") links.push(["/users", "Users"], ["/categories", "Categories"], ["/settings", "Settings"]);
  return (
    <>
      <nav aria-label="Admin" className="mb-6 flex flex-wrap gap-4 border-b border-current/20 pb-3 font-semibold">
        {links.map(([href, label]) => <Link key={label} href={`/admin${href}`} className="hover:underline">{label}</Link>)}
      </nav>
      {children}
    </>
  );
}
