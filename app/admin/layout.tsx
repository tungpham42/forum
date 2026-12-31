import AdminNav from "@/components/AdminNav";
import { requireStaff } from "@/lib/session";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { role } = await requireStaff();
  const links = [["", "Tổng quan"], ["/threads", "Chủ đề"], ["/reports", "Báo cáo"]];
  if (role === "admin") links.push(["/users", "Người dùng"], ["/categories", "Chuyên mục"], ["/appearance", "Giao diện"], ["/settings", "Cài đặt"]);
  return (
    <>
      <h1 className="mb-3 text-3xl font-bold">Quản trị</h1>
      <AdminNav links={links} />
      {children}
    </>
  );
}
