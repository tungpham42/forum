import Link from "next/link";
import { LuArrowDown, LuPenLine } from "react-icons/lu";

export default function Hero({ title, text, stats }: { title: string; text: string; stats: [string, number][] }) {
  return (
    <div className="hero-wrap">
      <div className="hero">
        <div className="hero-main">
          <h1>{title}</h1>
          {text && <p>{text}</p>}
          <div className="hero-actions">
            <Link href="/dang-bai"><LuPenLine aria-hidden />Tạo chủ đề</Link>
            <a href="#chuyen-muc"><LuArrowDown aria-hidden />Xem chuyên mục</a>
          </div>
        </div>
        <dl className="hero-stats">
          {stats.map(([label, value]) => (
            <div key={label}><dt>{label}</dt><dd>{value.toLocaleString("vi-VN")}</dd></div>
          ))}
        </dl>
      </div>
    </div>
  );
}
