import AdminNav from "@/components/AdminNav";
import { requireStaff } from "@/lib/session";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { role } = await requireStaff();
  const links = [["", "Tổng quan"], ["/chu-de", "Chủ đề"], ["/bao-cao", "Báo cáo"]];
  if (role === "admin") links.push(["/nguoi-dung", "Người dùng"], ["/chuyen-muc", "Chuyên mục"], ["/giao-dien", "Giao diện"], ["/cai-dat", "Cài đặt"]);
  return (
    <>
      <h1 className="mb-3 text-3xl font-bold">Quản trị</h1>
      <AdminNav links={links} />
      {children}
    </>
  );
}
