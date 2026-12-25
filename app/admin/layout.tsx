import AdminNav from "@/components/AdminNav";
import { requireStaff } from "@/lib/session";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { role } = await requireStaff();
  const links = [["", "Dashboard"], ["/threads", "Threads"], ["/reports", "Reports"]];
  if (role === "admin") links.push(["/users", "Users"], ["/categories", "Categories"], ["/appearance", "Appearance"], ["/settings", "Settings"]);
  return (
    <>
      <h1 className="mb-3 text-3xl font-bold">Admin</h1>
      <AdminNav links={links} />
      {children}
    </>
  );
}
