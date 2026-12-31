import AdminNav from "@/components/AdminNav";
import { requireStaff } from "@/lib/session";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { role } = await requireStaff();
  const links = [["", "Tổng quan"], ["/chu-de", "Chủ đề"], ["/bao-cao", "Báo cáo"]];
  if (role === "admin") links.push(["/nguoi-dung", "Người dùng"], ["/chuyen-muc", "Chuyên mục"], ["/giao-dien", "Giao diện"], ["/cai-dat", "Cài đặt"]);
  return (
    <>
      <h1 className="mb-4 text-3xl font-extrabold sm:text-4xl">Quản trị</h1>
      <div className="grid items-start gap-5 lg:grid-cols-[13rem_minmax(0,1fr)]">
        <div className="min-w-0 lg:contents"><AdminNav links={links} /></div>
        <div className="min-w-0">{children}</div>
      </div>
    </>
  );
}
