import Link from "next/link";
import ApartmentLogin from "@/components/ApartmentLogin";

export default function Login() {
  return (
    <div className="card mx-auto grid max-w-4xl overflow-hidden md:mt-6 md:grid-cols-2">
      <div className="tile-art flex items-end p-4 max-md:min-h-28 md:p-6">
        <p className="rounded-[min(var(--radius),16px)] bg-(--surface) px-5 py-4 font-(family-name:--font-display) text-2xl leading-tight font-extrabold text-(--ink) md:text-4xl">
          Còn một ghế trống cho bạn.
        </p>
      </div>
      <div className="space-y-4 p-6 md:p-9">
        <h1 className="text-3xl font-bold">Đăng nhập</h1>
        <ApartmentLogin />
        <Link href="/dang-nhap/quan-tri" className="link block w-full text-center">Đăng nhập dành cho ban quản trị</Link>
      </div>
    </div>
  );
}
