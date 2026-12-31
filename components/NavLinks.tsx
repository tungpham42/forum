"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LuHouse, LuLayoutGrid, LuLogIn, LuPlus, LuShieldCheck, LuUser } from "react-icons/lu";

// The bar at the bottom of phone screens.
export function TabBar({ signedIn, staff }: { signedIn: boolean; staff: boolean }) {
  const path = usePathname();
  const current = (href: string) => (path === href ? "page" : undefined);
  return (
    <nav aria-label="Điều hướng nhanh" className="tabbar">
      <Link href="/" aria-current={current("/")}><LuHouse aria-hidden />Trang chủ</Link>
      <Link href="/#chuyen-muc"><LuLayoutGrid aria-hidden />Chuyên mục</Link>
      <Link href={signedIn ? "/dang-bai" : "/dang-nhap"} className="tab-main"><span><LuPlus aria-hidden /></span>Đăng bài</Link>
      {staff ? <Link href="/quan-tri" aria-current={path.startsWith("/quan-tri") ? "page" : undefined}><LuShieldCheck aria-hidden />Quản trị</Link>
        : signedIn ? <Link href="/#moi-nhat"><LuUser aria-hidden />Mới nhất</Link>
        : <Link href="/dang-nhap" aria-current={current("/dang-nhap")}><LuLogIn aria-hidden />Đăng nhập</Link>}
    </nav>
  );
}
